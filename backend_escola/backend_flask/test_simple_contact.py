#!/usr/bin/env python3
"""
Script simples para testar rotas de contactos
"""
import requests

BASE_URL = "http://localhost:5000"

def test_routes():
    """Testar rotas básicas"""
    
    print("🧪 Testando Rotas de Contactos")
    print("=" * 40)
    
    # Testar se o servidor está rodando
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"✅ Servidor rodando: {response.status_code}")
    except Exception as e:
        print(f"❌ Servidor não está rodando: {e}")
        return
    
    # Testar rota de contatos
    try:
        response = requests.get(f"{BASE_URL}/contatos")
        print(f"✅ Rota /contatos: {response.status_code}")
        if response.status_code == 200:
            print(f"   Dados: {response.json()}")
    except Exception as e:
        print(f"❌ Erro na rota /contatos: {e}")
    
    # Testar rota de API
    try:
        response = requests.get(f"{BASE_URL}/api/contatos")
        print(f"✅ Rota /api/contatos: {response.status_code}")
        if response.status_code == 200:
            print(f"   Dados: {response.json()}")
    except Exception as e:
        print(f"❌ Erro na rota /api/contatos: {e}")

if __name__ == "__main__":
    test_routes() 