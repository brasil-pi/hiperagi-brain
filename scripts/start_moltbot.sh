#!/bin/bash

# Script para iniciar o agente Moltbot dentro do HiperAGI

source ~/.nvm/nvm.sh

echo "======================================"
echo "Iniciando Agente Moltbot"
echo "======================================"
echo "Projeto: HiperAGI"
echo "Agente: Moltbot"
echo "Data: $(date)"
echo ""

# Verificar se Node.js está disponível
if ! command -v node &> /dev/null; then
    echo "Erro: Node.js não encontrado"
    exit 1
fi

echo "Node.js: $(node --version)"
echo "npm: $(npm --version)"
echo ""

# Mudar para diretório do agente
cd ~/hiperagi/agents/moltbot

# Criar diretórios se não existirem
mkdir -p config logs data workspace skills workflows

echo "======================================"
echo "Configuração do Agente"
echo "======================================"
echo "Home: ~/hiperagi/agents/moltbot"
echo "Porta: 18789"
echo "Host: 0.0.0.0"
echo "Logs: ~/hiperagi/agents/moltbot/logs"
echo ""

# Carregar variáveis de ambiente
if [ -f config/.env ]; then
    export $(cat config/.env | grep -v ^# | xargs)
    echo "Variáveis de ambiente carregadas"
fi

echo ""
echo "======================================"
echo "Iniciando Gateway do Moltbot"
echo "======================================"
echo ""

# Iniciar o gateway
openclaw gateway --port 18789 --verbose

