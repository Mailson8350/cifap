import requests
import json
from datetime import datetime

def test_candidaturas():
    """Testa as funcionalidades de candidaturas"""
    base_url = "http://localhost:5000/api"
    
    print("🚀 Testando funcionalidades de candidaturas...")
    
    # Teste 1: Listar candidaturas
    print("\n📋 1. Listando candidaturas...")
    try:
        response = requests.get(f"{base_url}/candidaturas")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            candidaturas = response.json()
            print(f"   ✅ {len(candidaturas)} candidaturas encontradas")
            for candidatura in candidaturas:
                print(f"      - {candidatura['nome_candidato']} ({candidatura['status']})")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro na requisição: {e}")
    
    # Teste 2: Estatísticas
    print("\n📊 2. Obtendo estatísticas...")
    try:
        response = requests.get(f"{base_url}/candidaturas/estatisticas")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            stats = response.json()
            print(f"   ✅ Estatísticas obtidas:")
            print(f"      - Total: {stats['total']}")
            print(f"      - Pendentes: {stats['pendentes']}")
            print(f"      - Em Análise: {stats['em_analise']}")
            print(f"      - Aprovadas: {stats['aprovadas']}")
            print(f"      - Rejeitadas: {stats['rejeitadas']}")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro na requisição: {e}")
    
    # Teste 3: Criar candidatura
    print("\n➕ 3. Criando nova candidatura...")
    candidatura_data = {
        "nome_candidato": "João Silva Santos",
        "email": "joao.silva@email.com",
        "telefone": "(11) 99999-9999",
        "curso_id": 1,
        "documento_cpf": "123.456.789-00",
        "observacoes": "Candidato interessado em programação"
    }
    
    try:
        response = requests.post(f"{base_url}/candidaturas", json=candidatura_data)
        print(f"   Status: {response.status_code}")
        if response.status_code == 201:
            candidatura_criada = response.json()
            print(f"   ✅ Candidatura criada com sucesso!")
            print(f"      - ID: {candidatura_criada['id']}")
            print(f"      - Nome: {candidatura_criada['nome_candidato']}")
            print(f"      - Status: {candidatura_criada['status']}")
            
            # Teste 4: Atualizar status
            candidatura_id = candidatura_criada['id']
            print(f"\n🔄 4. Atualizando status da candidatura {candidatura_id}...")
            
            status_data = {
                "status": "em_analise",
                "observacoes": "Candidatura em análise pelo coordenador"
            }
            
            response = requests.put(f"{base_url}/candidaturas/{candidatura_id}/status", json=status_data)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                candidatura_atualizada = response.json()
                print(f"   ✅ Status atualizado para: {candidatura_atualizada['status']}")
            else:
                print(f"   ❌ Erro: {response.text}")
                
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro na requisição: {e}")
    
    # Teste 5: Filtrar por status
    print("\n🔍 5. Filtrando candidaturas por status...")
    try:
        response = requests.get(f"{base_url}/candidaturas?status=pendente")
        print(f"   Status: {response.status_code}")
        if response.status_code == 200:
            candidaturas_pendentes = response.json()
            print(f"   ✅ {len(candidaturas_pendentes)} candidaturas pendentes encontradas")
        else:
            print(f"   ❌ Erro: {response.text}")
    except Exception as e:
        print(f"   ❌ Erro na requisição: {e}")
    
    print("\n✨ Testes de candidaturas concluídos!")

if __name__ == "__main__":
    test_candidaturas() 