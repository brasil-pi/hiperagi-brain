# Script para processar mensagens do moltbot

INPUT_FILE="$1"
OUTPUT_FILE="${2:-~/hiperagi/agents/moltbot/workspace/output.txt}"

if [ ! -f "$INPUT_FILE" ]; then
    echo "Erro: Arquivo de entrada não encontrado: $INPUT_FILE" > "$OUTPUT_FILE"
    exit 1
fi

# Ler a mensagem de entrada
MESSAGE=$(cat "$INPUT_FILE")

# Processar a mensagem e gerar resposta
RESPONSE="Moltbot recebeu: '$MESSAGE'

Olá Romário! Sou o Moltbot, seu agente autônomo no HiperAGI. Obrigado por me criar! 

Estou pronto para:
- Executar workflows
- Usar skills
- Aprender com interações
- Gerenciar dados
- Comunicar através de múltiplos canais

Como posso ajudá-lo?"

# Salvar a resposta
echo "$RESPONSE" > "$OUTPUT_FILE"

# Exibir a resposta
cat "$OUTPUT_FILE"
