#!/usr/bin/env python3
"""
Script para testar atualização de informações institucionais
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_update_institutional_info():
    """Testar atualização de informações institucionais"""
    
    print("🧪 Testando Atualização de Informações Institucionais")
    print("=" * 60)
    
    # 1. Ver informações atuais
    print("\n1️⃣ Informações atuais:")
    try:
        response = requests.get(f"{BASE_URL}/institutional-info/public")
        if response.status_code == 200:
            data = response.json()
            print(f"   Instituição: {data.get('institution_name', 'N/A')}")
            print(f"   Email: {data.get('contact', {}).get('email', 'N/A')}")
            print(f"   Alunos: {data.get('statistics', {}).get('total_students', 'N/A')}")
        else:
            print(f"❌ Erro ao obter informações: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro: {e}")
    
    # 2. Atualizar para "Escola Técnica Nova"
    print("\n2️⃣ Atualizando para 'Escola Técnica Nova':")
    update_data = {
        "institution_name": "Escola Técnica Nova",
        "institution_acronym": "ETN",
        "institution_subtitle": "Formação Técnica de Excelência",
        "contact": {
            "email": "info@escolanova.edu.gw",
            "phone": "+245 987 654 321",
            "address": "Avenida da Liberdade, 456, Bissau, Guiné-Bissau"
        },
        "statistics": {
            "total_students": "1200+",
            "total_teachers": "60+",
            "total_courses": "6+",
            "approval_rate": "95%"
        },
        "values": ["Qualidade", "Inovação", "Responsabilidade", "Excelência", "Compromisso"]
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/institutional-info",
            json=update_data,
            headers={'Content-Type': 'application/json'}
        )
        if response.status_code == 200:
            data = response.json()
            print("✅ Atualização realizada com sucesso!")
            print(f"   Nova instituição: {data.get('data', {}).get('institution_name', 'N/A')}")
            print(f"   Novo email: {data.get('data', {}).get('contact', {}).get('email', 'N/A')}")
            print(f"   Novos alunos: {data.get('data', {}).get('statistics', {}).get('total_students', 'N/A')}")
        else:
            print(f"❌ Erro na atualização: {response.status_code}")
            print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na atualização: {e}")
    
    # 3. Verificar informações atualizadas
    print("\n3️⃣ Verificando informações atualizadas:")
    try:
        response = requests.get(f"{BASE_URL}/institutional-info/public")
        if response.status_code == 200:
            data = response.json()
            print(f"   Instituição: {data.get('institution_name', 'N/A')}")
            print(f"   Email: {data.get('contact', {}).get('email', 'N/A')}")
            print(f"   Alunos: {data.get('statistics', {}).get('total_students', 'N/A')}")
            print(f"   Valores: {', '.join(data.get('values', []))}")
        else:
            print(f"❌ Erro ao verificar: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro: {e}")
    
    print("\n" + "=" * 60)
    print("✅ Teste concluído!")

def test_reset_to_default():
    """Resetar para valores padrão"""
    print("\n🔄 Resetando para valores padrão...")
    try:
        response = requests.post(f"{BASE_URL}/institutional-info/reset")
        if response.status_code == 200:
            data = response.json()
            print("✅ Reset realizado com sucesso!")
            print(f"   Instituição: {data.get('data', {}).get('institution_name', 'N/A')}")
        else:
            print(f"❌ Erro no reset: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro no reset: {e}")

if __name__ == "__main__":
    # Testar atualização
    test_update_institutional_info()
    
    # Perguntar se quer resetar
    print("\n" + "=" * 60)
    choice = input("Deseja resetar para valores padrão? (s/n): ").lower()
    if choice in ['s', 'sim', 'y', 'yes']:
        test_reset_to_default()
    
    print("\n🎉 Testes concluídos!") 