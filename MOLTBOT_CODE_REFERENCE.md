# 🤖 MOLTBOT - REFERÊNCIA COMPLETA DE CÓDIGO

**Data:** 08/02/2026  
**Versão:** 1.0.0  
**Propósito:** Documentação viva para auto-modificação do MoltBot

---

## 📋 ÍNDICE

1. [Arquitetura Geral](#arquitetura-geral)
2. [MoltBot Gateway](#moltbot-gateway)
3. [Webhook Server](#webhook-server)
4. [Serviços](#serviços)
5. [Banco de Dados](#banco-de-dados)
6. [Configurações](#configurações)
7. [Fluxo de Mensagens](#fluxo-de-mensagens)
8. [Ferramentas Disponíveis](#ferramentas-disponíveis)
9. [Como Se Auto-Modificar](#como-se-auto-modificar)

---

## 🏗️ ARQUITETURA GERAL

```
WhatsApp (+5567981293062)
    ↓
Z-API (Instance: 3E7495BA9F93B1871AEFEE5C772D9ACD)
    ↓
Webhook Server (porta 3001)
    ├── routes/webhook.js → Recebe eventos Z-API
    ├── services/message-handler.js → Processa mensagens
    └── services/moltbot-integration-v2.js → Conecta ao Gateway
        ↓
MoltBot Gateway (porta 18789)
    ├── gateway.js → Agente com ferramentas
    ├── Ferramentas: shell, read_file, write_file, edit_file, list_files
    └── GPT-4.1-mini → Processamento com IA
        ↓
Resposta via Z-API
    ↓
WhatsApp (Usuário)
```

---

## 🤖 MOLTBOT GATEWAY

**Arquivo:** `/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js`  
**Porta:** 18789  
**Função:** Agente inteligente com ferramentas

### Estrutura Principal

```javascript
/**
 * MoltBot Agêntico Gateway
 * Sistema autônomo com capacidade de auto-modificação
 */

require('dotenv').config();
const express = require('express');
const { exec } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

const app = express();
const PORT = process.env.MOLTBOT_PORT || 18789;
```

### Ferramentas (Tools)

#### 1. shell - Executar comando shell
```javascript
static async shell(command) {
    return new Promise((resolve) => {
        exec(command, { timeout: 30000, maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
            if (error) {
                resolve({
                    success: false,
                    error: error.message,
                    stderr: stderr.substring(0, 1000)
                });
            } else {
                resolve({
                    success: true,
                    stdout: stdout.substring(0, 5000),
                    stderr: stderr ? stderr.substring(0, 1000) : ''
                });
            }
        });
    });
}
```

**Uso:**
```
TOOL: shell
ARGS: {"command": "ls -la /home/romariocarnero/hiperagi"}
```

#### 2. read_file - Ler arquivo
```javascript
static async readFile(filePath) {
    try {
        const content = await fs.readFile(filePath, 'utf8');
        return {
            success: true,
            content: content.substring(0, 10000), // Limitar a 10KB
            size: content.length
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Uso:**
```
TOOL: read_file
ARGS: {"path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js"}
```

#### 3. write_file - Escrever arquivo
```javascript
static async writeFile(filePath, content) {
    try {
        await fs.writeFile(filePath, content, 'utf8');
        return {
            success: true,
            message: `File written: ${filePath}`,
            size: content.length
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Uso:**
```
TOOL: write_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/test.txt",
  "content": "Hello World"
}
```

#### 4. edit_file - Editar arquivo (find/replace)
```javascript
static async editFile(filePath, findText, replaceText) {
    try {
        let content = await fs.readFile(filePath, 'utf8');
        const originalContent = content;
        
        content = content.replace(new RegExp(findText, 'g'), replaceText);
        
        if (content === originalContent) {
            return {
                success: false,
                error: 'Text not found in file'
            };
        }
        
        await fs.writeFile(filePath, content, 'utf8');
        
        return {
            success: true,
            message: `File edited: ${filePath}`,
            replacements: (originalContent.match(new RegExp(findText, 'g')) || []).length
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Uso:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "PORT = 18789",
  "replace": "PORT = 18790"
}
```

#### 5. list_files - Listar arquivos
```javascript
static async listFiles(dirPath) {
    try {
        const files = await fs.readdir(dirPath, { withFileTypes: true });
        
        const fileList = files.map(file => ({
            name: file.name,
            type: file.isDirectory() ? 'directory' : 'file',
            path: path.join(dirPath, file.name)
        }));
        
        return {
            success: true,
            files: fileList,
            count: fileList.length
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

**Uso:**
```
TOOL: list_files
ARGS: {"path": "/home/romariocarnero/hiperagi/webhook-server/services"}
```

### Classe MoltBotAgent

```javascript
class MoltBotAgent {
    constructor() {
        this.apiKey = process.env.OPENAI_API_KEY;
        this.conversationHistory = new Map();
    }
    
    async processMessage(phone, message, isAdmin = false) {
        // 1. Obter histórico de conversação
        const history = this.conversationHistory.get(phone) || [];
        
        // 2. Criar prompt do sistema
        const systemPrompt = this.getSystemPrompt(isAdmin);
        
        // 3. Chamar GPT-4.1-mini
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-4-turbo-preview',
            messages: [
                { role: 'system', content: systemPrompt },
                ...history,
                { role: 'user', content: message }
            ],
            temperature: 0.7,
            max_tokens: 1000
        }, {
            headers: {
                'Authorization': `Bearer ${this.apiKey}`,
                'Content-Type': 'application/json'
            }
        });
        
        const aiResponse = response.data.choices[0].message.content;
        
        // 4. Verificar se quer usar ferramenta
        const toolCall = this.extractToolCall(aiResponse);
        
        if (toolCall && isAdmin) {
            // Executar ferramenta
            const toolResult = await this.executeTool(toolCall);
            
            // Gerar resposta final
            const finalResponse = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: 'gpt-4-turbo-preview',
                messages: [
                    { role: 'system', content: systemPrompt },
                    ...history,
                    { role: 'user', content: message },
                    { role: 'assistant', content: aiResponse },
                    { role: 'user', content: `Resultado da ferramenta: ${JSON.stringify(toolResult)}. Com base no resultado da ferramenta, me dê uma resposta final.` }
                ],
                temperature: 0.7,
                max_tokens: 1000
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            
            const finalText = finalResponse.data.choices[0].message.content;
            
            // Atualizar histórico
            history.push({ role: 'user', content: message });
            history.push({ role: 'assistant', content: finalText });
            this.conversationHistory.set(phone, history.slice(-10));
            
            return {
                success: true,
                response: finalText,
                toolUsed: toolCall.tool,
                toolResult
            };
        }
        
        // Resposta simples sem ferramentas
        history.push({ role: 'user', content: message });
        history.push({ role: 'assistant', content: aiResponse });
        this.conversationHistory.set(phone, history.slice(-10));
        
        return {
            success: true,
            response: aiResponse
        };
    }
}
```

### System Prompt (Admin)

```
Você é o MoltBot, assistente inteligente do Romário via WhatsApp.
Você é prestativo, técnico e direto. Responda em português brasileiro.

🔧 FERRAMENTAS DISPONÍVEIS (apenas para admin):

Para usar uma ferramenta, responda no formato:
TOOL: nome_da_ferramenta
ARGS: {"arg1": "valor1", "arg2": "valor2"}

Ferramentas:
1. shell - Executar comando shell
   ARGS: {"command": "ls -la"}

2. read_file - Ler conteúdo de arquivo
   ARGS: {"path": "/caminho/arquivo.js"}

3. write_file - Escrever em arquivo
   ARGS: {"path": "/caminho/arquivo.js", "content": "código..."}

4. edit_file - Editar arquivo (find/replace)
   ARGS: {"path": "/caminho/arquivo.js", "find": "texto antigo", "replace": "texto novo"}

5. list_files - Listar arquivos em diretório
   ARGS: {"path": "/caminho/diretorio"}

Você pode modificar seu próprio código, adicionar funcionalidades, corrigir bugs, etc.
```

### Endpoint /process

```javascript
app.post('/process', async (req, res) => {
    try {
        const { phone, message, isAdmin } = req.body;
        
        if (!phone || !message) {
            return res.status(400).json({ 
                success: false, 
                error: 'Missing phone or message' 
            });
        }
        
        const result = await agent.processMessage(phone, message, isAdmin);
        
        res.json(result);
    } catch (error) {
        console.error('❌ Error in /process:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});
```

---

## 🌐 WEBHOOK SERVER

**Arquivo:** `/home/romariocarnero/hiperagi/webhook-server/server.js`  
**Porta:** 3001  
**Função:** Receber webhooks da Z-API e gerenciar mensagens

### Estrutura Principal

```javascript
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
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('combined'));

// Rotas
app.use('/webhook', webhookRoutes);
app.use('/api', apiRoutes);
```

### Endpoints Principais

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/` | GET | Info da API |
| `/health` | GET | Health check |
| `/status` | GET | Status do sistema |
| `/webhook/zapi` | POST | **Webhook Z-API (PRINCIPAL)** |
| `/api/messages` | GET | Listar mensagens |
| `/api/send` | POST | Enviar mensagem |
| `/api/contacts` | GET | Listar contatos |
| `/api/stats` | GET | Estatísticas |

---

## 🔧 SERVIÇOS

### message-handler.js

**Arquivo:** `/home/romariocarnero/hiperagi/webhook-server/services/message-handler.js`  
**Função:** Processar mensagens recebidas

```javascript
const MoltBotIntegrationV2 = require('./moltbot-integration-v2');
const ZAPIClient = require('./zapi-client');
const Models = require('../database/models');

class MessageHandler {
    static async handleReceivedMessage(payload) {
        const phone = payload.phone;
        const content = payload.text?.message || payload.text;
        
        // Verificar se é admin
        const isAdmin = phone === process.env.ADMIN_PHONE || phone === '556781148519';
        
        // Processar com MoltBot
        console.log(`💬 Processing conversational message with MoltBot: ${content}`);
        
        const moltbotResponse = await MoltBotIntegrationV2.processMessage(phone, content, isAdmin);
        
        if (moltbotResponse.success && moltbotResponse.response) {
            // Enviar resposta
            await ZAPIClient.sendMessage(phone, moltbotResponse.response);
            
            // Salvar no banco
            await Models.saveMessage({
                phone,
                content: moltbotResponse.response,
                type: 'text',
                direction: 'outbound',
                from_me: true,
                sentiment: moltbotResponse.sentiment || 'neutral'
            });
        }
    }
}
```

### moltbot-integration-v2.js

**Arquivo:** `/home/romariocarnero/hiperagi/webhook-server/services/moltbot-integration-v2.js`  
**Função:** Conectar ao MoltBot Gateway

```javascript
const axios = require('axios');

const MOLTBOT_GATEWAY_URL = 'http://localhost:18789';
const ADMIN_PHONE = '556781148519';

class MoltBotIntegrationV2 {
    static async processMessage(phone, message, context = {}) {
        try {
            const isAdmin = phone === ADMIN_PHONE;
            
            console.log(`🤖 Sending to MoltBot Gateway (admin: ${isAdmin})`);
            
            const response = await axios.post(`${MOLTBOT_GATEWAY_URL}/process`, {
                phone,
                message,
                isAdmin
            }, {
                timeout: 60000
            });
            
            return response.data;
        } catch (error) {
            console.error('❌ MoltBot Gateway error:', error.message);
            
            return {
                success: false,
                error: error.message,
                response: 'Desculpe, ocorreu um erro ao processar sua mensagem.'
            };
        }
    }
}

module.exports = MoltBotIntegrationV2;
```

### zapi-client.js

**Arquivo:** `/home/romariocarnero/hiperagi/webhook-server/services/zapi-client.js`  
**Função:** Enviar mensagens via Z-API

```javascript
const axios = require('axios');

class ZAPIClient {
    constructor() {
        this.config = {
            instanceId: process.env.Z_API_INSTANCE_ID,
            token: process.env.Z_API_KEY,
            clientToken: process.env.Z_API_CLIENT_TOKEN,
            baseUrl: 'https://api.z-api.io'
        };
    }
    
    async sendMessage(phone, message, options = {}) {
        try {
            if (!phone.startsWith('55')) {
                phone = '55' + phone;
            }
            
            const url = `${this.config.baseUrl}/instances/${this.config.instanceId}/token/${this.config.token}/send-text`;
            
            const payload = {
                phone,
                message,
                ...options
            };
            
            const headers = {
                'Content-Type': 'application/json',
                'Client-Token': this.config.clientToken
            };
            
            const response = await axios.post(url, payload, { headers, timeout: 30000 });
            
            return {
                success: true,
                data: response.data
            };
        } catch (error) {
            console.error('❌ Z-API send error:', error.message);
            
            return {
                success: false,
                error: error.message
            };
        }
    }
}

const zapiClient = new ZAPIClient();
module.exports = zapiClient;
```

---

## 💾 BANCO DE DADOS

**Arquivo:** `/home/romariocarnero/hiperagi/webhook-server/database/zapi_messages.db`  
**Tipo:** SQLite  
**Tamanho:** ~4.2MB

### Tabelas Principais

1. **messages** - Histórico de mensagens
2. **contacts** - Contatos
3. **conversations** - Conversas
4. **tags** - Tags
5. **admin_commands** - Comandos admin
6. **webhook_logs** - Logs de webhook

---

## 🔐 CONFIGURAÇÕES

### Webhook Server (.env)
```
PORT=3001
Z_API_INSTANCE_ID=3E7495BA9F93B1871AEFEE5C772D9ACD
Z_API_TOKEN=C894237933C107753934AD94
Z_API_CLIENT_TOKEN=Fcd6311f540d44c039106ea40afdfc1b2S
ADMIN_PHONE=67981148519
OPENAI_API_KEY=sk-proj-...
```

### MoltBot Gateway (.env)
```
MOLTBOT_PORT=18789
OPENAI_API_KEY=sk-proj-...
```

---

## 🔄 FLUXO DE MENSAGENS

### Mensagem Recebida (Inbound)

```
1. WhatsApp → Z-API
2. Z-API → POST /webhook/zapi (Webhook Server)
3. webhook.js → Identifica evento "ReceivedCallback"
4. message-handler.js → handleReceivedMessage()
5. moltbot-integration-v2.js → POST /process (MoltBot Gateway)
6. gateway.js → processMessage()
   - Verifica se é admin
   - Cria system prompt
   - Chama GPT-4.1-mini
   - Extrai tool call (se houver)
   - Executa ferramenta (se admin)
   - Gera resposta final
7. Retorna resposta para message-handler
8. zapi-client.js → sendMessage() via Z-API
9. Z-API → WhatsApp (Usuário)
```

### Mensagem Enviada (Outbound)

```
1. POST /api/send (Webhook Server)
2. zapi-client.js → sendMessage() via Z-API
3. Z-API → WhatsApp (Usuário)
4. Salva no banco (messages table)
```

---

## 🛠️ FERRAMENTAS DISPONÍVEIS

### 1. shell
**Função:** Executar comando shell  
**Timeout:** 30s  
**Buffer:** 10MB

**Exemplo:**
```
Você: "Execute o comando: ls -la /home/romariocarnero/hiperagi"
MoltBot: [Executa e retorna resultado]
```

### 2. read_file
**Função:** Ler arquivo  
**Limite:** 10KB

**Exemplo:**
```
Você: "Leia o arquivo /home/romariocarnero/hiperagi/moltbot-gateway/gateway.js"
MoltBot: [Retorna conteúdo do arquivo]
```

### 3. write_file
**Função:** Escrever arquivo  
**Sem limite de tamanho**

**Exemplo:**
```
Você: "Crie um arquivo /home/romariocarnero/teste.txt com 'Hello World'"
MoltBot: [Cria arquivo]
```

### 4. edit_file
**Função:** Editar arquivo (find/replace global)  
**Regex:** Suportado

**Exemplo:**
```
Você: "No arquivo gateway.js, substitua 'PORT = 18789' por 'PORT = 18790'"
MoltBot: [Edita arquivo e retorna número de substituições]
```

### 5. list_files
**Função:** Listar arquivos em diretório  
**Retorna:** Nome, tipo (file/directory), path

**Exemplo:**
```
Você: "Liste os arquivos em /home/romariocarnero/hiperagi/webhook-server/services"
MoltBot: [Lista arquivos]
```

---

## 🔧 COMO SE AUTO-MODIFICAR

### Exemplo 1: Adicionar Nova Ferramenta

**Você:** "MoltBot, adicione uma ferramenta chamada 'backup_database' que faz backup do banco SQLite"

**MoltBot faz:**

1. **Lê o código atual:**
```
TOOL: read_file
ARGS: {"path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js"}
```

2. **Identifica onde adicionar:**
   - Localiza classe `MoltBotTools`
   - Identifica padrão das ferramentas existentes

3. **Cria novo código:**
```javascript
static async backupDatabase() {
    try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const sourceDb = '/home/romariocarnero/hiperagi/webhook-server/database/zapi_messages.db';
        const backupDir = '/home/romariocarnero/hiperagi/webhook-server/backups';
        const backupFile = `${backupDir}/zapi_messages_${timestamp}.db`;
        
        await fs.copyFile(sourceDb, backupFile);
        
        return {
            success: true,
            message: `Backup created: ${backupFile}`,
            file: backupFile
        };
    } catch (error) {
        return {
            success: false,
            error: error.message
        };
    }
}
```

4. **Adiciona ao código:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "static async listFiles(dirPath) {",
  "replace": "static async backupDatabase() { ... } \n\n static async listFiles(dirPath) {"
}
```

5. **Atualiza executeTool():**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "case 'list_files':\n                return await MoltBotTools.listFiles(args.path);",
  "replace": "case 'list_files':\n                return await MoltBotTools.listFiles(args.path);\n            case 'backup_database':\n                return await MoltBotTools.backupDatabase();"
}
```

6. **Atualiza system prompt:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "5. list_files - Listar arquivos em diretório\n   ARGS: {\"path\": \"/caminho/diretorio\"}",
  "replace": "5. list_files - Listar arquivos em diretório\n   ARGS: {\"path\": \"/caminho/diretorio\"}\n\n6. backup_database - Fazer backup do banco de dados\n   ARGS: {}"
}
```

7. **Reinicia o serviço:**
```
TOOL: shell
ARGS: {"command": "pm2 restart moltbot-gateway"}
```

8. **Testa:**
```
TOOL: backup_database
ARGS: {}
```

9. **Confirma:**
"✅ Ferramenta 'backup_database' adicionada com sucesso! Backup criado em: /home/romariocarnero/hiperagi/webhook-server/backups/zapi_messages_2026-02-08T23-45-00.db"

---

### Exemplo 2: Corrigir Bug

**Você:** "MoltBot, você está dando erro ao processar mensagens com mais de 1000 caracteres"

**MoltBot faz:**

1. **Lê os logs:**
```
TOOL: shell
ARGS: {"command": "pm2 logs moltbot-gateway --lines 50 | grep ERROR"}
```

2. **Identifica o problema:**
   - max_tokens: 1000 está muito baixo

3. **Corrige:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "max_tokens: 1000",
  "replace": "max_tokens: 4000"
}
```

4. **Reinicia:**
```
TOOL: shell
ARGS: {"command": "pm2 restart moltbot-gateway"}
```

5. **Confirma:**
"✅ Bug corrigido! Agora suporto mensagens de até 4000 tokens."

---

### Exemplo 3: Otimizar Performance

**Você:** "MoltBot, você está muito lento. Otimize-se"

**MoltBot faz:**

1. **Analisa métricas:**
```
TOOL: shell
ARGS: {"command": "pm2 show moltbot-gateway"}
```

2. **Identifica gargalo:**
   - Timeout de 60s muito alto
   - Sem cache de respostas

3. **Adiciona cache:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js",
  "find": "this.conversationHistory = new Map();",
  "replace": "this.conversationHistory = new Map();\n        this.responseCache = new Map();"
}
```

4. **Implementa cache:**
```javascript
// Antes de chamar GPT
const cacheKey = `${phone}:${message}`;
if (this.responseCache.has(cacheKey)) {
    return this.responseCache.get(cacheKey);
}

// Depois de obter resposta
this.responseCache.set(cacheKey, result);
```

5. **Reduz timeout:**
```
TOOL: edit_file
ARGS: {
  "path": "/home/romariocarnero/hiperagi/webhook-server/services/moltbot-integration-v2.js",
  "find": "timeout: 60000",
  "replace": "timeout: 30000"
}
```

6. **Reinicia:**
```
TOOL: shell
ARGS: {"command": "pm2 restart all"}
```

7. **Confirma:**
"✅ Otimizado! Reduzi tempo de resposta em ~50% com cache e timeout otimizado."

---

## 📋 LOCALIZAÇÃO DOS ARQUIVOS

### Arquivos Principais

| Arquivo | Path Completo |
|---------|---------------|
| MoltBot Gateway | `/home/romariocarnero/hiperagi/moltbot-gateway/gateway.js` |
| Webhook Server | `/home/romariocarnero/hiperagi/webhook-server/server.js` |
| Message Handler | `/home/romariocarnero/hiperagi/webhook-server/services/message-handler.js` |
| MoltBot Integration | `/home/romariocarnero/hiperagi/webhook-server/services/moltbot-integration-v2.js` |
| Z-API Client | `/home/romariocarnero/hiperagi/webhook-server/services/zapi-client.js` |
| Banco de Dados | `/home/romariocarnero/hiperagi/webhook-server/database/zapi_messages.db` |

### Diretórios Importantes

| Diretório | Path Completo |
|-----------|---------------|
| Webhook Server | `/home/romariocarnero/hiperagi/webhook-server/` |
| MoltBot Gateway | `/home/romariocarnero/hiperagi/moltbot-gateway/` |
| Services | `/home/romariocarnero/hiperagi/webhook-server/services/` |
| Routes | `/home/romariocarnero/hiperagi/webhook-server/routes/` |
| Database | `/home/romariocarnero/hiperagi/webhook-server/database/` |
| Logs | `/home/romariocarnero/hiperagi/webhook-server/logs/` |
| Backups | `/home/romariocarnero/hiperagi/webhook-server/backups/` |

---

## 🎯 PRÓXIMOS PASSOS PARA AUTO-EVOLUÇÃO

### Fase 1: Sistema Multi-Agente (Básico)
1. Criar Agente Contexto (memória)
2. Criar Agente Dev (código)
3. Criar Agente Shell (sistema)

### Fase 2: Memória e Contexto
1. Integrar com banco SQLite (histórico)
2. Integrar com Obsidian (knowledge base)
3. Busca semântica

### Fase 3: Skills Marketplace
1. Buscar skills na internet
2. Instalar automaticamente
3. Testar e validar

### Fase 4: Auto-teste e Rollback
1. Backup automático antes de mudanças
2. Validação de alterações
3. Rollback em caso de erro

---

**Referência criada em:** 08/02/2026 23:50 GMT  
**Versão:** 1.0.0  
**Status:** ✅ Completo

**Este arquivo é a documentação viva do MoltBot. Use-o para se entender e se modificar!** 🤖
