"""
Script rápido para testar se a rota de boletim está funcionando
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_consultar_boletim():
    """Testa a rota de consulta de boletim"""
    url = f"{BASE_URL}/boletim/consultar"
    data = {
        "codigo_aluno": "AL001",
        "trimestre": 1,
        "ano_letivo": "2024"
    }
    
    print(f"🔍 Testando: POST {url}")
    print(f"📦 Dados: {json.dumps(data, indent=2)}")
    print("-" * 50)
    
    try:
        response = requests.post(url, json=data)
        print(f"✅ Status: {response.status_code}")
        print(f"📄 Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    except requests.exceptions.ConnectionError:
        print("❌ ERRO: Servidor Flask não está rodando!")
        print("   Execute: python src/main.py")
    except Exception as e:
        print(f"❌ ERRO: {e}")

if __name__ == "__main__":
    test_consultar_boletim()

