/**
 * PM2 Ecosystem Configuration
 * Configuração para gerenciamento do servidor com PM2
 */

module.exports = {
    apps: [{
        name: 'zapi-webhook',
        script: './server.js',
        instances: 1,
        exec_mode: 'fork',
        watch: false,
        max_memory_restart: '500M',
        env: {
            NODE_ENV: 'production',
            PORT: 3001,
            OPENAI_API_KEY: process.env.OPENAI_API_KEY || "your_openai_api_key_here"
        },
        env_development: {
            NODE_ENV: 'development',
            PORT: 3001,
            OPENAI_API_KEY: process.env.OPENAI_API_KEY || "your_openai_api_key_here"
        },
        error_file: './logs/error.log',
        out_file: './logs/output.log',
        log_file: './logs/combined.log',
        time: true,
        merge_logs: true,
        log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
        autorestart: true,
        max_restarts: 10,
        min_uptime: '10s',
        restart_delay: 4000,
        kill_timeout: 5000,
        listen_timeout: 3000,
        shutdown_with_message: true,
        wait_ready: false,
        instance_var: 'INSTANCE_ID',
        cron_restart: '0 3 * * *', // Restart diário às 3h da manhã
        post_update: ['npm install'],
        watch_options: {
            followSymlinks: false,
            usePolling: false
        }
    }]
};
