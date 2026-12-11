import requests
import json
from datetime import datetime

def test_evento_debug():
    """Testa a criação de evento com debug detalhado"""
    url = "http://localhost:5000/api/eventos"
    
    # Simular dados como o frontend envia
    evento_data = {
        "titulo": "Teste Debug Evento",
        "descricao": "Evento para testar o formato dos dados",
        "data_inicio": "2024-12-25T10:00",  # Formato do input datetime-local
        "data_fim": "2024-12-25T12:00",     # Formato do input datetime-local
        "local": "Sala de Teste",
        "imagem_url": "https://exemplo.com/teste.jpg",
        "status": "agendado"
        # organizador_id não incluído
    }
    
    print("🧪 Testando criação de evento com debug...")
    print(f"📤 Dados enviados:")
    print(json.dumps(evento_data, indent=2, ensure_ascii=False))
    
    try:
        response = requests.post(url, json=evento_data)
        
        print(f"\n📥 Status Code: {response.status_code}")
        print(f"📥 Headers: {dict(response.headers)}")
        print(f"📥 Response: {response.text}")
        
        if response.status_code == 201:
            print("\n✅ Evento criado com sucesso!")
            evento_criado = response.json()
            print(f"🆔 ID: {evento_criado['id']}")
            print(f"📝 Título: {evento_criado['titulo']}")
            print(f"📅 Data início: {evento_criado['data_inicio']}")
            print(f"📅 Data fim: {evento_criado['data_fim']}")
            print(f"📍 Local: {evento_criado['local']}")
            print(f"📊 Status: {evento_criado['status']}")
            print(f"👤 Organizador ID: {evento_criado['organizador_id']}")
        else:
            print("\n❌ Erro ao criar evento")
            
    except Exception as e:
        print(f"\n❌ Erro na requisição: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    test_evento_debug() 