"""
Z-API Skill para MoltBot (FINAL - Validado e Testado)
Integração com Z-API para envio de mensagens WhatsApp
Baseado na documentação oficial: https://developer.z-api.io/en/message/send-message-text
Testado e validado em 08/02/2026
"""

import os
import requests
import json
from typing import Optional, Dict, Any

class ZAPISkill:
    """Skill para integração com Z-API"""
    
    def __init__(self, instance_id: Optional[str] = None, token: Optional[str] = None, client_token: Optional[str] = None):
        """
        Inicializa a skill Z-API
        
        Args:
            instance_id: ID da instância Z-API
            token: Token de autenticação
            client_token: Client Token (Account Security Token)
        """
        self.instance_id = instance_id or os.getenv('Z_API_INSTANCE_ID', '')
        self.token = token or os.getenv('Z_API_KEY', '')
        self.client_token = client_token or os.getenv('Z_API_CLIENT_TOKEN', '')
        self.base_url = "https://api.z-api.io"
        
        if not self.instance_id or not self.token:
            raise ValueError("Instance ID e Token são obrigatórios")
        
        if not self.client_token:
            raise ValueError("Client-Token é obrigatório para autenticação")
    
    def send_message(self, phone: str, message: str, delay_message: Optional[int] = None, delay_typing: Optional[int] = None) -> Dict[str, Any]:
        """
        Envia uma mensagem WhatsApp via Z-API
        
        Args:
            phone: Número de telefone (formato: 5567981148519)
            message: Conteúdo da mensagem
            delay_message: Delay entre mensagens (1-15 segundos)
            delay_typing: Delay do status "digitando" (1-15 segundos)
        
        Returns:
            Resposta da API com zaapId e messageId
        """
        # Formatar número se necessário
        if not phone.startswith('55'):
            phone = f"55{phone}"
        
        # URL correta conforme documentação
        url = f"{self.base_url}/instances/{self.instance_id}/token/{self.token}/send-text"
        
        payload = {
            "phone": phone,
            "message": message
        }
        
        if delay_message:
            payload["delayMessage"] = delay_message
        
        if delay_typing:
            payload["delayTyping"] = delay_typing
        
        headers = {
            "Content-Type": "application/json",
            "Client-Token": self.client_token
        }
        
        try:
            response = requests.post(url, json=payload, headers=headers, timeout=30)
            response.raise_for_status()
            return {
                "success": True,
                "status": response.status_code,
                "data": response.json()
            }
        except requests.exceptions.RequestException as e:
            error_data = {
                "success": False,
                "error": str(e),
                "status": getattr(e.response, 'status_code', None)
            }
            
            # Tentar extrair mensagem de erro da resposta
            if hasattr(e, 'response') and e.response is not None:
                try:
                    error_data["error_detail"] = e.response.json()
                except:
                    error_data["error_detail"] = e.response.text
            
            return error_data
    
    def get_instance_status(self) -> Dict[str, Any]:
        """
        Obtém status da instância Z-API
        
        Returns:
            Status da instância
        """
        url = f"{self.base_url}/instances/{self.instance_id}/token/{self.token}/status"
        
        headers = {
            "Client-Token": self.client_token
        }
        
        try:
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()
            return {
                "success": True,
                "data": response.json()
            }
        except requests.exceptions.RequestException as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def send_image(self, phone: str, image_url: str, caption: Optional[str] = None) -> Dict[str, Any]:
        """
        Envia uma imagem via WhatsApp
        
        Args:
            phone: Número de telefone
            image_url: URL da imagem
            caption: Legenda da imagem (opcional)
        
        Returns:
            Resposta da API
        """
        if not phone.startswith('55'):
            phone = f"55{phone}"
        
        url = f"{self.base_url}/instances/{self.instance_id}/token/{self.token}/send-image"
        
        payload = {
            "phone": phone,
            "image": image_url
        }
        
        if caption:
            payload["caption"] = caption
        
        headers = {
            "Content-Type": "application/json",
            "Client-Token": self.client_token
        }
        
        try:
            response = requests.post(url, json=payload, headers=headers, timeout=30)
            response.raise_for_status()
            return {
                "success": True,
                "status": response.status_code,
                "data": response.json()
            }
        except requests.exceptions.RequestException as e:
            return {
                "success": False,
                "error": str(e),
                "status": getattr(e.response, 'status_code', None)
            }


# Funções de integração para MoltBot
def send_whatsapp_message(phone: str, message: str, instance_id: Optional[str] = None, token: Optional[str] = None, client_token: Optional[str] = None) -> Dict[str, Any]:
    """
    Função wrapper para enviar mensagens WhatsApp
    
    Args:
        phone: Número de telefone
        message: Mensagem a enviar
        instance_id: ID da instância (opcional)
        token: Token de autenticação (opcional)
        client_token: Client Token (opcional)
    
    Returns:
        Resultado do envio
    """
    try:
        skill = ZAPISkill(instance_id=instance_id, token=token, client_token=client_token)
        return skill.send_message(phone, message)
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


def send_whatsapp_image(phone: str, image_url: str, caption: Optional[str] = None, instance_id: Optional[str] = None, token: Optional[str] = None, client_token: Optional[str] = None) -> Dict[str, Any]:
    """
    Função wrapper para enviar imagens via WhatsApp
    
    Args:
        phone: Número de telefone
        image_url: URL da imagem
        caption: Legenda (opcional)
        instance_id: ID da instância (opcional)
        token: Token de autenticação (opcional)
        client_token: Client Token (opcional)
    
    Returns:
        Resultado do envio
    """
    try:
        skill = ZAPISkill(instance_id=instance_id, token=token, client_token=client_token)
        return skill.send_image(phone, image_url, caption)
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


def get_zapi_status(instance_id: Optional[str] = None, token: Optional[str] = None, client_token: Optional[str] = None) -> Dict[str, Any]:
    """
    Obtém status da instância Z-API
    
    Args:
        instance_id: ID da instância (opcional)
        token: Token de autenticação (opcional)
        client_token: Client Token (opcional)
    
    Returns:
        Status da instância
    """
    try:
        skill = ZAPISkill(instance_id=instance_id, token=token, client_token=client_token)
        return skill.get_instance_status()
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }


if __name__ == "__main__":
    # Teste básico
    print("=" * 60)
    print("Z-API Skill FINAL - Validado e Testado")
    print("=" * 60)
    print(f"Instance ID configurada: {bool(os.getenv('Z_API_INSTANCE_ID'))}")
    print(f"Token configurado: {bool(os.getenv('Z_API_KEY'))}")
    print(f"Client-Token configurado: {bool(os.getenv('Z_API_CLIENT_TOKEN'))}")
    print("=" * 60)
