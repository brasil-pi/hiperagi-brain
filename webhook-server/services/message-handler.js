/**
 * Message Handler Service
 * Processa mensagens recebidas
 * Controle de acesso: Admin vs Conversacional
 */

const Models = require('../database/models');
const ZAPIClient = require('./zapi-client');
const MoltBotIntegration = require('./moltbot-integration-v2');

// Número do admin
const ADMIN_PHONE = '5567981148519';

class MessageHandler {
    /**
     * Processa mensagem recebida
     */
    static async processIncomingMessage(data) {
        const { messageId, phone, content, messageType, contact } = data;

        try {
            // Verificar se é admin
            const isAdmin = await Models.isAdmin(phone);

            if (isAdmin) {
                console.log('👑 Admin message detected from:', phone);
                await this.handleAdminMessage(messageId, phone, content, contact);
            } else {
                console.log('💬 Regular message from:', phone);
                await this.handleConversationalMessage(messageId, phone, content, contact);
            }

        } catch (error) {
            console.error('❌ Error processing message:', error);
            throw error;
        }
    }

    /**
     * Processa mensagem de admin (comandos)
     */
    static async handleAdminMessage(messageId, phone, content, contact) {
        try {
            const command = content.trim().toLowerCase();

            console.log('🔧 Admin command:', command);

            let response = '';
            let commandResult = 'success';

            // Comandos disponíveis
            if (command === '/help' || command === 'ajuda') {
                response = this.getHelpMessage();
            }
            else if (command === '/status') {
                response = await this.getSystemStatus();
            }
            else if (command === '/stats') {
                response = await this.getStats();
            }
            else if (command.startsWith('/contacts')) {
                response = await this.listContacts();
            }
            else if (command.startsWith('/messages')) {
                response = await this.listRecentMessages();
            }
            else if (command.startsWith('/block ')) {
                const targetPhone = command.replace('/block ', '').trim();
                response = await this.blockContact(targetPhone);
            }
            else if (command.startsWith('/unblock ')) {
                const targetPhone = command.replace('/unblock ', '').trim();
                response = await this.unblockContact(targetPhone);
            }
            else if (command === '/backup') {
                response = await this.createBackup();
            }
            else if (command === '/vacuum') {
                response = await this.vacuumDatabase();
            }
            else {
                response = `❓ Comando não reconhecido: "${content}"\n\nEnvie /help para ver comandos disponíveis.`;
                commandResult = 'unknown';
            }

            // Log do comando
            await Models.logAdminCommand(content, phone, messageId, commandResult, response);

            // Enviar resposta
            if (response) {
                await ZAPIClient.sendMessage(phone, response);
            }

        } catch (error) {
            console.error('❌ Error handling admin message:', error);
            
            await Models.logAdminCommand(content, phone, messageId, 'failed', error.message);
            
            await ZAPIClient.sendMessage(
                phone,
                `❌ Erro ao executar comando:\n${error.message}`
            );
        }
    }

    /**
     * Processa mensagem conversacional (não-admin)
     */
    static async handleConversationalMessage(messageId, phone, content, contact) {
        try {
            // Verificar se contato está bloqueado
            if (contact && contact.is_blocked) {
                console.log('🚫 Message from blocked contact:', phone);
                return;
            }

            console.log('💬 Processing conversational message with MoltBot:', content.substring(0, 50));

            // Processar com MoltBot IA
            console.log('🤖 Calling MoltBot Integration...');
            const moltbotResponse = await MoltBotIntegration.processMessage(phone, content, {
                contactName: contact?.name,
                messageId: messageId
            });

            console.log('📤 MoltBot Response:', {
                success: moltbotResponse.success,
                hasResponse: !!moltbotResponse.response,
                responseLength: moltbotResponse.response?.length || 0
            });

            if (moltbotResponse.success && moltbotResponse.response) {
                console.log('📨 Sending response via Z-API...');
                // Enviar resposta
                const sendResult = await ZAPIClient.sendMessage(phone, moltbotResponse.response);
                console.log('✅ Response sent successfully:', sendResult);
                
                // Salvar resposta no banco
                await Models.createMessage({
                    phone,
                    messageType: 'text',
                    content: moltbotResponse.response,
                    direction: 'outgoing',
                    status: 'sent',
                    isFromMe: true,
                    timestamp: new Date().toISOString()
                });

                // Análise de sentimento
                const sentiment = MoltBotIntegration.analyzeSentiment(content);
                console.log(`📊 Sentiment: ${sentiment}`);
            }

        } catch (error) {
            console.error('❌ Error handling conversational message:', error);
        }
    }

    /**
     * Resposta automática (exemplo)
     */
    static async sendAutoReply(phone, originalMessage) {
        // Implementar lógica de resposta automática aqui
        // Pode integrar com IA, usar templates, etc.
        
        const reply = `Olá! Recebi sua mensagem. Em breve retornaremos o contato.`;
        
        await ZAPIClient.sendMessage(phone, reply);
    }

