/**
 * Z-API Webhook Server
 * Express + SQLite + PM2
 * Data: 08/02/2026
 */

// Carregar variáveis de ambiente
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const db = require('./database/db');
const webhookRoutes = require('./routes/webhook');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(helmet()); // Segurança
app.use(cors()); // CORS
app.use(express.json({ limit: '10mb' })); // Parse JSON
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined')); // Logs de requisições

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// Status do sistema
app.get('/status', async (req, res) => {
    try {
        const dbStats = await db.getStats();
        
        res.json({
            status: 'operational',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            database: {
                connected: true,
                stats: dbStats
            },
            memory: {
                used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + ' MB',
                total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024) + ' MB'
            },
            environment: process.env.NODE_ENV || 'development'
        });
    } catch (error) {
        res.status(500).json({
            status: 'error',
            message: error.message
        });
    }
});

// Rotas
app.use('/webhook', webhookRoutes);
app.use('/api', apiRoutes);

// Rota raiz
app.get('/', (req, res) => {
    res.json({
        name: 'Z-API Webhook Server',
        version: '1.0.0',
        status: 'running',
        endpoints: {
            health: '/health',
            status: '/status',
            webhook: '/webhook/zapi',
            api: {
                messages: '/api/messages',
                contacts: '/api/contacts',
                conversations: '/api/conversations',
                stats: '/api/stats',
                send: '/api/send'
            }
        },
        documentation: 'https://developer.z-api.io'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.path} not found`,
        timestamp: new Date().toISOString()
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('❌ Error:', err);
    
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error',
        timestamp: new Date().toISOString(),
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
    console.log('🛑 SIGTERM received, shutting down gracefully...');
    
    await db.close();
    
    process.exit(0);
});

process.on('SIGINT', async () => {
    console.log('🛑 SIGINT received, shutting down gracefully...');
    
    await db.close();
    
    process.exit(0);
});

// Inicialização
async function start() {
    try {
        // Inicializar banco de dados
        await db.init();
        
        // Iniciar servidor
        app.listen(PORT, '0.0.0.0', () => {
            console.log('');
            console.log('='.repeat(60));
            console.log('🚀 Z-API Webhook Server STARTED');
            console.log('='.repeat(60));
            console.log(`📡 Server running on: http://0.0.0.0:${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`⏰ Started at: ${new Date().toISOString()}`);
            console.log('='.repeat(60));
            console.log('');
            console.log('📋 Available endpoints:');
            console.log(`   GET  /              - API info`);
            console.log(`   GET  /health        - Health check`);
            console.log(`   GET  /status        - System status`);
            console.log(`   POST /webhook/zapi  - Z-API webhook`);
            console.log(`   GET  /api/messages  - List messages`);
            console.log(`   GET  /api/contacts  - List contacts`);
            console.log(`   POST /api/send      - Send message`);
            console.log('='.repeat(60));
            console.log('');
        });
        
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// Start server
start();

module.exports = app;
