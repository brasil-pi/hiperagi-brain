/**
 * Webhook Routes
 * Recebe eventos da Z-API
 */

const express = require('express');
const router = express.Router();
const Models = require('../database/models');
const MessageHandler = require('../services/message-handler');

/**
 * POST /webhook/zapi
 * Endpoint principal para receber webhooks da Z-API
 */
router.post('/zapi', async (req, res) => {
    try {
        const payload = req.body;
        
        // Z-API usa 'type' ao invés de 'event'
        const eventType = payload.type || payload.event || 'unknown';
        
        console.log('📥 Webhook received:', {
            type: eventType,
            timestamp: new Date().toISOString()
        });

        // Log do webhook
        const logId = await Models.logWebhook(eventType, payload);

        // Processar webhook de forma assíncrona
        processWebhook(payload, logId).catch(error => {
            console.error('❌ Webhook processing error:', error);
        });

        // Responder imediatamente (200 OK)
        res.status(200).json({
            success: true,
            message: 'Webhook received',
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Webhook handler error:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * Processa webhook de forma assíncrona
 */
async function processWebhook(payload, logId) {
    try {
        // Z-API usa 'type' ao invés de 'event'
        const eventType = payload.type || payload.event;

        switch (eventType) {
            case 'ReceivedCallback': // Z-API format
            case 'message.received':
            case 'message-received':
                await handleMessageReceived(payload);
                break;

            case 'SentCallback': // Z-API format
            case 'message.sent':
            case 'message-sent':
                await handleMessageSent(payload);
                break;

            case 'DeliveredCallback': // Z-API format  
            case 'message.delivered':
            case 'message-delivered':
                await handleMessageDelivered(payload);
                break;

            case 'ReadCallback': // Z-API format
            case 'message.read':
            case 'message-read':
                await handleMessageRead(payload);
                break;

            case 'DisconnectedCallback': // Z-API format
            case 'ConnectedCallback': // Z-API format
            case 'connection.update':
            case 'connection-update':
                await handleConnectionUpdate(payload);
                break;

            case 'PresenceChatCallback': // Z-API presence (ignore)
            case 'MessageStatusCallback': // Z-API message status (ignore)
                // Ignorar eventos de presença e status
                break;

            default:
                console.log('⚠️  Unknown webhook event:', eventType);
        }

        // Marcar webhook como processado
        await Models.markWebhookProcessed(logId);

    } catch (error) {
        console.error('❌ Webhook processing failed:', error);
        await Models.markWebhookProcessed(logId, error.message);
        throw error;
    }
}

/**
 * Handler: Mensagem recebida
 */
async function handleMessageReceived(payload) {
    try {
        const data = payload.data || payload;
        
        // IGNORAR mensagens enviadas por nós mesmos
        if (data.fromMe === true || data.isFromMe === true) {
            console.log('⏭️  Ignoring message from self');
            return;
        }
        
        const phone = data.phone || data.from;
        const messageType = data.type || 'text';
        const content = data.text?.message || data.message || data.body || '';
        const caption = data.caption || null;
        const timestamp = data.timestamp || new Date().toISOString();
        const whatsappId = data.messageId || data.id;

        console.log('📨 Message received from:', phone);

        // Criar mensagem no banco
        const messageId = await Models.createMessage({
            whatsappId,
            phone,
            messageType,
            content,
            caption,
            direction: 'incoming',
            status: 'received',
            isFromMe: false,
            timestamp
        });

        // Buscar contato
        const contact = await Models.getContact(phone);

        // Criar/atualizar conversa
        if (contact) {
            await Models.createOrUpdateConversation(contact.id, messageId);
        }

        // Processar mensagem (admin commands ou conversacional)
        await MessageHandler.processIncomingMessage({
            messageId,
            phone,
            content,
            messageType,
            contact
        });

        // Atualizar estatísticas
        await Models.updateDailyStats();

    } catch (error) {
        console.error('❌ Error handling message received:', error);
        throw error;
    }
}

/**
 * Handler: Mensagem enviada
 */
async function handleMessageSent(payload) {
    try {
        const data = payload.data || payload;
        
        const zaapId = data.zaapId || data.id;
        const whatsappId = data.messageId;
        
        console.log('📤 Message sent:', zaapId);

        // Atualizar status no banco (se existir)
        const message = await Models.getMessage(zaapId);
        if (message) {
            await Models.updateMessageStatus(message.id, 'sent');
        }

    } catch (error) {
        console.error('❌ Error handling message sent:', error);
    }
}

/**
 * Handler: Mensagem entregue
 */
async function handleMessageDelivered(payload) {
    try {
        const data = payload.data || payload;
        const whatsappId = data.messageId || data.id;
        
        console.log('✅ Message delivered:', whatsappId);

        // Buscar mensagem pelo whatsappId
        const message = await Models.db.get(
            'SELECT id FROM messages WHERE whatsapp_id = ?',
            [whatsappId]
        );

        if (message) {
            await Models.updateMessageStatus(message.id, 'delivered');
        }

    } catch (error) {
        console.error('❌ Error handling message delivered:', error);
    }
}

/**
 * Handler: Mensagem lida
 */
async function handleMessageRead(payload) {
    try {
        const data = payload.data || payload;
        const whatsappId = data.messageId || data.id;
        
        console.log('👁️  Message read:', whatsappId);

        // Buscar mensagem pelo whatsappId
        const message = await Models.db.get(
            'SELECT id FROM messages WHERE whatsapp_id = ?',
            [whatsappId]
        );

        if (message) {
            await Models.updateMessageStatus(message.id, 'read');
        }

    } catch (error) {
        console.error('❌ Error handling message read:', error);
    }
}

/**
 * Handler: Atualização de conexão
 */
async function handleConnectionUpdate(payload) {
    try {
        const data = payload.data || payload;
        
        console.log('🔌 Connection update:', data.state || data.status);

        // Aqui você pode adicionar lógica para notificar admin sobre desconexões
        
    } catch (error) {
        console.error('❌ Error handling connection update:', error);
    }
}

/**
 * GET /webhook/test
 * Endpoint de teste
 */
router.get('/test', (req, res) => {
    res.json({
        message: 'Webhook endpoint is working',
        timestamp: new Date().toISOString()
    });
});

module.exports = router;
