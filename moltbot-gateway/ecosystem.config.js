module.exports = {
    apps: [{
        name: 'moltbot-gateway',
        script: './gateway.js',
        instances: 1,
        exec_mode: 'fork',
        watch: false,
        max_memory_restart: '500M',
        env: {
            NODE_ENV: 'production',
            MOLTBOT_PORT: 18789
        },
        error_file: './logs/error.log',
        out_file: './logs/output.log',
        log_file: './logs/combined.log',
        time: true,
        merge_logs: true,
        autorestart: true,
        max_restarts: 10,
        min_uptime: '10s',
        restart_delay: 4000
    }]
};
