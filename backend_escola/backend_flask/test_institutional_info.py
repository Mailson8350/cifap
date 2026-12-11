#!/usr/bin/env python3
"""
Script de teste para rotas de informações institucionais
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_institutional_info_routes():
    """Testar todas as rotas de informações institucionais"""
    
    print("🧪 Testando Rotas de Informações Institucionais")
    print("=" * 60)
    
    # 1. Testar GET - Obter informações
    print("\n1️⃣ Testando GET /institutional-info")
    try:
        response = requests.get(f"{BASE_URL}/institutional-info")
        if response.status_code == 200:
            data = response.json()
            print("✅ GET /institutional-info - Sucesso")
            print(f"   Instituição: {data.get('institution_name', 'N/A')}")
            print(f"   Email: {data.get('contact', {}).get('email', 'N/A')}")
        else:
            print(f"❌ GET /institutional-info - Erro {response.status_code}")
            print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na requisição GET: {e}")
    
    # 2. Testar GET - Informações públicas
    print("\n2️⃣ Testando GET /institutional-info/public")
    try:
        response = requests.get(f"{BASE_URL}/institutional-info/public")
        if response.status_code == 200:
            data = response.json()
            print("✅ GET /institutional-info/public - Sucesso")
            print(f"   Instituição: {data.get('institution_name', 'N/A')}")
            # Verificar se email de admin foi removido
            if 'emails' in data and 'admin' not in data['emails']:
                print("✅ Email de admin removido corretamente")
            else:
                print("⚠️ Email de admin ainda presente")
        else:
            print(f"❌ GET /institutional-info/public - Erro {response.status_code}")
    except Exception as e:
        print(f"❌ Erro na requisição GET public: {e}")
    
    # 3. Testar PUT - Atualizar informações
    print("\n3️⃣ Testando PUT /institutional-info")
    
    # Primeiro garantir que as informações existem
    try:
        response = requests.post(f"{BASE_URL}/institutional-info/reset")
        if response.status_code != 200:
            print("⚠️ Erro ao resetar informações antes do teste PUT")
    except Exception as e:
        print(f"⚠️ Erro ao preparar teste PUT: {e}")
    
    update_data = {
        "institution_name": "Liceu Politécnico SOS - Teste",
        "contact": {
            "phone": "+245 987 654 321"
        },
        "statistics": {
            "total_students": "1000+"
        }
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/institutional-info",
            json=update_data,
            headers={'Content-Type': 'application/json'}
        )
        if response.status_code == 200:
            data = response.json()
            print("✅ PUT /institutional-info - Sucesso")
            print(f"   Novo nome: {data.get('data', {}).get('institution_name', 'N/A')}")
            print(f"   Novo telefone: {data.get('data', {}).get('contact', {}).get('phone', 'N/A')}")
            print(f"   Novos alunos: {data.get('data', {}).get('statistics', {}).get('total_students', 'N/A')}")
        else:
            print(f"❌ PUT /institutional-info - Erro {response.status_code}")
            print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na requisição PUT: {e}")
    
    # 4. Testar POST - Reset para valores padrão
    print("\n4️⃣ Testando POST /institutional-info/reset")
    try:
        response = requests.post(f"{BASE_URL}/institutional-info/reset")
        if response.status_code == 200:
            data = response.json()
            print("✅ POST /institutional-info/reset - Sucesso")
            print(f"   Instituição resetada: {data.get('data', {}).get('institution_name', 'N/A')}")
        else:
            print(f"❌ POST /institutional-info/reset - Erro {response.status_code}")
            print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na requisição POST reset: {e}")
    
    # 5. Testar POST - Criar novas informações (deve falhar se já existir)
    print("\n5️⃣ Testando POST /institutional-info (deve falhar)")
    new_data = {
        "institution_name": "Nova Instituição",
        "institution_acronym": "NI",
        "contact": {
            "email": "info@nova.edu.gw"
        }
    }
    
    try:
        response = requests.post(
            f"{BASE_URL}/institutional-info",
            json=new_data,
            headers={'Content-Type': 'application/json'}
        )
        if response.status_code == 400:
            print("✅ POST /institutional-info - Falhou corretamente (já existe)")
        else:
            print(f"⚠️ POST /institutional-info - Status inesperado {response.status_code}")
            print(f"   Resposta: {response.text}")
    except Exception as e:
        print(f"❌ Erro na requisição POST: {e}")
    
    # 6. Verificar informações finais
    print("\n6️⃣ Verificando informações finais")
    try:
        response = requests.get(f"{BASE_URL}/institutional-info")
        if response.status_code == 200:
            data = response.json()
            print("✅ Informações finais obtidas com sucesso")
            print(f"   Instituição: {data.get('institution_name', 'N/A')}")
            print(f"   Email: {data.get('contact', {}).get('email', 'N/A')}")
            print(f"   Telefone: {data.get('contact', {}).get('phone', 'N/A')}")
            print(f"   Alunos: {data.get('statistics', {}).get('total_students', 'N/A')}")
        else:
            print(f"❌ Erro ao obter informações finais: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro na verificação final: {e}")
    
    print("\n" + "=" * 60)
    print("✅ Testes concluídos!")

def test_specific_fields():
    """Testar campos específicos"""
    print("\n🔍 Testando Campos Específicos")
    print("=" * 40)
    
    # Testar atualização de valores
    values_data = {
        "values": ["Qualidade", "Inovação", "Responsabilidade", "Excelência", "Compromisso"]
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/institutional-info",
            json=values_data,
            headers={'Content-Type': 'application/json'}
        )
        if response.status_code == 200:
            data = response.json()
            values = data.get('data', {}).get('values', [])
            print(f"✅ Valores atualizados: {', '.join(values)}")
        else:
            print(f"❌ Erro ao atualizar valores: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro ao testar valores: {e}")
    
    # Testar atualização de redes sociais
    social_data = {
        "social_media": {
            "facebook": "https://facebook.com/teste",
            "instagram": "https://instagram.com/teste"
        }
    }
    
    try:
        response = requests.put(
            f"{BASE_URL}/institutional-info",
            json=social_data,
            headers={'Content-Type': 'application/json'}
        )
        if response.status_code == 200:
            data = response.json()
            social = data.get('data', {}).get('social_media', {})
            print(f"✅ Redes sociais atualizadas:")
            print(f"   Facebook: {social.get('facebook', 'N/A')}")
            print(f"   Instagram: {social.get('instagram', 'N/A')}")
        else:
            print(f"❌ Erro ao atualizar redes sociais: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro ao testar redes sociais: {e}")

if __name__ == "__main__":
    # Testar rotas principais
    test_institutional_info_routes()
    
    # Testar campos específicos
    test_specific_fields() 