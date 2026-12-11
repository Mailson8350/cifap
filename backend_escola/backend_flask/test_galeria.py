#!/usr/bin/env python3
"""
Script para testar a API da galeria
"""

import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_galeria_api():
    """Testa todas as rotas da API da galeria"""
    
    print("🧪 Testando API da Galeria...")
    
    # Teste 1: Listar todos os itens
    print("\n1. Testando GET /api/galeria")
    try:
        response = requests.get(f"{BASE_URL}/galeria")
        if response.status_code == 200:
            items = response.json()
            print(f"✅ Sucesso! {len(items)} itens encontrados")
            for item in items[:3]:  # Mostrar apenas os primeiros 3
                print(f"   - {item['titulo']} ({item['categoria']})")
        else:
            print(f"❌ Erro: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    # Teste 2: Listar itens publicados
    print("\n2. Testando GET /api/galeria/publicados")
    try:
        response = requests.get(f"{BASE_URL}/galeria/publicados")
        if response.status_code == 200:
            items = response.json()
            print(f"✅ Sucesso! {len(items)} itens publicados encontrados")
        else:
            print(f"❌ Erro: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    # Teste 3: Listar categorias
    print("\n3. Testando GET /api/galeria/categorias")
    try:
        response = requests.get(f"{BASE_URL}/galeria/categorias")
        if response.status_code == 200:
            categories = response.json()
            print(f"✅ Sucesso! Categorias: {categories}")
        else:
            print(f"❌ Erro: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    # Teste 4: Filtrar por categoria
    print("\n4. Testando GET /api/galeria/categoria/Eventos")
    try:
        response = requests.get(f"{BASE_URL}/galeria/categoria/Eventos")
        if response.status_code == 200:
            items = response.json()
            print(f"✅ Sucesso! {len(items)} itens na categoria 'Eventos'")
        else:
            print(f"❌ Erro: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    # Teste 5: Obter item específico
    print("\n5. Testando GET /api/galeria/1")
    try:
        response = requests.get(f"{BASE_URL}/galeria/1")
        if response.status_code == 200:
            item = response.json()
            print(f"✅ Sucesso! Item: {item['titulo']}")
        else:
            print(f"❌ Erro: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    # Teste 6: Criar novo item
    print("\n6. Testando POST /api/galeria")
    new_item = {
        "titulo": "Teste API - Item Temporário",
        "descricao": "Item criado para teste da API",
        "imagem_url": "https://images.unsplash.com/photo-1523050854058-8df90110c9e1?w=800&h=600&fit=crop",
        "categoria": "Teste",
        "publicado": False
    }
    
    try:
        response = requests.post(f"{BASE_URL}/galeria", json=new_item)
        if response.status_code == 201:
            created_item = response.json()
            print(f"✅ Sucesso! Item criado com ID: {created_item['id']}")
            
            # Teste 7: Atualizar item
            print("\n7. Testando PUT /api/galeria/{id}")
            update_data = {"titulo": "Teste API - Item Atualizado"}
            response = requests.put(f"{BASE_URL}/galeria/{created_item['id']}", json=update_data)
            if response.status_code == 200:
                updated_item = response.json()
                print(f"✅ Sucesso! Item atualizado: {updated_item['titulo']}")
                
                # Teste 8: Alternar publicação
                print("\n8. Testando PATCH /api/galeria/{id}/toggle-publish")
                response = requests.patch(f"{BASE_URL}/galeria/{created_item['id']}/toggle-publish")
                if response.status_code == 200:
                    toggled_item = response.json()
                    print(f"✅ Sucesso! Status alterado para: {toggled_item['publicado']}")
                    
                    # Teste 9: Excluir item
                    print("\n9. Testando DELETE /api/galeria/{id}")
                    response = requests.delete(f"{BASE_URL}/galeria/{created_item['id']}")
                    if response.status_code == 200:
                        print("✅ Sucesso! Item excluído")
                    else:
                        print(f"❌ Erro ao excluir: {response.status_code}")
                else:
                    print(f"❌ Erro ao alternar publicação: {response.status_code}")
            else:
                print(f"❌ Erro ao atualizar: {response.status_code}")
        else:
            print(f"❌ Erro ao criar: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
    
    print("\n🎉 Testes da API da Galeria concluídos!")

if __name__ == '__main__':
    test_galeria_api() 