#!/usr/bin/env python3
"""
Script de teste para enviar mensagem via Z-API (v2)
Versão com suporte a configuração via arquivo .env
"""

import sys
import os
from pathlib import Path

# Adicionar o diretório de skills ao path
sys.path.insert(0, '/home/romariocarnero/hiperagi/agents/moltbot/skills')

from z_api_skill import send_whatsapp_message, get_zapi_instance_info

def load_env_file(env_file):
    """Carrega variáveis de um arquivo .env"""
    env_vars = {}
    if os.path.exists(env_file):
        with open(env_file, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#'):
                    if '=' in line:
                        key, value = line.split('=', 1)
                        env_vars[key.strip()] = value.strip()
    return env_vars

def main():
    """Função principal"""
    
    # Carregar configuração Z-API
    config_dir = '/home/romariocarnero/hiperagi/agents/moltbot/config'
    z_api_config = load_env_file(os.path.join(config_dir, 'z_api_config.env'))
    
    # Configurações
    api_key = z_api_config.get('Z_API_KEY', os.getenv('API_KEY', 'BB21DC42BB9DF6C6FE91A8D4'))
    instance_id = z_api_config.get('Z_API_INSTANCE_ID', 'romario-moltbot-01')
    phone = '67981148519'
    message = "Olá! Mensagem de teste da instância Z-API integrada ao MoltBot. Conectado com sucesso! 🤖"
    
    print("=" * 60)
    print("TESTE DE INTEGRAÇÃO Z-API COM MOLTBOT (v2)")
    print("=" * 60)
    print(f"\n📱 Telefone: {phone}")
    print(f"💬 Mensagem: {message}")
    print(f"🔑 API Key: {api_key[:10]}...")
    print(f"🆔 Instance ID: {instance_id}")
    print("\n" + "=" * 60)
    print("Enviando mensagem...")
    print("=" * 60 + "\n")
    
    # Enviar mensagem
    result = send_whatsapp_message(phone, message, api_key=api_key, instance_id=instance_id)
    
    print(f"✅ Resultado do envio:")
    print(f"   Sucesso: {result.get('success')}")
    print(f"   Status HTTP: {result.get('status')}")
    
    if result.get('success'):
        print(f"   Dados: {result.get('data')}")
        print("\n✅ Mensagem enviada com sucesso!")
    else:
        print(f"   Erro: {result.get('error')}")
        print("\n❌ Falha ao enviar mensagem")
    
    print("\n" + "=" * 60)
    print("FIM DO TESTE")
    print("=" * 60)
    
    return 0 if result.get('success') else 1

if __name__ == '__main__':
    sys.exit(main())
