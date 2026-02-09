/**
 * Database Connection Manager
 * SQLite3 com suporte a promises
 */

const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

class Database {
    constructor() {
        this.db = null;
        this.dbPath = path.join(__dirname, 'zapi_messages.db');
    }

    /**
     * Inicializa conexão com banco de dados
     */
    async init() {
        try {
            this.db = await open({
                filename: this.dbPath,
                driver: sqlite3.Database
            });

            // Habilitar foreign keys
            await this.db.exec('PRAGMA foreign_keys = ON;');
            
            // Habilitar WAL mode para melhor performance
            await this.db.exec('PRAGMA journal_mode = WAL;');

            console.log('✅ Database connected:', this.dbPath);

            // Criar schema se não existir
            await this.createSchema();

            return this.db;
        } catch (error) {
            console.error('❌ Database connection error:', error);
            throw error;
        }
    }

    /**
     * Cria schema do banco de dados
     */
    async createSchema() {
        const schemaPath = path.join(__dirname, 'schema.sql');
        
        if (fs.existsSync(schemaPath)) {
            const schema = fs.readFileSync(schemaPath, 'utf8');
            await this.db.exec(schema);
            console.log('✅ Database schema created/updated');
        } else {
            console.warn('⚠️  Schema file not found:', schemaPath);
        }
    }

    /**
     * Retorna instância do banco
     */
    getDb() {
        if (!this.db) {
            throw new Error('Database not initialized. Call init() first.');
        }
        return this.db;
    }

    /**
     * Fecha conexão com banco
     */
    async close() {
        if (this.db) {
            await this.db.close();
            console.log('✅ Database connection closed');
        }
    }

    /**
     * Executa query com retry automático
     */
    async query(sql, params = []) {
        const maxRetries = 3;
        let lastError;

        for (let i = 0; i < maxRetries; i++) {
            try {
                return await this.db.all(sql, params);
            } catch (error) {
                lastError = error;
                if (error.code === 'SQLITE_BUSY') {
                    // Aguarda e tenta novamente
                    await new Promise(resolve => setTimeout(resolve, 100 * (i + 1)));
                    continue;
                }
                throw error;
            }
        }

        throw lastError;
    }

    /**
     * Executa insert/update/delete
     */
    async run(sql, params = []) {
        const maxRetries = 3;
        let lastError;

        for (let i = 0; i < maxRetries; i++) {
            try {
                return await this.db.run(sql, params);
            } catch (error) {
                lastError = error;
                if (error.code === 'SQLITE_BUSY') {
                    await new Promise(resolve => setTimeout(resolve, 100 * (i + 1)));
                    continue;
                }
                throw error;
            }
        }

        throw lastError;
    }

    /**
     * Retorna uma única linha
     */
    async get(sql, params = []) {
        return await this.db.get(sql, params);
    }

    /**
     * Inicia transação
     */
    async beginTransaction() {
        await this.db.exec('BEGIN TRANSACTION');
    }

    /**
     * Commit da transação
     */
    async commit() {
        await this.db.exec('COMMIT');
    }

    /**
     * Rollback da transação
     */
    async rollback() {
        await this.db.exec('ROLLBACK');
    }

    /**
     * Backup do banco de dados
     */
    async backup(backupPath) {
        return new Promise((resolve, reject) => {
            const backup = this.db.backup(backupPath);
            
            backup.step(-1, (err) => {
                if (err) {
                    reject(err);
                } else {
                    backup.finish((err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                }
            });
        });
    }

    /**
     * Vacuum (otimiza banco)
     */
    async vacuum() {
        await this.db.exec('VACUUM');
        console.log('✅ Database vacuumed');
    }

    /**
     * Estatísticas do banco
     */
    async getStats() {
        const stats = {};

        stats.contacts = await this.get('SELECT COUNT(*) as count FROM contacts');
        stats.messages = await this.get('SELECT COUNT(*) as count FROM messages');
        stats.conversations = await this.get('SELECT COUNT(*) as count FROM conversations');
        stats.webhookLogs = await this.get('SELECT COUNT(*) as count FROM webhook_logs');
        
        const dbSize = fs.statSync(this.dbPath).size;
        stats.dbSize = (dbSize / 1024 / 1024).toFixed(2) + ' MB';

        return stats;
    }
}

// Singleton instance
const database = new Database();

module.exports = database;
