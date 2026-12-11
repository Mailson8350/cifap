#!/usr/bin/env python3
"""
Script para testar o sistema de email
"""

import requests
import json
import os
from datetime import datetime

# Configuração
BASE_URL = 'http://localhost:5000'

def test_email_connection():
    """Testa a conexão com o servidor SMTP"""
    print("🔍 Testando conexão SMTP...")
    
    try:
        response = requests.post(f'{BASE_URL}/api/email/test-connection')
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ Conexão SMTP testada com sucesso!")
                return True
            else:
                print(f"❌ Erro na conexão SMTP: {result.get('error')}")
                return False
        else:
            print(f"❌ Erro HTTP {response.status_code}: {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Não foi possível conectar ao servidor. Certifique-se de que o backend está rodando.")
        return False
    except Exception as e:
        print(f"❌ Erro inesperado: {str(e)}")
        return False

def test_send_email_response():
    """Testa o envio de resposta por email"""
    print("\n📧 Testando envio de resposta por email...")
    
    # Primeiro, buscar um contacto para testar
    try:
        response = requests.get(f'{BASE_URL}/api/contatos')
        if response.status_code != 200:
            print("❌ Erro ao buscar contactos")
            return False
        
        contacts = response.json()
        if not contacts:
            print("❌ Nenhum contacto encontrado para testar")
            return False
        
        # Usar o primeiro contacto
        contact = contacts[0]
        print(f"📝 Usando contacto: {contact['nome']} ({contact['email']})")
        
        # Dados do email de teste
        email_data = {
            'contact_id': contact['id'],
            'subject': f'Teste de resposta - {datetime.now().strftime("%H:%M:%S")}',
            'message': f"""Olá {contact['nome']},

Este é um email de teste do sistema de resposta automática da Universidade Moderna.

Mensagem original:
Assunto: {contact['assunto']}
Data: {contact['data_envio']}

Obrigado pelo seu contacto!

Atenciosamente,
Equipa da Universidade Moderna"""
        }
        
        # Enviar email
        response = requests.post(
            f'{BASE_URL}/api/email/send-response',
            json=email_data,
            headers={'Content-Type': 'application/json'}
        )
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("✅ Email enviado com sucesso!")
                print(f"   ID da resposta: {result.get('email_response_id')}")
                return True
            else:
                print(f"❌ Erro ao enviar email: {result.get('message')}")
                return False
        else:
            print(f"❌ Erro HTTP {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erro inesperado: {str(e)}")
        return False

def test_get_email_responses():
    """Testa a busca de respostas de email"""
    print("\n📋 Testando busca de respostas de email...")
    
    try:
        # Buscar contactos
        response = requests.get(f'{BASE_URL}/api/contatos')
        if response.status_code != 200:
            print("❌ Erro ao buscar contactos")
            return False
        
        contacts = response.json()
        if not contacts:
            print("❌ Nenhum contacto encontrado")
            return False
        
        # Testar com o primeiro contacto
        contact = contacts[0]
        
        response = requests.get(f'{BASE_URL}/api/email/responses/{contact["id"]}')
        
        if response.status_code == 200:
            result = response.json()
            responses = result.get('responses', [])
            print(f"✅ Encontradas {len(responses)} respostas de email para {contact['nome']}")
            
            for resp in responses:
                status = "✅ Enviado" if resp['sent_successfully'] else "❌ Erro"
                print(f"   - {resp['subject']} ({status})")
            
            return True
        else:
            print(f"❌ Erro HTTP {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erro inesperado: {str(e)}")
        return False

def test_get_all_email_responses():
    """Testa a busca de todas as respostas de email"""
    print("\n📊 Testando busca de todas as respostas de email...")
    
    try:
        response = requests.get(f'{BASE_URL}/api/email/responses')
        
        if response.status_code == 200:
            result = response.json()
            responses = result.get('responses', [])
            pagination = result.get('pagination', {})
            
            print(f"✅ Encontradas {len(responses)} respostas de email")
            print(f"   Total: {pagination.get('total', 0)}")
            print(f"   Página: {pagination.get('page', 1)} de {pagination.get('pages', 1)}")
            
            return True
        else:
            print(f"❌ Erro HTTP {response.status_code}: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Erro inesperado: {str(e)}")
        return False

def main():
    """Função principal"""
    print("🚀 Testando Sistema de Email")
    print("=" * 50)
    
    # Verificar se o servidor está rodando
    try:
        response = requests.get(f'{BASE_URL}/api/contatos')
        if response.status_code != 200:
            print("❌ Servidor não está respondendo. Certifique-se de que o backend está rodando.")
            return
    except:
        print("❌ Não foi possível conectar ao servidor. Certifique-se de que o backend está rodando.")
        return
    
    print("✅ Servidor está respondendo")
    
    # Executar testes
    tests = [
        test_email_connection,
        test_send_email_response,
        test_get_email_responses,
        test_get_all_email_responses
    ]
    
    results = []
    for test in tests:
        try:
            result = test()
            results.append(result)
        except Exception as e:
            print(f"❌ Erro no teste: {str(e)}")
            results.append(False)
    
    # Resumo
    print("\n" + "=" * 50)
    print("📊 RESUMO DOS TESTES")
    print("=" * 50)
    
    test_names = [
        "Conexão SMTP",
        "Envio de Email",
        "Busca de Respostas",
        "Busca de Todas as Respostas"
    ]
    
    for i, (name, result) in enumerate(zip(test_names, results)):
        status = "✅ PASSOU" if result else "❌ FALHOU"
        print(f"{i+1}. {name}: {status}")
    
    passed = sum(results)
    total = len(results)
    
    print(f"\n🎯 Resultado: {passed}/{total} testes passaram")
    
    if passed == total:
        print("🎉 Todos os testes passaram! Sistema de email funcionando corretamente.")
    else:
        print("⚠️  Alguns testes falharam. Verifique a configuração do email.")

if __name__ == '__main__':
    main() 