    /**
     * Mensagem de ajuda (comandos admin)
     */
    static getHelpMessage() {
        return `🤖 *COMANDOS ADMIN DISPONÍVEIS*

📊 *Informações:*
/status - Status do sistema
/stats - Estatísticas de mensagens
/contacts - Listar contatos
/messages - Mensagens recentes

🔧 *Gerenciamento:*
/block [número] - Bloquear contato
/unblock [número] - Desbloquear contato

💾 *Manutenção:*
/backup - Criar backup do banco
/vacuum - Otimizar banco de dados

❓ *Ajuda:*
/help ou ajuda - Esta mensagem

---
Sistema: Z-API Webhook Server v1.0`;
    }

    /**
     * Status do sistema
     */
    static async getSystemStatus() {
        const db = require('../database/db');
        const stats = await db.getStats();
        
        const uptime = process.uptime();
        const hours = Math.floor(uptime / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);

        return `📊 *STATUS DO SISTEMA*

✅ *Status:* Operacional
⏱️ *Uptime:* ${hours}h ${minutes}min
💾 *Banco:* ${stats.dbSize}

📈 *Dados:*
• Contatos: ${stats.contacts.count}
• Mensagens: ${stats.messages.count}
• Conversas: ${stats.conversations.count}
• Webhooks: ${stats.webhookLogs.count}

🕐 ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Campo_Grande' })}`;
    }

    /**
     * Estatísticas
     */
    static async getStats() {
        const dailyStats = await Models.getDailyStats(7);
        
        let response = '📊 *ESTATÍSTICAS (Últimos 7 dias)*\n\n';
        
        for (const stat of dailyStats) {
            response += `📅 *${stat.date}*\n`;
            response += `   Total: ${stat.total_messages}\n`;
            response += `   ↓ Recebidas: ${stat.incoming_messages}\n`;
            response += `   ↑ Enviadas: ${stat.outgoing_messages}\n`;
            response += `   👥 Contatos: ${stat.unique_contacts}\n\n`;
        }

        return response;
    }

    /**
     * Listar contatos
     */
    static async listContacts() {
        const contacts = await Models.getAllContacts(10, 0);
        
        let response = '👥 *CONTATOS RECENTES*\n\n';
        
        for (const contact of contacts) {
            const adminBadge = contact.is_admin ? '👑 ' : '';
            const blockedBadge = contact.is_blocked ? '🚫 ' : '';
            
            response += `${adminBadge}${blockedBadge}*${contact.name || 'Sem nome'}*\n`;
            response += `   📞 ${contact.phone}\n`;
            response += `   💬 ${contact.message_count} mensagens\n\n`;
        }

        return response;
    }

    /**
     * Listar mensagens recentes
     */
    static async listRecentMessages() {
        const messages = await Models.getRecentMessages(10);
        
        let response = '💬 *MENSAGENS RECENTES*\n\n';
        
        for (const msg of messages) {
            const direction = msg.direction === 'incoming' ? '↓' : '↑';
            const name = msg.contact_name || 'Desconhecido';
            
            response += `${direction} *${name}* (${msg.phone})\n`;
            response += `   ${msg.content.substring(0, 50)}${msg.content.length > 50 ? '...' : ''}\n`;
            response += `   🕐 ${new Date(msg.timestamp).toLocaleString('pt-BR')}\n\n`;
        }

        return response;
    }

    /**
     * Bloquear contato
     */
    static async blockContact(phone) {
        if (!phone.startsWith('55')) {
            phone = '55' + phone;
        }

        await Models.updateContact(phone, { isBlocked: true });
        
        return `🚫 Contato bloqueado: ${phone}`;
    }

    /**
     * Desbloquear contato
     */
    static async unblockContact(phone) {
        if (!phone.startsWith('55')) {
            phone = '55' + phone;
        }

        await Models.updateContact(phone, { isBlocked: false });
        
        return `✅ Contato desbloqueado: ${phone}`;
    }

    /**
     * Criar backup
     */
    static async createBackup() {
        const db = require('../database/db');
        const path = require('path');
        const fs = require('fs');
        
        const backupDir = path.join(__dirname, '../backups');
        if (!fs.existsSync(backupDir)) {
            fs.mkdirSync(backupDir, { recursive: true });
        }

        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const backupPath = path.join(backupDir, `backup_${timestamp}.db`);
        
        await db.backup(backupPath);
        
        const stats = fs.statSync(backupPath);
        const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
        
        return `✅ Backup criado com sucesso!\n\n📁 Tamanho: ${sizeMB} MB\n🕐 ${new Date().toLocaleString('pt-BR')}`;
    }

    /**
     * Otimizar banco de dados
     */
    static async vacuumDatabase() {
        const db = require('../database/db');
        await db.vacuum();
        
        return `✅ Banco de dados otimizado com sucesso!`;
    }
}

module.exports = MessageHandler;
