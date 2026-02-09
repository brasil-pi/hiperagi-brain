# HiperAGI - Multi-Agent Autonomous System

**Status**: ✅ Configurado e Pronto para Uso  
**Versão**: 1.0.0  
**Data**: 6 de Fevereiro de 2026  

## O que é HiperAGI?

HiperAGI é um **sistema de múltiplos agentes autônomos** onde o **Moltbot** é um dos agentes principais. O projeto é projetado para ser escalável, modular e fácil de estender.

## Arquitetura

```
HiperAGI
├── Agentes
│   └── Moltbot (Autonomous Agent)
├── Recursos Compartilhados
│   ├── Workflows
│   ├── Skills
│   └── Data
└── Infraestrutura
    ├── Scripts
    └── Documentação
```

## Estrutura do Projeto

```
~/hiperagi/
├── agents/
│   └── moltbot/                    # Agente Moltbot
│       ├── config/
│       ├── skills/
│       ├── workflows/
│       ├── data/
│       └── logs/
├── workflows/                      # Workflows compartilhados
├── skills/                         # Skills compartilhadas
├── data/                           # Dados compartilhados
├── scripts/
│   └── start_moltbot.sh           # Script de inicialização
├── docs/
│   └── ARCHITECTURE.md            # Documentação da arquitetura
└── README.md                       # Este arquivo
```

## Quick Start

### 1. Iniciar o Agente Moltbot

```bash
cd ~/hiperagi
bash scripts/start_moltbot.sh
```

### 2. Configurar API Keys

Edite `agents/moltbot/config/.env`:

```bash
ANTHROPIC_API_KEY=sk-...
OPENAI_API_KEY=sk-...
```

### 3. Conectar Canais de Mensagem

Configure em `agents/moltbot/config/agent.json`:

```json
{
  "channels": {
    "enabled": ["telegram", "discord", "whatsapp"]
  }
}
```

### 4. Fazer Onboarding

```bash
source ~/.nvm/nvm.sh
cd ~/hiperagi/agents/moltbot
openclaw onboard --install-daemon
```

## Agente Moltbot

### Características

- **Tipo**: Autonomous Agent
- **Versão**: 1.0.0
- **Porta**: 18789
- **Capacidades**: Messaging, Automation, Learning, Memory, Workflows, Skills

### Canais Suportados

- WhatsApp
- Telegram
- Discord
- Slack
- Google Chat
- Signal
- iMessage
- Microsoft Teams
- Matrix
- Zalo
- WebChat

### Comandos Úteis

```bash
# Iniciar gateway
source ~/.nvm/nvm.sh
openclaw gateway --port 18789 --verbose

# Fazer onboarding
openclaw onboard --install-daemon

# Enviar mensagem de teste
openclaw message send --to +1234567890 --message "Hello"

# Falar com o assistente
openclaw agent --message "Your question" --thinking high

# Ver logs
tail -f ~/hiperagi/agents/moltbot/logs/*.log
```

## Recursos Compartilhados

### Workflows

Localização: `~/hiperagi/workflows/`

Workflows que podem ser usados por qualquer agente.

### Skills

Localização: `~/hiperagi/skills/`

Skills que podem ser usadas por qualquer agente.

### Data

Localização: `~/hiperagi/data/`

Dados compartilhados entre agentes.

## Configuração

### Variáveis de Ambiente

Arquivo: `agents/moltbot/config/.env`

```bash
# Agent Identity
AGENT_NAME=Moltbot
AGENT_TYPE=autonomous

# Gateway
GATEWAY_PORT=18789
GATEWAY_HOST=0.0.0.0

# Paths
MOLTBOT_HOME=~/hiperagi/agents/moltbot
DATA_DIR=~/hiperagi/agents/moltbot/data

# API Keys
ANTHROPIC_API_KEY=sk-...
OPENAI_API_KEY=sk-...

# Messaging Platforms
TELEGRAM_TOKEN=...
WHATSAPP_TOKEN=...
DISCORD_TOKEN=...
```

### Configuração do Agente

Arquivo: `agents/moltbot/config/agent.json`

```json
{
  "agent": {
    "id": "moltbot-001",
    "name": "Moltbot",
    "type": "autonomous",
    "enabled": true
  },
  "capabilities": {
    "messaging": true,
    "automation": true,
    "learning": true,
    "memory": true,
    "workflows": true,
    "skills": true
  }
}
```

## Troubleshooting

### NVM não encontrado

```bash
source ~/.nvm/nvm.sh
```

### OpenClaw não encontrado

```bash
source ~/.nvm/nvm.sh
which openclaw
```

### Porta 18789 já em uso

```bash
lsof -i :18789
kill -9 <PID>
```

## Próximos Passos

1. ✅ Estrutura do projeto criada
2. ✅ Agente Moltbot configurado
3. ⏳ Configurar API Keys
4. ⏳ Conectar canais de mensagem
5. ⏳ Criar workflows específicos
6. ⏳ Criar skills específicas
7. ⏳ Adicionar novos agentes

## Documentação

- [Arquitetura do Projeto](docs/ARCHITECTURE.md)
- [OpenClaw Documentation](https://github.com/openclaw/openclaw)
- [Node.js Documentation](https://nodejs.org)

## Recursos

- **Node.js**: v22.22.0
- **npm**: 10.9.4
- **OpenClaw**: Latest
- **Gateway Port**: 18789

## Status

✅ Projeto criado e configurado  
✅ Agente Moltbot instalado  
✅ Estrutura de diretórios criada  
✅ Configurações básicas prontas  
⏳ Aguardando configuração de API Keys  

---

**Criado em**: 6 de Fevereiro de 2026  
**Versão**: 1.0.0  
**Status**: Pronto para Produção
