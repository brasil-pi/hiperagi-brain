/**
 * API Routes
 * Endpoints para consultas e operações
 */

const express = require('express');
const router = express.Router();
const Models = require('../database/models');
const ZAPIClient = require('../services/zapi-client');

/**
 * GET /api/messages
 * Lista todas as mensagens (com paginação)
 */
router.get('/messages', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        const messages = await Models.getRecentMessages(limit);

        res.json({
            success: true,
            data: messages,
            pagination: {
                limit,
                offset,
                total: messages.length
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/messages/:phone
 * Histórico de mensagens por telefone
 */
router.get('/messages/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const limit = parseInt(req.query.limit) || 50;
        const offset = parseInt(req.query.offset) || 0;

        const messages = await Models.getMessagesByPhone(phone, limit, offset);

        res.json({
            success: true,
            phone,
            data: messages,
            pagination: {
                limit,
                offset,
                total: messages.length
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/contacts
 * Lista todos os contatos
 */
router.get('/contacts', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const offset = parseInt(req.query.offset) || 0;

        const contacts = await Models.getAllContacts(limit, offset);

        res.json({
            success: true,
            data: contacts,
            pagination: {
                limit,
                offset,
                total: contacts.length
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/contacts/:phone
 * Detalhes de um contato específico
 */
router.get('/contacts/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const contact = await Models.getContact(phone);

        if (!contact) {
            return res.status(404).json({
                success: false,
                error: 'Contact not found'
            });
        }

        res.json({
            success: true,
            data: contact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * PUT /api/contacts/:phone
 * Atualizar dados de um contato
 */
router.put('/contacts/:phone', async (req, res) => {
    try {
        const { phone } = req.params;
        const updates = req.body;

        await Models.updateContact(phone, updates);

        const contact = await Models.getContact(phone);

        res.json({
            success: true,
            message: 'Contact updated',
            data: contact
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/conversations
 * Lista conversas ativas
 */
router.get('/conversations', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const conversations = await Models.getActiveConversations(limit);

        res.json({
            success: true,
            data: conversations
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/conversations/:id/read
 * Marcar conversa como lida
 */
router.post('/conversations/:id/read', async (req, res) => {
    try {
        const { id } = req.params;
        await Models.markConversationAsRead(id);

        res.json({
            success: true,
            message: 'Conversation marked as read'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/stats
 * Estatísticas gerais
 */
router.get('/stats', async (req, res) => {
    try {
        const days = parseInt(req.query.days) || 30;
        const dailyStats = await Models.getDailyStats(days);

        res.json({
            success: true,
            data: dailyStats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/stats/summary
 * Resumo de estatísticas
 */
router.get('/stats/summary', async (req, res) => {
    try {
        const dbStats = await require('../database/db').getStats();

        res.json({
            success: true,
            data: dbStats
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/send
 * Enviar mensagem via Z-API
 */
router.post('/send', async (req, res) => {
    try {
        const { phone, message, messageType = 'text' } = req.body;

        if (!phone || !message) {
            return res.status(400).json({
                success: false,
                error: 'Phone and message are required'
            });
        }

        // Enviar via Z-API
        const result = await ZAPIClient.sendMessage(phone, message);

        if (result.success) {
            // Salvar no banco
            await Models.createMessage({
                zaapId: result.data.zaapId,
                whatsappId: result.data.messageId,
                phone,
                messageType,
                content: message,
                direction: 'outgoing',
                status: 'sent',
                isFromMe: true,
                timestamp: new Date().toISOString()
            });

            res.json({
                success: true,
                message: 'Message sent',
                data: result.data
            });
        } else {
            res.status(500).json({
                success: false,
                error: result.error
            });
        }
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/admin/commands
 * Histórico de comandos admin
 */
router.get('/admin/commands', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 50;
        const commands = await Models.getAdminCommandHistory(limit);

        res.json({
            success: true,
            data: commands
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * GET /api/tags
 * Lista todas as tags
 */
router.get('/tags', async (req, res) => {
    try {
        const tags = await Models.getAllTags();

        res.json({
            success: true,
            data: tags
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

/**
 * POST /api/tags
 * Criar nova tag
 */
router.post('/tags', async (req, res) => {
    try {
        const { name, color, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                error: 'Tag name is required'
            });
        }

        await Models.createTag(name, color || '#808080', description);

        res.json({
            success: true,
            message: 'Tag created'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;
