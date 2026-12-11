import requests
import json
from datetime import datetime, timedelta

def test_create_evento():
    """Testa a criação de um evento"""
    url = "http://localhost:5000/api/eventos"
    
    # Data de início (amanhã)
    tomorrow = datetime.now() + timedelta(days=1)
    data_inicio = tomorrow.strftime("%Y-%m-%dT%H:%M:%S")
    
    # Data de fim (2 horas depois)
    data_fim = (tomorrow + timedelta(hours=2)).strftime("%Y-%m-%dT%H:%M:%S")
    
    evento_data = {
        "titulo": "Workshop de Programação Python",
        "descricao": "Um workshop prático sobre programação em Python para iniciantes. Aprenda os conceitos básicos e crie seu primeiro projeto.",
        "data_inicio": data_inicio,
        "data_fim": data_fim,
        "local": "Laboratório de Informática",
        "imagem_url": "https://exemplo.com/python-workshop.jpg",
        "status": "agendado"
        # organizador_id não incluído (deve ser opcional)
    }
    
    print("🧪 Testando criação de evento...")
    print(f"📤 Dados enviados: {json.dumps(evento_data, indent=2)}")
    
    try:
        response = requests.post(url, json=evento_data)
        
        print(f"📥 Status Code: {response.status_code}")
        print(f"📥 Response: {response.text}")
        
        if response.status_code == 201:
            print("✅ Evento criado com sucesso!")
            evento_criado = response.json()
            print(f"🆔 ID do evento: {evento_criado['id']}")
            print(f"📝 Título: {evento_criado['titulo']}")
            print(f"📅 Data início: {evento_criado['data_inicio']}")
            print(f"📍 Local: {evento_criado['local']}")
            print(f"📊 Status: {evento_criado['status']}")
        else:
            print("❌ Erro ao criar evento")
            
    except Exception as e:
        print(f"❌ Erro na requisição: {e}")

def test_get_eventos():
    """Testa a listagem de eventos"""
    url = "http://localhost:5000/api/eventos"
    
    print("\n📋 Testando listagem de eventos...")
    
    try:
        response = requests.get(url)
        
        print(f"📥 Status Code: {response.status_code}")
        
        if response.status_code == 200:
            eventos = response.json()
            print(f"✅ {len(eventos)} eventos encontrados")
            for evento in eventos:
                print(f"  - {evento['titulo']} ({evento['status']})")
        else:
            print("❌ Erro ao listar eventos")
            
    except Exception as e:
        print(f"❌ Erro na requisição: {e}")

if __name__ == "__main__":
    print("🚀 Iniciando testes de eventos...")
    test_create_evento()
    test_get_eventos()
    print("\n✨ Testes concluídos!") 