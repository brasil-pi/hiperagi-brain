/**
 * MoltBot Integration Service
 * Ponte entre Webhook Server e MoltBot
 */

const axios = require('axios');
const { exec } = require('child_process');
const path = require('path');
const util = require('util');

const execPromise = util.promisify(exec);

class MoltBotIntegration {
    constructor() {
        this.moltbotPath = '/home/romariocarnero/hiperagi/agents/moltbot';
        this.moltbotGateway = 'http://localhost:18789';
        this.useGateway = false; // Usar execução direta por enquanto
    }

    /**
     * Processa mensagem com MoltBot
     */
    async processMessage(phone, message, context = {}) {
        try {
            console.log(`🤖 Processing message with MoltBot for ${phone}`);

            if (this.useGateway) {
                return await this.processViaGateway(phone, message, context);
            } else {
                return await this.processViaDirect(phone, message, context);
            }

        } catch (error) {
            console.error('❌ MoltBot processing error:', error);
            return {
                success: false,
                error: error.message,
                response: this.getFallbackResponse()
            };
        }
    }

    /**
     * Processa via gateway HTTP do MoltBot (se disponível)
     */
    async processViaGateway(phone, message, context) {
        try {
            const response = await axios.post(`${this.moltbotGateway}/process`, {
                phone,
                message,
                context
            }, {
                timeout: 30000
            });

            return {
                success: true,
                response: response.data.response || response.data.message
            };

        } catch (error) {
            console.error('Gateway error, falling back to direct execution');
            return await this.processViaDirect(phone, message, context);
        }
    }

    /**
     * Processa via execução direta do script Python
     */
    async processViaDirect(phone, message, context) {
        try {
            // Usar Manus API para processar mensagem com IA
            const response = await this.processWithManusAI(message, context);

            return {
                success: true,
                response: response
            };

        } catch (error) {
            console.error('Direct execution error:', error);
            return {
                success: false,
                error: error.message,
                response: this.getFallbackResponse()
            };
        }
    }

    /**
     * Processa mensagem usando Manus AI (OpenAI-compatible)
     */
    async processWithManusAI(message, context = {}) {
        try {
            // Verificar se temos OpenAI API key configurada
            const apiKey = process.env.OPENAI_API_KEY;
            
            if (!apiKey) {
                console.warn('⚠️  OPENAI_API_KEY not configured, using fallback');
                return this.getFallbackResponse();
            }

            // Usar OpenAI-compatible API (Manus fornece gpt-4.1-mini, gpt-4.1-nano, gemini-2.5-flash)
            const response = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: 'gpt-4.1-mini',
                messages: [
                    {
                        role: 'system',
                        content: this.getSystemPrompt()
                    },
                    {
                        role: 'user',
                        content: message
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            }, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            });

            const aiResponse = response.data.choices[0].message.content;
            return aiResponse;

        } catch (error) {
            console.error('❌ AI processing error:', error.message);
            console.error('Error details:', error.response?.data || error);
            return this.getFallbackResponse();
        }
    }

    /**
     * System prompt para o MoltBot
     */
    getSystemPrompt() {
        return `Você é o MoltBot, assistente inteligente do Romário Santos Carnero.

PERSONALIDADE:
- Profissional mas acessível
- Direto e objetivo
- Especialista em IA, Bancos e Tecnologia

INSTRUÇÕES:
- Responda em português brasileiro
- Seja conciso (máximo 3 parágrafos)
- Use emojis moderadamente
- Se não souber algo, seja honesto
- Mantenha tom profissional mas amigável

CONTEXTO:
Romário é especialista em IA e Compliance Bancário, criador de conteúdo sobre tecnologia e mentor.`;
    }

    /**
     * Resposta de fallback quando IA não está disponível
     */
    getFallbackResponse() {
        const responses = [
            '🤖 Olá! Sou o MoltBot, assistente do Romário. No momento estou processando sua mensagem. Em breve você receberá uma resposta!',
            '👋 Oi! Recebi sua mensagem. O Romário será notificado e retornará em breve.',
            '✅ Mensagem recebida! Estou processando e em breve você terá uma resposta.'
        ];

        return responses[Math.floor(Math.random() * responses.length)];
    }

    /**
     * Verifica se MoltBot está disponível
     */
    async checkAvailability() {
        try {
            if (this.useGateway) {
                const response = await axios.get(`${this.moltbotGateway}/health`, {
                    timeout: 5000
                });
                return response.status === 200;
            }
            return true; // Direct execution sempre disponível
        } catch (error) {
            return false;
        }
    }

    /**
     * Análise de sentimento da mensagem
     */
    analyzeSentiment(message) {
        const positiveWords = ['obrigado', 'agradeço', 'excelente', 'ótimo', 'perfeito', 'adorei', 'parabéns'];
        const negativeWords = ['problema', 'erro', 'ruim', 'péssimo', 'horrível', 'reclamação'];

        const lowerMessage = message.toLowerCase();
        
        let positiveCount = 0;
        let negativeCount = 0;

        positiveWords.forEach(word => {
            if (lowerMessage.includes(word)) positiveCount++;
        });

        negativeWords.forEach(word => {
            if (lowerMessage.includes(word)) negativeCount++;
        });

        if (positiveCount > negativeCount) return 'positive';
        if (negativeCount > positiveCount) return 'negative';
        return 'neutral';
    }
}

// Singleton instance
const moltbotIntegration = new MoltBotIntegration();

module.exports = moltbotIntegration;
