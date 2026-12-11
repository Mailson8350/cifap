import requests
import json

def test_candidatura_code():
    """Testa a busca de candidatura por código"""
    
    base_url = "http://localhost:5000"
    
    # Primeiro, vamos listar todas as candidaturas para ver os códigos
    print("🔍 Listando candidaturas existentes...")
    try:
        response = requests.get(f"{base_url}/api/candidaturas")
        if response.status_code == 200:
            candidaturas = response.json()
            print(f"✅ Encontradas {len(candidaturas)} candidaturas:")
            for candidatura in candidaturas:
                print(f"   - ID: {candidatura['id']}, Código: {candidatura.get('codigo_candidatura', 'N/A')}, Nome: {candidatura['nome_candidato']}")
            
            if candidaturas:
                # Testar busca por código
                codigo_teste = candidaturas[0]['codigo_candidatura']
                print(f"\n🔍 Testando busca por código: {codigo_teste}")
                
                response = requests.get(f"{base_url}/api/candidaturas/codigo/{codigo_teste}")
                if response.status_code == 200:
                    candidatura = response.json()
                    print(f"✅ Candidatura encontrada:")
                    print(f"   - Nome: {candidatura['nome_candidato']}")
                    print(f"   - Email: {candidatura['email']}")
                    print(f"   - Status: {candidatura['status']}")
                else:
                    print(f"❌ Erro na busca: {response.status_code} - {response.text}")
            else:
                print("⚠️ Nenhuma candidatura encontrada para testar")
        else:
            print(f"❌ Erro ao listar candidaturas: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro na requisição: {e}")

if __name__ == "__main__":
    test_candidatura_code() 