#!/usr/bin/env python3
"""
Script de teste FINAL para enviar mensagem via Z-API
Versão com formato correto da documentação oficial
"""

import sys
import os
from pathlib import Path

# Adicionar o diretório de skills ao path
sys.path.insert(0, '/home/romariocarnero/hiperagi/agents/moltbot/skills')

from z_api_skill import send_whatsapp_message, get_zapi_status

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
    instance_id = z_api_config.get('Z_API_INSTANCE_ID', '3E7495BA9F93B1871AEFEE5C772D9ACD')
    token = z_api_config.get('Z_API_KEY', 'BB21DC42BB9DF6C6FE91A8D4')
    phone = '67981148519'
    message = "🤖 Olá! Mensagem de teste da instância Z-API integrada ao MoltBot.\n\n✅ Conectado com sucesso!\n\n🚀 Sistema operacional e pronto para uso."
    
    print("=" * 70)
    print("TESTE FINAL DE INTEGRAÇÃO Z-API COM MOLTBOT")
    print("=" * 70)
    print(f"\n📱 Telefone destino: {phone}")
    print(f"💬 Mensagem: {message[:50]}...")
    print(f"🔑 Token: {token[:10]}...")
    print(f"🆔 Instance ID: {instance_id}")
    
    # Primeiro, verificar status da instância
    print("\n" + "=" * 70)
    print("1️⃣ VERIFICANDO STATUS DA INSTÂNCIA...")
    print("=" * 70 + "\n")
    
    status_result = get_zapi_status(instance_id=instance_id, token=token)
    
    if status_result.get('success'):
        print(f"✅ Instância está ativa!")
        print(f"   Dados: {status_result.get('data')}")
    else:
        print(f"⚠️  Não foi possível verificar status (continuando mesmo assim)")
        print(f"   Erro: {status_result.get('error')}")
    
    # Enviar mensagem
    print("\n" + "=" * 70)
    print("2️⃣ ENVIANDO MENSAGEM...")
    print("=" * 70 + "\n")
    
    result = send_whatsapp_message(phone, message, instance_id=instance_id, token=token)
    
    print(f"📊 Resultado do envio:")
    print(f"   ✓ Sucesso: {result.get('success')}")
    print(f"   ✓ Status HTTP: {result.get('status')}")
    
    if result.get('success'):
        data = result.get('data', {})
        print(f"   ✓ Z-API ID: {data.get('zaapId')}")
        print(f"   ✓ WhatsApp Message ID: {data.get('messageId')}")
        print("\n" + "=" * 70)
        print("✅ MENSAGEM ENVIADA COM SUCESSO!")
        print("=" * 70)
    else:
        print(f"   ✗ Erro: {result.get('error')}")
        if result.get('error_detail'):
            print(f"   ✗ Detalhes: {result.get('error_detail')}")
        print("\n" + "=" * 70)
        print("❌ FALHA AO ENVIAR MENSAGEM")
        print("=" * 70)
    
    print("\n" + "=" * 70)
    print("FIM DO TESTE")
    print("=" * 70)
    
    return 0 if result.get('success') else 1

if __name__ == '__main__':
    sys.exit(main())
