#!/usr/bin/env python3
"""
Script de teste para enviar mensagem via Z-API
"""

import sys
import os

# Adicionar o diretório de skills ao path
sys.path.insert(0, '/home/romariocarnero/hiperagi/agents/moltbot/skills')

from z_api_skill import send_whatsapp_message, get_zapi_instance_info

def main():
    """Função principal"""
    
    # Configurações
    api_key = os.getenv('API_KEY', 'BB21DC42BB9DF6C6FE91A8D4')
    phone = '67981148519'
    message = "Olá! Mensagem de teste da instância Z-API integrada ao MoltBot. Conectado com sucesso! 🤖"
    
    print("=" * 60)
    print("TESTE DE INTEGRAÇÃO Z-API COM MOLTBOT")
    print("=" * 60)
    print(f"\n📱 Telefone: {phone}")
    print(f"💬 Mensagem: {message}")
    print(f"🔑 API Key: {api_key[:10]}...")
    print("\n" + "=" * 60)
    print("Enviando mensagem...")
    print("=" * 60 + "\n")
    
    # Enviar mensagem
    result = send_whatsapp_message(phone, message, api_key=api_key)
    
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
