# Z-API Webhook Server

Sistema completo de webhooks Z-API com Express, SQLite e PM2 para gerenciamento de mensagens WhatsApp.

## 🚀 Características

- ✅ Servidor Express com rotas de webhook e API
- ✅ Banco de dados SQLite local com estrutura CRM completa
- ✅ Controle de acesso: Admin vs Conversacional
- ✅ Comandos admin via WhatsApp
- ✅ Gerenciamento de processos com PM2
- ✅ Logs estruturados e estatísticas
- ✅ Sistema de tags e conversas
- ✅ Backup automático

## 📦 Instalação

```bash
# Instalar dependências
npm install

# Instalar PM2 globalmente (se não tiver)
npm install -g pm2
```

## 🔧 Configuração

O sistema lê automaticamente as configurações da Z-API do arquivo:
```
/home/romariocarnero/hiperagi/agents/moltbot/config/z_api_config.env
```

## 🚀 Execução

### Desenvolvimento
```bash
npm run dev
```

### Produção com PM2
```bash
# Iniciar
npm run pm2:start

# Parar
npm run pm2:stop

# Reiniciar
npm run pm2:restart

# Ver logs
npm run pm2:logs

# Ver status
npm run pm2:status
```

## 📡 Endpoints

### Webhook
- `POST /webhook/zapi` - Recebe webhooks da Z-API
- `GET /webhook/test` - Teste do endpoint

### API - Mensagens
- `GET /api/messages` - Lista mensagens (paginado)
- `GET /api/messages/:phone` - Histórico por telefone
- `POST /api/send` - Envia mensagem

### API - Contatos
- `GET /api/contacts` - Lista contatos
- `GET /api/contacts/:phone` - Detalhes do contato
- `PUT /api/contacts/:phone` - Atualiza contato

### API - Conversas
- `GET /api/conversations` - Lista conversas ativas
- `POST /api/conversations/:id/read` - Marca como lida

### API - Estatísticas
- `GET /api/stats` - Estatísticas diárias
- `GET /api/stats/summary` - Resumo geral

### API - Tags
- `GET /api/tags` - Lista tags
- `POST /api/tags` - Cria tag

### API - Admin
- `GET /api/admin/commands` - Histórico de comandos

### Sistema
- `GET /health` - Health check
- `GET /status` - Status completo do sistema

## 👑 Comandos Admin (via WhatsApp)

Envie mensagens para o número admin configurado:

### Informações
- `/status` - Status do sistema
- `/stats` - Estatísticas de mensagens
- `/contacts` - Listar contatos
- `/messages` - Mensagens recentes

### Gerenciamento
- `/block [número]` - Bloquear contato
- `/unblock [número]` - Desbloquear contato

### Manutenção
- `/backup` - Criar backup do banco
- `/vacuum` - Otimizar banco de dados

### Ajuda
- `/help` ou `ajuda` - Lista de comandos

## 🗄️ Estrutura do Banco de Dados

### Tabelas Principais
- `contacts` - Contatos e informações CRM
- `messages` - Todas as mensagens
- `conversations` - Threads de conversas
- `tags` - Tags/labels
- `admin_commands` - Log de comandos admin
- `stats` - Estatísticas diárias
- `webhook_logs` - Log de webhooks recebidos

### Views
- `v_recent_messages` - Mensagens recentes
- `v_conversation_summary` - Resumo de conversas
- `v_daily_stats` - Estatísticas diárias

## 🔐 Segurança

- Admin configurado: `+5567981148519`
- Apenas este número pode executar comandos admin
- Outros números são tratados como conversacionais
- Contatos bloqueados não recebem respostas automáticas

## 📊 Monitoramento

### PM2
```bash
pm2 status          # Ver status
pm2 logs zapi-webhook  # Ver logs em tempo real
pm2 monit           # Dashboard de monitoramento
```

### Logs
- `logs/error.log` - Erros
- `logs/output.log` - Output padrão
- `logs/combined.log` - Todos os logs

## 🔄 Configuração do Webhook na Z-API

1. Acesse: https://app.z-api.io
2. Vá em "Webhooks e configurações gerais"
3. Configure a URL do webhook:
   ```
   http://SEU_IP:3000/webhook/zapi
   ```
4. Ative os eventos:
   - message.received
   - message.sent
   - message.delivered
   - message.read
   - connection.update

## 🛠️ Manutenção

### Backup Manual
```bash
# Via comando admin no WhatsApp
/backup

# Ou via API
curl http://localhost:3000/api/admin/backup
```

### Otimização do Banco
```bash
# Via comando admin no WhatsApp
/vacuum

# Ou diretamente
sqlite3 database/zapi_messages.db "VACUUM;"
```

## 📁 Estrutura de Arquivos

```
webhook-server/
├── server.js                 # Servidor principal
├── package.json              # Dependências
├── ecosystem.config.js       # Configuração PM2
├── database/
│   ├── db.js                 # Conexão SQLite
│   ├── models.js             # Models CRUD
│   ├── schema.sql            # Schema do banco
│   └── zapi_messages.db      # Banco de dados
├── routes/
│   ├── webhook.js            # Rotas de webhook
│   └── api.js                # Rotas de API
├── services/
│   ├── message-handler.js    # Processamento de mensagens
│   └── zapi-client.js        # Cliente Z-API
├── logs/                     # Logs do PM2
└── backups/                  # Backups do banco
```

## 🚨 Troubleshooting

### Servidor não inicia
```bash
# Verificar logs
pm2 logs zapi-webhook

# Verificar porta em uso
netstat -tulpn | grep 3000

# Reiniciar PM2
pm2 restart zapi-webhook
```

### Webhook não recebe mensagens
1. Verificar se URL está correta na Z-API
2. Verificar se servidor está acessível externamente
3. Verificar logs: `pm2 logs zapi-webhook`
4. Testar endpoint: `curl http://localhost:3000/webhook/test`

### Banco de dados corrompido
```bash
# Restaurar de backup
cp backups/backup_TIMESTAMP.db database/zapi_messages.db

# Ou recriar do zero (CUIDADO: perde dados)
rm database/zapi_messages.db
pm2 restart zapi-webhook
```

## 📞 Suporte

- Documentação Z-API: https://developer.z-api.io
- Dashboard Z-API: https://app.z-api.io

## 📝 Changelog

### v1.0.0 (08/02/2026)
- ✅ Implementação inicial
- ✅ Sistema de webhooks completo
- ✅ Banco SQLite com CRM
- ✅ Comandos admin via WhatsApp
- ✅ Integração PM2
- ✅ API REST completa

## 📄 Licença

MIT
