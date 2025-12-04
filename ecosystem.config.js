// Configuration PM2 pour la production
module.exports = {
  apps: [{
    name: 'transport-backend',
    script: './server.js',
    instances: 1, // Nombre d'instances (1 pour commencer, 'max' pour utiliser tous les CPU)
    exec_mode: 'fork', // 'fork' ou 'cluster'
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    // Options de redémarrage
    autorestart: true,
    watch: false, // Ne pas surveiller les fichiers en production
    max_memory_restart: '500M', // Redémarrer si la mémoire dépasse 500MB
    // Logs
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    // Options avancées
    min_uptime: '10s',
    max_restarts: 10,
    restart_delay: 4000
  }]
};

