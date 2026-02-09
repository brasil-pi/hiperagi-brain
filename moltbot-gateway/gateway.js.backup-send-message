/**
 * MoltBot Agêntico Gateway
 * Sistema autônomo com capacidade de auto-modificação
 * Conectado ao WhatsApp via Z-API Webhook
 */

require('dotenv').config();
const express = require('express');
const { exec } = require('child_process');
const fs = require('fs').promises;
const fsSync = require('fs');
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.MOLTBOT_PORT || 18789;

app.use(express.json());

/**
 * Sistema de Ferramentas (Tools) do MoltBot
 */
class MoltBotTools {
    /**
     * Executar comando shell
     */
    static async shell(command, timeout = 30000) {
        return new Promise((resolve, reject) => {
            exec(command, { timeout, maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
                if (error) {
                    resolve({ success: false, error: error.message, stderr });
                } else {
                    resolve({ success: true, stdout, stderr });
                }
            });
        });
    }

    /**
     * Ler arquivo
     */
    static async readFile(filePath) {
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            return { success: true, content };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Escrever arquivo
     */
    static async writeFile(filePath, content) {
        try {
            await fs.writeFile(filePath, content, 'utf-8');
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Listar arquivos
     */
    static async listFiles(dirPath) {
        try {
            const files = await fs.readdir(dirPath);
            return { success: true, files };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    /**
     * Editar arquivo (find/replace)
     */
    static async editFile(filePath, find, replace) {
        try {
            const content = await fs.readFile(filePath, 'utf-8');
            const newContent = content.replace(new RegExp(find, 'g'), replace);
            await fs.writeFile(filePath, newContent, 'utf-8');
            return { success: true, changes: content !== newContent };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

/**
 * Knowledge Base Manager
 * Carrega e gerencia a documentação de referência do MoltBot
 */
class KnowledgeBase {
    constructor() {
        this.knowledgePath = '/home/romariocarnero/hiperagi/MOLTBOT_CODE_REFERENCE.md';
        this.knowledge = null;
        this.lastLoaded = null;
    }

    /**
     * Carregar knowledge base
     */
    async load() {
        try {
            if (!fsSync.existsSync(this.knowledgePath)) {
                console.log('⚠️ Knowledge base file not found');
                return null;
            }

            const content = await fs.readFile(this.knowledgePath, 'utf-8');
            this.knowledge = content;
            this.lastLoaded = new Date();
            
            console.log(`📚 Knowledge base loaded (${Math.round(content.length / 1024)}KB)`);
            return content;
        } catch (error) {
            console.error('❌ Error loading knowledge base:', error.message);
            return null;
        }
    }

    /**
     * Obter knowledge base (com cache)
     */
    async get() {
        // Recarregar a cada 5 minutos
        if (!this.knowledge || !this.lastLoaded || (Date.now() - this.lastLoaded.getTime()) > 300000) {
            await this.load();
        }
        return this.knowledge;
    }

    /**
     * Extrair seção específica do knowledge
     */
    extractSection(sectionName) {
        if (!this.knowledge) return null;
        
        const regex = new RegExp(`## ${sectionName}[\\s\\S]*?(?=##|$)`, 'i');
        const match = this.knowledge.match(regex);
        return match ? match[0] : null;
    }
}

/**
 * MoltBot Agêntico com OpenAI
 */
class MoltBotAgent {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.conversationHistory = new Map(); // phone -> messages[]
        this.knowledgeBase = new KnowledgeBase();
        
        // Carregar knowledge base na inicialização
        this.knowledgeBase.load().then(() => {
            console.log('✅ MoltBot initialized with knowledge base');
        });
    }

    /**
     * Processar mensagem com IA e ferramentas
     */
    async processMessage(phone, message, isAdmin = false) {
        try {
            console.log(`🤖 Processing message from ${phone} (admin: ${isAdmin})`);
            console.log(`📝 Message: ${message}`);

            // Obter histórico de conversa
            const history = this.conversationHistory.get(phone) || [];

            // System prompt com ferramentas disponíveis e knowledge base
            const systemPrompt = await this.getSystemPrompt(isAdmin);

            // Preparar mensagens para a API
            const messages = [
                { role: 'system', content: systemPrompt },
                ...history,
                { role: 'user', content: message }
            ];

            // Chamar OpenAI
            const response = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: 'gpt-4.1-mini',
                messages,
                temperature: 0.7,
                max_tokens: 2000
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 60000
            });

            const aiResponse = response.data.choices[0].message.content;

            // Detectar se a IA quer usar ferramentas
            const toolCall = this.extractToolCall(aiResponse);

            if (toolCall && isAdmin) {
                console.log(`🔧 Tool call detected: ${toolCall.tool}`);
                const toolResult = await this.executeTool(toolCall);
                
                // Adicionar resultado da ferramenta ao contexto e gerar resposta final
                messages.push({ role: 'assistant', content: aiResponse });
                messages.push({ role: 'system', content: `Tool result: ${JSON.stringify(toolResult)}` });

                const finalResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
                    model: 'gpt-4.1-mini',
                    messages: [...messages, { role: 'user', content: 'Com base no resultado da ferramenta, me dê uma resposta final.' }],
                    temperature: 0.7,
                    max_tokens: 2000
                }, {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                });

                const finalText = finalResponse.data.choices[0].message.content;

                // Atualizar histórico
                history.push({ role: 'user', content: message });
                history.push({ role: 'assistant', content: finalText });
                this.conversationHistory.set(phone, history.slice(-10)); // Manter últimas 10 mensagens

                return {
                    success: true,
                    response: finalText,
                    toolUsed: toolCall.tool,
                    toolResult
                };
            }

            // Resposta simples sem ferramentas
            history.push({ role: 'user', content: message });
            history.push({ role: 'assistant', content: aiResponse });
            this.conversationHistory.set(phone, history.slice(-10));

            return {
                success: true,
                response: aiResponse
            };

        } catch (error) {
            console.error('❌ Error processing message:', error.message);
            return {
                success: false,
                error: error.message,
                response: 'Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.'
            };
        }
    }

    /**
     * System prompt com ferramentas disponíveis e knowledge base
     */
    async getSystemPrompt(isAdmin) {
        const basePrompt = `Você é o MoltBot, assistente inteligente do Romário via WhatsApp.

Você é prestativo, técnico e direto. Responda em português brasileiro.`;

        // Carregar knowledge base
        const knowledge = await this.knowledgeBase.get();
        
        let knowledgeSection = '';
        if (knowledge && isAdmin) {
            // Para admin, incluir seções relevantes do knowledge
            knowledgeSection = `\n\n📚 KNOWLEDGE BASE (Sua Documentação):

Você tem acesso à sua documentação completa em: /home/romariocarnero/hiperagi/MOLTBOT_CODE_REFERENCE.md

Esta documentação contém:
- Arquitetura completa do sistema
- Código de todas as suas ferramentas
- Localização de todos os arquivos
- Exemplos de como se auto-modificar
- Banco de dados e configurações

Quando precisar consultar detalhes técnicos, use:
TOOL: read_file
ARGS: {"path": "/home/romariocarnero/hiperagi/MOLTBOT_CODE_REFERENCE.md"}

Você pode se modificar, adicionar funcionalidades e evoluir autonomamente.`;
        }

        if (!isAdmin) {
            return basePrompt + `\n\nVocê está em modo conversacional. Responda perguntas e ajude o usuário.`;
        }

        return basePrompt + knowledgeSection + `\n\n🔧 FERRAMENTAS DISPONÍVEIS (apenas para admin):

Para usar uma ferramenta, responda no formato:
TOOL: nome_da_ferramenta
ARGS: {"arg1": "valor1", "arg2": "valor2"}

Ferramentas:
1. shell - Executar comando shell
   ARGS: {"command": "ls -la"}

2. read_file - Ler conteúdo de arquivo
   ARGS: {"path": "/caminho/arquivo.js"}

3. write_file - Escrever em arquivo
   ARGS: {"path": "/caminho/arquivo.js", "content": "código..."}

4. edit_file - Editar arquivo (find/replace)
   ARGS: {"path": "/caminho/arquivo.js", "find": "texto antigo", "replace": "texto novo"}

5. list_files - Listar arquivos em diretório
   ARGS: {"path": "/caminho/diretorio"}

Você pode modificar seu próprio código, adicionar funcionalidades, corrigir bugs, etc.`;
    }

    /**
     * Extrair chamada de ferramenta da resposta da IA
     */
    extractToolCall(response) {
        const toolMatch = response.match(/TOOL:\s*(\w+)/);
        const argsMatch = response.match(/ARGS:\s*({[\s\S]*?})/);

        if (toolMatch && argsMatch) {
            try {
                return {
                    tool: toolMatch[1],
                    args: JSON.parse(argsMatch[1])
                };
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    /**
     * Executar ferramenta
     */
    async executeTool(toolCall) {
        const { tool, args } = toolCall;

        switch (tool) {
            case 'shell':
                return await MoltBotTools.shell(args.command);
            case 'read_file':
                return await MoltBotTools.readFile(args.path);
            case 'write_file':
                return await MoltBotTools.writeFile(args.path, args.content);
            case 'edit_file':
                return await MoltBotTools.editFile(args.path, args.find, args.replace);
            case 'list_files':
                return await MoltBotTools.listFiles(args.path);
            default:
                return { success: false, error: 'Unknown tool' };
        }
    }
}

// Instância global do agente
const agent = new MoltBotAgent();

/**
 * Endpoint para processar mensagens
 */
app.post('/process', async (req, res) => {
    try {
        const { phone, message, isAdmin } = req.body;

        if (!phone || !message) {
            return res.status(400).json({ success: false, error: 'Missing phone or message' });
        }

        const result = await agent.processMessage(phone, message, isAdmin);
        res.json(result);

    } catch (error) {
        console.error('❌ Error in /process:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * Health check
 */
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        agent: 'MoltBot Gateway', 
        version: '1.1.0',
        knowledgeBase: agent.knowledgeBase.lastLoaded ? 'loaded' : 'not loaded'
    });
});

/**
 * Endpoint para recarregar knowledge base
 */
app.post('/reload-knowledge', async (req, res) => {
    try {
        await agent.knowledgeBase.load();
        res.json({ success: true, message: 'Knowledge base reloaded' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * Iniciar servidor
 */
app.listen(PORT, () => {
    console.log(`🤖 MoltBot Gateway running on port ${PORT}`);
    console.log(`📡 Endpoint: http://localhost:${PORT}/process`);
    console.log(`📚 Knowledge Base: Enabled`);
});
