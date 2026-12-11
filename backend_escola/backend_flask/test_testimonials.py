import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_testimonials():
    print("🧪 Testando rotas de testemunhos...")
    
    # Teste 1: Listar todos os testemunhos
    print("\n1. Listando todos os testemunhos...")
    try:
        response = requests.get(f"{BASE_URL}/testemunhos")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Testemunhos encontrados: {len(data)}")
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")
    
    # Teste 2: Criar um testemunho
    print("\n2. Criando um testemunho...")
    try:
        new_testimonial = {
            "nome": "João Silva",
            "cargo": "Ex-aluno - Técnico de Informática",
            "conteudo": "O curso técnico de informática foi fundamental para minha carreira. Os professores são excelentes e a formação prática me preparou muito bem para o mercado de trabalho. Recomendo fortemente!",
            "avaliacao": 5,
            "publicado": True
        }
        
        response = requests.post(f"{BASE_URL}/testemunhos", json=new_testimonial)
        print(f"Status: {response.status_code}")
        if response.status_code == 201:
            data = response.json()
            print("Testemunho criado com sucesso!")
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
            testimonial_id = data['id']
        else:
            print("Resposta:", response.text)
            return
    except Exception as e:
        print(f"Erro: {e}")
        return
    
    # Teste 3: Buscar testemunho específico
    print(f"\n3. Buscando testemunho {testimonial_id}...")
    try:
        response = requests.get(f"{BASE_URL}/testemunhos/{testimonial_id}")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")
    
    # Teste 4: Atualizar testemunho
    print(f"\n4. Atualizando testemunho {testimonial_id}...")
    try:
        update_data = {
            "avaliacao": 4,
            "publicado": False
        }
        
        response = requests.put(f"{BASE_URL}/testemunhos/{testimonial_id}", json=update_data)
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print("Testemunho atualizado com sucesso!")
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")
    
    # Teste 5: Toggle publish status
    print(f"\n5. Alterando status de publicação do testemunho {testimonial_id}...")
    try:
        response = requests.patch(f"{BASE_URL}/testemunhos/{testimonial_id}/toggle-publish")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print("Status alterado com sucesso!")
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")
    
    # Teste 6: Listar testemunhos publicados
    print("\n6. Listando testemunhos publicados...")
    try:
        response = requests.get(f"{BASE_URL}/testemunhos/publicados")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Testemunhos publicados: {len(data)}")
            print("Dados:", json.dumps(data, indent=2, ensure_ascii=False))
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")
    
    # Teste 7: Excluir testemunho
    print(f"\n7. Excluindo testemunho {testimonial_id}...")
    try:
        response = requests.delete(f"{BASE_URL}/testemunhos/{testimonial_id}")
        print(f"Status: {response.status_code}")
        if response.status_code == 200:
            print("Testemunho excluído com sucesso!")
        else:
            print("Resposta:", response.text)
    except Exception as e:
        print(f"Erro: {e}")

if __name__ == "__main__":
    test_testimonials() 