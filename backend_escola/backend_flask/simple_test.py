#!/usr/bin/env python3
"""
Script simples para testar o backend
"""

import requests
import time

def test_backend():
    """Testa se o backend está respondendo"""
    
    print("🧪 Testando backend...")
    print("=" * 30)
    
    # Aguarda um pouco para o servidor inicializar
    time.sleep(2)
    
    try:
        # Testa endpoint de eventos
        response = requests.get('http://localhost:5000/api/eventos', timeout=5)
        print(f"📅 Eventos: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   📊 {len(data)} eventos encontrados")
        else:
            print(f"   ❌ Erro: {response.text[:100]}")
    except requests.exceptions.ConnectionError:
        print("❌ Backend não está rodando")
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
    
    try:
        # Testa endpoint de notícias
        response = requests.get('http://localhost:5000/api/noticias', timeout=5)
        print(f"📰 Notícias: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   📊 {len(data)} notícias encontradas")
        else:
            print(f"   ❌ Erro: {response.text[:100]}")
    except Exception as e:
        print(f"❌ Erro: {str(e)}")
    
    try:
        # Testa endpoint de cursos
        response = requests.get('http://localhost:5000/api/cursos', timeout=5)
        print(f"📚 Cursos: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"   📊 {len(data)} cursos encontrados")
        else:
            print(f"   ❌ Erro: {response.text[:100]}")
    except Exception as e:
        print(f"❌ Erro: {str(e)}")

if __name__ == "__main__":
    test_backend() 