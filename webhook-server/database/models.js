/**
 * Database Models
 * Operações CRUD para todas as tabelas
 */

const db = require('./db');

class Models {
    /**
     * CONTACTS
     */
    static async createContact(data) {
        const { phone, name, isAdmin = false, tags = [] } = data;
        
        const result = await db.run(
            `INSERT INTO contacts (phone, name, is_admin, tags, last_contact_at) 
             VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
             ON CONFLICT(phone) DO UPDATE SET 
                name = COALESCE(excluded.name, contacts.name),
                last_contact_at = CURRENT_TIMESTAMP,
                message_count = message_count + 1`,
            [phone, name, isAdmin ? 1 : 0, JSON.stringify(tags)]
        );

        return result.lastID;
    }

    static async getContact(phone) {
        return await db.get('SELECT * FROM contacts WHERE phone = ?', [phone]);
    }

    static async getContactById(id) {
        return await db.get('SELECT * FROM contacts WHERE id = ?', [id]);
    }

    static async updateContact(phone, data) {
        const fields = [];
        const values = [];

        if (data.name !== undefined) {
            fields.push('name = ?');
            values.push(data.name);
        }
        if (data.tags !== undefined) {
            fields.push('tags = ?');
            values.push(JSON.stringify(data.tags));
        }
        if (data.isBlocked !== undefined) {
            fields.push('is_blocked = ?');
            values.push(data.isBlocked ? 1 : 0);
        }
        if (data.metadata !== undefined) {
            fields.push('metadata = ?');
            values.push(JSON.stringify(data.metadata));
        }

        fields.push('updated_at = CURRENT_TIMESTAMP');
        values.push(phone);

        const sql = `UPDATE contacts SET ${fields.join(', ')} WHERE phone = ?`;
        return await db.run(sql, values);
    }

    static async isAdmin(phone) {
        const contact = await db.get(
            'SELECT is_admin FROM contacts WHERE phone = ? AND is_admin = 1',
            [phone]
        );
        return !!contact;
    }

    static async getAllContacts(limit = 100, offset = 0) {
        return await db.query(
            'SELECT * FROM contacts ORDER BY last_contact_at DESC LIMIT ? OFFSET ?',
            [limit, offset]
        );
    }

