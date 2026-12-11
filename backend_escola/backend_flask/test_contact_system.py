#!/usr/bin/env python3
"""
Script para testar o sistema de contactos
"""
import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5000/api"

def test_contact_system():
    """Testar sistema de contactos"""
    
    print("🧪 Testando Sistema de Contactos")
    print("=" * 60)
    
    # 1. Enviar mensagens de teste
    print("\n1️⃣ Enviando mensagens de teste:")
    
    test_messages = [
        {
            "name": "João Silva",
            "email": "joao.silva@email.com",
            "subject": "Informações sobre cursos técnicos",
            "message": "Olá, gostaria de saber mais informações sobre os cursos técnicos disponíveis. Qual é a duração e os requisitos de admissão?"
        },
        {
            "name": "Maria Santos",
            "email": "maria.santos@email.com",
            "subject": "Dúvida sobre admissões",
            "message": "Bom dia! Tenho interesse em ingressar na instituição. Podem me informar sobre o processo de candidatura e documentos necessários?"
        },
        {
            "name": "Pedro Costa",
            "email": "pedro.costa@email.com",
            "subject": "Horário de funcionamento",
            "message": "Preciso saber o horário de funcionamento da secretaria para fazer a minha inscrição. Obrigado!"
        },
        {
            "name": "Ana Oliveira",
            "email": "ana.oliveira@email.com",
            "subject": "Bolsa de estudos",
            "message": "Existe algum programa de bolsa de estudos para alunos com dificuldades financeiras? Gostaria de mais informações."
        },
        {
            "name": "Carlos Ferreira",
            "email": "carlos.ferreira@email.com",
            "subject": "Visita à instituição",
            "message": "Gostaria de agendar uma visita à instituição para conhecer as instalações e falar com os professores. É possível?"
        }
    ]
    
    for i, message in enumerate(test_messages, 1):
        try:
            # Converter para o formato esperado pelo backend
            backend_message = {
                'nome': message['name'],
                'email': message['email'],
                'assunto': message['subject'],
                'mensagem': message['message']
            }
            
            response = requests.post(
                f"{BASE_URL}/contatos",
                json=backend_message,
                headers={'Content-Type': 'application/json'}
            )
            if response.status_code == 201:
                data = response.json()
                print(f"   ✅ Mensagem {i} enviada com sucesso (ID: {data.get('id')})")
            else:
                print(f"   ❌ Erro ao enviar mensagem {i}: {response.status_code}")
        except Exception as e:
            print(f"   ❌ Erro ao enviar mensagem {i}: {e}")
    
    # 2. Listar mensagens
    print("\n2️⃣ Listando mensagens:")
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        if response.status_code == 200:
            messages = response.json()
            print(f"   ✅ {len(messages)} mensagens encontradas")
            
            for msg in messages[:3]:  # Mostrar apenas as 3 primeiras
                print(f"      - {msg['nome']} ({msg['email']}): {msg['assunto']} - Status: {msg['status']}")
        else:
            print(f"   ❌ Erro ao listar mensagens: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erro ao listar mensagens: {e}")
    
    # 3. Testar atualização de status
    print("\n3️⃣ Testando atualização de status:")
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        if response.status_code == 200:
            messages = response.json()
            if messages:
                first_message = messages[0]
                message_id = first_message['id']
                
                # Marcar como lida
                response = requests.put(
                    f"{BASE_URL}/contatos/{message_id}/status",
                    json={"status": "lido"},
                    headers={'Content-Type': 'application/json'}
                )
                if response.status_code == 200:
                    print(f"   ✅ Mensagem {message_id} marcada como lida")
                else:
                    print(f"   ❌ Erro ao marcar como lida: {response.status_code}")
                
                # Marcar como respondida
                response = requests.put(
                    f"{BASE_URL}/contatos/{message_id}/status",
                    json={"status": "respondido"},
                    headers={'Content-Type': 'application/json'}
                )
                if response.status_code == 200:
                    print(f"   ✅ Mensagem {message_id} marcada como respondida")
                else:
                    print(f"   ❌ Erro ao marcar como respondida: {response.status_code}")
                
                # Arquivar
                response = requests.put(
                    f"{BASE_URL}/contatos/{message_id}/status",
                    json={"status": "arquivado"},
                    headers={'Content-Type': 'application/json'}
                )
                if response.status_code == 200:
                    print(f"   ✅ Mensagem {message_id} arquivada")
                else:
                    print(f"   ❌ Erro ao arquivar: {response.status_code}")
            else:
                print("   ⚠️ Nenhuma mensagem para testar")
        else:
            print(f"   ❌ Erro ao obter mensagens: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erro ao testar status: {e}")
    
    # 4. Verificar mensagem específica
    print("\n4️⃣ Verificando mensagem específica:")
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        if response.status_code == 200:
            messages = response.json()
            if messages:
                message_id = messages[0]['id']
                response = requests.get(f"{BASE_URL}/contatos/{message_id}")
                if response.status_code == 200:
                    message = response.json()
                    print(f"   ✅ Mensagem {message_id} obtida:")
                    print(f"      Nome: {message['nome']}")
                    print(f"      Email: {message['email']}")
                    print(f"      Assunto: {message['assunto']}")
                    print(f"      Status: {message['status']}")
                else:
                    print(f"   ❌ Erro ao obter mensagem específica: {response.status_code}")
            else:
                print("   ⚠️ Nenhuma mensagem para verificar")
        else:
            print(f"   ❌ Erro ao obter mensagens: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erro ao verificar mensagem: {e}")
    
    # 5. Estatísticas finais
    print("\n5️⃣ Estatísticas finais:")
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        if response.status_code == 200:
            messages = response.json()
            
            stats = {
                'total': len(messages),
                'novo': len([m for m in messages if m['status'] == 'novo']),
                'lido': len([m for m in messages if m['status'] == 'lido']),
                'respondido': len([m for m in messages if m['status'] == 'respondido']),
                'arquivado': len([m for m in messages if m['status'] == 'arquivado'])
            }
            
            print(f"   📊 Total: {stats['total']}")
            print(f"   📊 Não lidas: {stats['novo']}")
            print(f"   📊 Lidas: {stats['lido']}")
            print(f"   📊 Respondidas: {stats['respondido']}")
            print(f"   📊 Arquivadas: {stats['arquivado']}")
        else:
            print(f"   ❌ Erro ao obter estatísticas: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erro ao obter estatísticas: {e}")
    
    print("\n" + "=" * 60)
    print("✅ Teste do sistema de contactos concluído!")

def cleanup_test_messages():
    """Limpar mensagens de teste (opcional)"""
    print("\n🧹 Limpando mensagens de teste...")
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        if response.status_code == 200:
            messages = response.json()
            deleted_count = 0
            
            for message in messages:
                if any(email in message['email'] for email in ['@email.com']):
                    try:
                        delete_response = requests.delete(f"{BASE_URL}/contatos/{message['id']}")
                        if delete_response.status_code == 200:
                            deleted_count += 1
                    except:
                        pass
            
            print(f"   ✅ {deleted_count} mensagens de teste removidas")
        else:
            print("   ❌ Erro ao obter mensagens para limpeza")
    except Exception as e:
        print(f"   ❌ Erro na limpeza: {e}")

if __name__ == "__main__":
    # Testar sistema
    test_contact_system()
    
    # Perguntar se quer limpar
    print("\n" + "=" * 60)
    choice = input("Deseja limpar as mensagens de teste? (s/n): ").lower()
    if choice in ['s', 'sim', 'y', 'yes']:
        cleanup_test_messages()
    
    print("\n🎉 Testes concluídos!") 