# HiperAGI - Arquitetura do Projeto

## Visão Geral

HiperAGI é um projeto de **múltiplos agentes autônomos** onde o **Moltbot** é um dos agentes principais.

```
HiperAGI (Projeto)
├── Agentes
│   ├── Moltbot (Autonomous Agent)
│   ├── [Futuro: Outros Agentes]
│   └── [Futuro: Mais Agentes]
├── Recursos Compartilhados
│   ├── Workflows
│   ├── Skills
│   └── Data
└── Infraestrutura
    ├── Scripts
    └── Documentação
```

## Estrutura de Diretórios

```
~/hiperagi/
├── agents/                          # Agentes do projeto
│   ├── moltbot/                    # Agente Moltbot
│   │   ├── config/
│   │   │   ├── .env                # Variáveis de ambiente
│   │   │   └── agent.json          # Configuração do agente
│   │   ├── skills/                 # Skills específicas do Moltbot
│   │   ├── workflows/              # Workflows específicos do Moltbot
│   │   ├── data/                   # Dados do Moltbot
│   │   └── logs/                   # Logs do Moltbot
│   └── [outros agentes]
├── workflows/                       # Workflows compartilhados
├── skills/                          # Skills compartilhadas
├── data/                            # Dados compartilhados
├── scripts/                         # Scripts de inicialização
│   └── start_moltbot.sh            # Script para iniciar Moltbot
└── docs/                            # Documentação
    └── ARCHITECTURE.md             # Este arquivo
```

## Agente Moltbot

### Características

- **Tipo**: Autonomous Agent
- **Versão**: 1.0.0
- **Status**: Ativo
- **Porta**: 18789

### Capacidades

✅ Messaging (WhatsApp, Telegram, Discord, etc)  
✅ Automation (Workflows, Automações)  
✅ Learning (Aprendizado de máquina)  
✅ Memory (Memória persistente)  
✅ Workflows (Execução de workflows)  
✅ Skills (Execução de skills)  

### Configuração

**Arquivo de Configuração**: `agents/moltbot/config/agent.json`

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

### Paths

| Tipo | Caminho |
|------|---------|
| **Home** | ~/hiperagi/agents/moltbot |
| **Config** | ~/hiperagi/agents/moltbot/config |
| **Data** | ~/hiperagi/agents/moltbot/data |
| **Logs** | ~/hiperagi/agents/moltbot/logs |
| **Skills** | ~/hiperagi/agents/moltbot/skills |
| **Workflows** | ~/hiperagi/agents/moltbot/workflows |

## Recursos Compartilhados

### Workflows Compartilhados

Localização: `~/hiperagi/workflows/`

Workflows que podem ser usados por qualquer agente do projeto.

Exemplo: `example_workflow.json`

### Skills Compartilhadas

Localização: `~/hiperagi/skills/`

Skills que podem ser usadas por qualquer agente do projeto.

Exemplo: `example_skill.json`

### Data Compartilhada

Localização: `~/hiperagi/data/`

Dados que são compartilhados entre agentes.

## Fluxo de Execução

```
1. Iniciar Projeto HiperAGI
   └── Carregar Configuração

2. Iniciar Agente Moltbot
   ├── Carregar Variáveis de Ambiente
   ├── Inicializar Gateway
   └── Conectar Canais de Mensagem

3. Executar Workflows
   ├── Workflows Específicos do Moltbot
   └── Workflows Compartilhados

4. Executar Skills
   ├── Skills Específicas do Moltbot
   └── Skills Compartilhadas

5. Processar Mensagens
   ├── Receber de Canais
   ├── Processar com Agente
   └── Responder em Canais
```

## Comunicação Entre Agentes

(Futuro) Agentes podem se comunicar através de:
- Shared Data
- Shared Workflows
- Message Queue
- Event System

## Escalabilidade

A arquitetura permite:
- ✅ Adicionar novos agentes facilmente
- ✅ Compartilhar workflows e skills
- ✅ Escalar horizontalmente
- ✅ Manter dados centralizados
- ✅ Monitorar múltiplos agentes

## Próximos Passos

1. Configurar API Keys do Moltbot
2. Conectar canais de mensagem
3. Criar workflows específicos
4. Criar skills específicas
5. Adicionar novos agentes

---

**Versão**: 1.0.0  
**Última Atualização**: 6 de Fevereiro de 2026
