/**
 * Z-API Client
 * Cliente para enviar mensagens via Z-API
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

class ZAPIClient {
    constructor() {
        this.config = this.loadConfig();
    }

    /**
     * Carrega configuração da Z-API
     */
    loadConfig() {
        const configPath = path.join(__dirname, '../../agents/moltbot/config/z_api_config.env');
        
        if (fs.existsSync(configPath)) {
            const content = fs.readFileSync(configPath, 'utf8');
            const config = {};
            
            content.split('\n').forEach(line => {
                line = line.trim();
                if (line && !line.startsWith('#')) {
                    const [key, value] = line.split('=');
                    if (key && value) {
                        config[key.trim()] = value.trim();
                    }
                }
            });
            
            return {
                instanceId: config.Z_API_INSTANCE_ID,
                token: config.Z_API_KEY,
                clientToken: config.Z_API_CLIENT_TOKEN,
                baseUrl: config.Z_API_BASE_URL || 'https://api.z-api.io'
            };
        }

        // Fallback para variáveis de ambiente
        return {
            instanceId: process.env.Z_API_INSTANCE_ID,
            token: process.env.Z_API_KEY,
            clientToken: process.env.Z_API_CLIENT_TOKEN,
            baseUrl: process.env.Z_API_BASE_URL || 'https://api.z-api.io'
        };
    }

    /**
     * Envia mensagem de texto
     */
    async sendMessage(phone, message, options = {}) {
        try {
            // Formatar número
            if (!phone.startsWith('55')) {
                phone = '55' + phone;
            }

            const url = `${this.config.baseUrl}/instances/${this.config.instanceId}/token/${this.config.token}/send-text`;

            const payload = {
                phone,
                message,
                ...options
            };

            const headers = {
                'Content-Type': 'application/json',
                'Client-Token': this.config.clientToken
            };

            const response = await axios.post(url, payload, { headers, timeout: 30000 });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('❌ Z-API send error:', error.message);
            
            return {
                success: false,
                error: error.message,
                details: error.response?.data
            };
        }
    }

    /**
     * Envia imagem
     */
    async sendImage(phone, imageUrl, caption = '') {
        try {
            if (!phone.startsWith('55')) {
                phone = '55' + phone;
            }

            const url = `${this.config.baseUrl}/instances/${this.config.instanceId}/token/${this.config.token}/send-image`;

            const payload = {
                phone,
                image: imageUrl,
                caption
            };

            const headers = {
                'Content-Type': 'application/json',
                'Client-Token': this.config.clientToken
            };

            const response = await axios.post(url, payload, { headers, timeout: 30000 });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            console.error('❌ Z-API send image error:', error.message);
            
            return {
                success: false,
                error: error.message
            };
        }
    }

    /**
     * Verifica status da instância
     */
    async getStatus() {
        try {
            const url = `${this.config.baseUrl}/instances/${this.config.instanceId}/token/${this.config.token}/status`;

            const headers = {
                'Client-Token': this.config.clientToken
            };

            const response = await axios.get(url, { headers, timeout: 10000 });

            return {
                success: true,
                data: response.data
            };

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// Singleton instance
const zapiClient = new ZAPIClient();

module.exports = zapiClient;
