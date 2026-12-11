#!/usr/bin/env python3
"""
Script de teste para verificar se o backend está funcionando corretamente
"""

import requests
import json

BASE_URL = 'http://localhost:5000/api'

def test_endpoints():
    """Testa os endpoints principais da API"""
    
    endpoints = [
        '/eventos',
        '/noticias', 
        '/cursos',
        '/usuarios'
    ]
    
    print("🧪 Testando endpoints do backend...")
    print("=" * 50)
    
    for endpoint in endpoints:
        try:
            response = requests.get(f"{BASE_URL}{endpoint}")
            print(f"✅ {endpoint}: {response.status_code}")
            if response.status_code == 200:
                data = response.json()
                print(f"   📊 Dados retornados: {len(data)} registros")
            else:
                print(f"   ❌ Erro: {response.text[:100]}...")
        except requests.exceptions.ConnectionError:
            print(f"❌ {endpoint}: Erro de conexão - Backend não está rodando")
        except Exception as e:
            print(f"❌ {endpoint}: Erro inesperado - {str(e)}")
        print()

def test_database():
    """Testa se o banco de dados está funcionando"""
    print("🗄️ Testando banco de dados...")
    print("=" * 50)
    
    try:
        # Testa criar um evento
        evento_data = {
            "titulo": "Teste de Evento",
            "descricao": "Evento de teste para verificar o backend",
            "data_inicio": "2024-12-31T10:00:00",
            "data_fim": "2024-12-31T12:00:00",
            "local": "Sala de Teste",
            "organizador_id": 1
        }
        
        response = requests.post(f"{BASE_URL}/eventos", json=evento_data)
        print(f"📝 Criar evento: {response.status_code}")
        if response.status_code == 201:
            print("   ✅ Evento criado com sucesso")
        else:
            print(f"   ❌ Erro: {response.text[:100]}...")
            
    except Exception as e:
        print(f"❌ Erro ao testar banco: {str(e)}")

if __name__ == "__main__":
    print("🚀 Iniciando testes do backend...")
    print()
    
    test_endpoints()
    test_database()
    
    print("🏁 Testes concluídos!") 