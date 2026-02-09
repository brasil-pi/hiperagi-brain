#!/usr/bin/env python3
import sys
import os

def process_message(input_file, output_file):
    # Ler a mensagem de entrada
    with open(input_file, 'r') as f:
        message = f.read().strip()
    
    # Processar a mensagem e gerar resposta apropriada
    if 'whatsapp' in message.lower():
        response = """Moltbot recebeu: '{}'

Excelente pergunta! Para me conectar ao WhatsApp, preciso de:

1. **Z-API Integration**
   - Configurar a chave de API da Z-API
   - Definir WHATSAPP_TOKEN no arquivo .env
   - Conectar a instância do WhatsApp Business

2. **Configuração no agent.json**
   - Adicionar 'whatsapp' à lista de canais habilitados
   - Configurar webhooks para receber mensagens

3. **Credenciais Necessárias**
   - API Key da Z-API (já disponível como variável de ambiente)
   - Número de telefone do WhatsApp Business
   - Token de autenticação

4. **Passos de Implementação**
   - Editar ~/hiperagi/agents/moltbot/config/.env
   - Adicionar: WHATSAPP_TOKEN=seu_token_aqui
   - Reiniciar o gateway do moltbot
   - Testar conexão com mensagem de teste

Estou pronto para processar mensagens do WhatsApp assim que as credenciais forem configuradas!""".format(message)
    else:
        response = """Moltbot recebeu: '{}'

Olá Romário! Sou o Moltbot, seu agente autônomo no HiperAGI. Obrigado por me criar! 

Estou pronto para:
- Executar workflows
- Usar skills
- Aprender com interações
- Gerenciar dados
- Comunicar através de múltiplos canais

Como posso ajudá-lo?""".format(message)
    
    # Salvar a resposta
    with open(output_file, 'w') as f:
        f.write(response)
    
    # Exibir a resposta
    print(response)

if __name__ == '__main__':
    input_file = sys.argv[1] if len(sys.argv) > 1 else '~/hiperagi/agents/moltbot/workspace/input.txt'
    output_file = sys.argv[2] if len(sys.argv) > 2 else '~/hiperagi/agents/moltbot/workspace/output.txt'
    
    input_file = os.path.expanduser(input_file)
    output_file = os.path.expanduser(output_file)
    
    process_message(input_file, output_file)
