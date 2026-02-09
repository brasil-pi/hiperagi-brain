/**
 * MoltBot Integration V2
 * Conecta ao MoltBot Gateway com capacidades agênticas
 */

const axios = require('axios');

const MOLTBOT_GATEWAY_URL = 'http://localhost:18789';
const ADMIN_PHONE = '556781148519';

class MoltBotIntegrationV2 {
    /**
     * Processar mensagem via MoltBot Gateway
     */
    static async processMessage(phone, message, context = {}) {
        try {
            const isAdmin = phone === ADMIN_PHONE;

            console.log(`🤖 Sending to MoltBot Gateway (admin: ${isAdmin})`);

            const response = await axios.post(`${MOLTBOT_GATEWAY_URL}/process`, {
                phone,
                message,
                isAdmin
            }, {
                timeout: 60000
            });

            if (response.data.success) {
                console.log(`✅ MoltBot response received`);
                if (response.data.toolUsed) {
                    console.log(`🔧 Tool used: ${response.data.toolUsed}`);
                }
                
                return {
                    success: true,
                    response: response.data.response,
                    toolUsed: response.data.toolUsed,
                    toolResult: response.data.toolResult
                };
            } else {
                console.error(`❌ MoltBot error: ${response.data.error}`);
                return {
                    success: false,
                    error: response.data.error,
                    response: 'Desculpe, ocorreu um erro ao processar sua mensagem.'
                };
            }

        } catch (error) {
            console.error('❌ Error calling MoltBot Gateway:', error.message);
            return {
                success: false,
                error: error.message,
                response: 'Desculpe, não consegui processar sua mensagem no momento.'
            };
        }
    }

    /**
     * Análise de sentimento (mantido para compatibilidade)
     */
    static analyzeSentiment(message) {
        const lowerMessage = message.toLowerCase();
        
        const positiveWords = ['obrigado', 'ótimo', 'excelente', 'bom', 'legal', 'perfeito', 'adorei'];
        const negativeWords = ['problema', 'erro', 'ruim', 'péssimo', 'não funciona', 'bug'];
        
        const hasPositive = positiveWords.some(word => lowerMessage.includes(word));
        const hasNegative = negativeWords.some(word => lowerMessage.includes(word));
        
        if (hasPositive && !hasNegative) return 'positive';
        if (hasNegative && !hasPositive) return 'negative';
        return 'neutral';
    }
}

module.exports = MoltBotIntegrationV2;
