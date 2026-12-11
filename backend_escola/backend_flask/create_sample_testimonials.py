import requests
import json

BASE_URL = "http://localhost:5000/api"

def create_sample_testimonials():
    print("📝 Criando testemunhos de exemplo...")
    
    testimonials = [
        {
            "nome": "Maria Santos",
            "cargo": "Ex-aluna - Técnica de Administração",
            "conteudo": "O curso técnico de administração foi fundamental para minha carreira. Aprendi não apenas teoria, mas também habilidades práticas que uso diariamente no meu trabalho. Os professores são muito dedicados e a estrutura da escola é excelente.",
            "avaliacao": 5,
            "publicado": True
        },
        {
            "nome": "Pedro Costa",
            "cargo": "Ex-aluno - Técnico de Informática",
            "conteudo": "Graças ao curso técnico de informática, consegui meu primeiro emprego na área. A formação prática e os projetos desenvolvidos durante o curso foram essenciais para minha inserção no mercado de trabalho.",
            "avaliacao": 5,
            "publicado": True
        },
        {
            "nome": "Ana Oliveira",
            "cargo": "Ex-aluna - Técnica de Contabilidade",
            "conteudo": "O curso técnico de contabilidade superou minhas expectativas. A qualidade do ensino e o suporte dos professores me prepararam muito bem para os desafios profissionais. Recomendo fortemente!",
            "avaliacao": 4,
            "publicado": True
        },
        {
            "nome": "Carlos Ferreira",
            "cargo": "Ex-aluno - Técnico de Mecatrónica",
            "conteudo": "A formação técnica em mecatrónica foi excelente. Os laboratórios são bem equipados e os professores têm muita experiência na área. Consegui um bom emprego logo após terminar o curso.",
            "avaliacao": 5,
            "publicado": False
        },
        {
            "nome": "Sofia Rodrigues",
            "cargo": "Ex-aluna - Técnica de Turismo",
            "conteudo": "O curso técnico de turismo abriu muitas portas para mim. Aprendi sobre gestão hoteleira, atendimento ao cliente e organização de eventos. Hoje trabalho em um hotel de luxo e estou muito satisfeita.",
            "avaliacao": 4,
            "publicado": True
        }
    ]
    
    created_count = 0
    for i, testimonial in enumerate(testimonials, 1):
        try:
            print(f"\n{i}. Criando testemunho de {testimonial['nome']}...")
            response = requests.post(f"{BASE_URL}/testemunhos", json=testimonial)
            
            if response.status_code == 201:
                data = response.json()
                print(f"✅ Testemunho criado com sucesso! ID: {data['id']}")
                created_count += 1
            else:
                print(f"❌ Erro ao criar testemunho: {response.status_code}")
                print(f"Resposta: {response.text}")
        except Exception as e:
            print(f"❌ Erro: {e}")
    
    print(f"\n🎉 Processo concluído! {created_count} testemunhos criados com sucesso.")
    
    # Listar todos os testemunhos para verificar
    print("\n📋 Listando todos os testemunhos...")
    try:
        response = requests.get(f"{BASE_URL}/testemunhos")
        if response.status_code == 200:
            data = response.json()
            print(f"Total de testemunhos no banco: {len(data)}")
            for testimonial in data:
                status = "✅ Publicado" if testimonial['publicado'] else "⏳ Rascunho"
                print(f"  - {testimonial['nome']} ({testimonial['cargo']}) - {status}")
        else:
            print(f"Erro ao listar testemunhos: {response.status_code}")
    except Exception as e:
        print(f"Erro ao listar testemunhos: {e}")

if __name__ == "__main__":
    create_sample_testimonials() 