    /**
     * MESSAGES
     */
    static async createMessage(data) {
        const {
            zaapId,
            whatsappId,
            phone,
            messageType,
            content,
            caption,
            direction,
            status = 'pending',
            isFromMe = false,
            timestamp
        } = data;

        // Buscar ou criar contato
        let contact = await this.getContact(phone);
        if (!contact) {
            const contactId = await this.createContact({ phone });
            contact = await this.getContactById(contactId);
        }

        const result = await db.run(
            `INSERT INTO messages 
             (zaap_id, whatsapp_id, contact_id, phone, message_type, content, caption, 
              direction, status, is_from_me, timestamp) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                zaapId,
                whatsappId,
                contact.id,
                phone,
                messageType,
                content,
                caption,
                direction,
                status,
                isFromMe ? 1 : 0,
                timestamp || new Date().toISOString()
            ]
        );

        // Atualizar contador de mensagens do contato
        await db.run(
            'UPDATE contacts SET message_count = message_count + 1, last_contact_at = CURRENT_TIMESTAMP WHERE id = ?',
            [contact.id]
        );

        return result.lastID;
    }

    static async getMessage(id) {
        return await db.get('SELECT * FROM messages WHERE id = ?', [id]);
    }

    static async getMessagesByPhone(phone, limit = 50, offset = 0) {
        return await db.query(
            `SELECT m.*, c.name AS contact_name 
             FROM messages m 
             LEFT JOIN contacts c ON m.contact_id = c.id 
             WHERE m.phone = ? 
             ORDER BY m.timestamp DESC 
             LIMIT ? OFFSET ?`,
            [phone, limit, offset]
        );
    }

    static async updateMessageStatus(messageId, status, additionalData = {}) {
        const fields = ['status = ?', 'updated_at = CURRENT_TIMESTAMP'];
        const values = [status];

        if (status === 'delivered' && !additionalData.deliveredAt) {
            fields.push('delivered_at = CURRENT_TIMESTAMP');
        } else if (additionalData.deliveredAt) {
            fields.push('delivered_at = ?');
            values.push(additionalData.deliveredAt);
        }

        if (status === 'read' && !additionalData.readAt) {
            fields.push('read_at = CURRENT_TIMESTAMP');
        } else if (additionalData.readAt) {
            fields.push('read_at = ?');
            values.push(additionalData.readAt);
        }

        values.push(messageId);

        const sql = `UPDATE messages SET ${fields.join(', ')} WHERE id = ?`;
        return await db.run(sql, values);
    }

    static async getRecentMessages(limit = 100) {
        return await db.query('SELECT * FROM v_recent_messages LIMIT ?', [limit]);
    }

    /**
     * CONVERSATIONS
     */
    static async createOrUpdateConversation(contactId, messageId) {
        const existing = await db.get(
            'SELECT id FROM conversations WHERE contact_id = ? AND status = "active"',
            [contactId]
        );

        if (existing) {
            await db.run(
                `UPDATE conversations 
                 SET last_message_id = ?, 
                     last_message_at = CURRENT_TIMESTAMP,
                     message_count = message_count + 1,
                     unread_count = unread_count + 1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = ?`,
                [messageId, existing.id]
            );
            return existing.id;
        } else {
            const result = await db.run(
                `INSERT INTO conversations 
                 (contact_id, last_message_id, last_message_at, message_count, unread_count) 
                 VALUES (?, ?, CURRENT_TIMESTAMP, 1, 1)`,
                [contactId, messageId]
            );
            return result.lastID;
        }
    }

    static async getActiveConversations(limit = 50) {
        return await db.query('SELECT * FROM v_conversation_summary LIMIT ?', [limit]);
    }

    static async markConversationAsRead(conversationId) {
        return await db.run(
            'UPDATE conversations SET unread_count = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
            [conversationId]
        );
    }

    /**
     * ADMIN COMMANDS
     */
    static async logAdminCommand(command, adminPhone, messageId, status, result) {
        return await db.run(
            'INSERT INTO admin_commands (command, admin_phone, message_id, status, result) VALUES (?, ?, ?, ?, ?)',
            [command, adminPhone, messageId, status, result]
        );
    }

    static async getAdminCommandHistory(limit = 50) {
        return await db.query(
            'SELECT * FROM admin_commands ORDER BY executed_at DESC LIMIT ?',
            [limit]
        );
    }

    /**
     * WEBHOOK LOGS
     */
    static async logWebhook(eventType, payload) {
        return await db.run(
            'INSERT INTO webhook_logs (event_type, payload) VALUES (?, ?)',
            [eventType, JSON.stringify(payload)]
        );
    }

    static async markWebhookProcessed(id, error = null) {
        return await db.run(
            'UPDATE webhook_logs SET processed = 1, error = ?, processed_at = CURRENT_TIMESTAMP WHERE id = ?',
            [error, id]
        );
    }

    static async getUnprocessedWebhooks(limit = 100) {
        return await db.query(
            'SELECT * FROM webhook_logs WHERE processed = 0 ORDER BY received_at ASC LIMIT ?',
            [limit]
        );
    }

    /**
     * STATS
     */
    static async updateDailyStats(date = new Date().toISOString().split('T')[0]) {
        const stats = await db.get(
            `SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN direction = 'incoming' THEN 1 ELSE 0 END) as incoming,
                SUM(CASE WHEN direction = 'outgoing' THEN 1 ELSE 0 END) as outgoing,
                COUNT(DISTINCT phone) as unique_contacts
             FROM messages 
             WHERE DATE(timestamp) = ?`,
            [date]
        );

        await db.run(
            `INSERT INTO stats (date, total_messages, incoming_messages, outgoing_messages, unique_contacts)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(date) DO UPDATE SET
                total_messages = excluded.total_messages,
                incoming_messages = excluded.incoming_messages,
                outgoing_messages = excluded.outgoing_messages,
                unique_contacts = excluded.unique_contacts,
                updated_at = CURRENT_TIMESTAMP`,
            [date, stats.total, stats.incoming, stats.outgoing, stats.unique_contacts]
        );
    }

    static async getDailyStats(days = 30) {
        return await db.query('SELECT * FROM v_daily_stats LIMIT ?', [days]);
    }

    /**
     * TAGS
     */
    static async createTag(name, color, description) {
        return await db.run(
            'INSERT INTO tags (name, color, description) VALUES (?, ?, ?)',
            [name, color, description]
        );
    }

    static async getAllTags() {
        return await db.query('SELECT * FROM tags ORDER BY name');
    }
}

module.exports = Models;
