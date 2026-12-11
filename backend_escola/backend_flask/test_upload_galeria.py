#!/usr/bin/env python3
"""
Script para testar o upload de imagens na galeria
"""

import requests
import os

BASE_URL = "http://localhost:5000/api"

def test_upload_image():
    """Testa o upload de imagem para a galeria"""
    
    print("📤 Testando Upload de Imagem para Galeria...")
    
    # Criar uma imagem de teste simples (1x1 pixel PNG)
    test_image_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\x07tIME\x07\xe7\x0c\x1a\x0e\x1c\x00\x00\x00\x0cIDATx\x9cc```\x00\x00\x00\x04\x00\x01\xf5\xc7\xdd\x8c\x00\x00\x00\x00IEND\xaeB`\x82'
    
    # Salvar imagem temporária
    test_image_path = 'test_image.png'
    with open(test_image_path, 'wb') as f:
        f.write(test_image_data)
    
    try:
        # Teste 1: Upload de imagem
        print("\n1. Testando POST /api/galeria/upload")
        
        with open(test_image_path, 'rb') as f:
            files = {'file': ('test_image.png', f, 'image/png')}
            response = requests.post(f"{BASE_URL}/galeria/upload", files=files)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Sucesso! Imagem enviada:")
            print(f"   - Filename: {result['filename']}")
            print(f"   - URL: {result['url']}")
            
            # Teste 2: Criar item da galeria com a imagem enviada
            print("\n2. Testando criação de item com imagem enviada")
            
            new_item = {
                "titulo": "Teste Upload - Imagem Enviada",
                "descricao": "Item criado para testar upload de imagem",
                "imagem_url": result['url'],
                "categoria": "Teste",
                "publicado": False
            }
            
            response = requests.post(f"{BASE_URL}/galeria", json=new_item)
            if response.status_code == 201:
                created_item = response.json()
                print(f"✅ Sucesso! Item criado com ID: {created_item['id']}")
                print(f"   - Título: {created_item['titulo']}")
                print(f"   - Imagem: {created_item['imagem_url']}")
                
                # Teste 3: Verificar se a imagem está acessível
                print("\n3. Testando acesso à imagem")
                image_response = requests.get(f"http://localhost:5000{result['url']}")
                if image_response.status_code == 200:
                    print("✅ Sucesso! Imagem acessível via URL")
                else:
                    print(f"❌ Erro ao acessar imagem: {image_response.status_code}")
                
                # Teste 4: Excluir o item de teste
                print("\n4. Limpando item de teste")
                response = requests.delete(f"{BASE_URL}/galeria/{created_item['id']}")
                if response.status_code == 200:
                    print("✅ Sucesso! Item de teste excluído")
                else:
                    print(f"❌ Erro ao excluir item: {response.status_code}")
                
            else:
                print(f"❌ Erro ao criar item: {response.status_code}")
                print(f"   Resposta: {response.text}")
        else:
            print(f"❌ Erro no upload: {response.status_code}")
            print(f"   Resposta: {response.text}")
            
    except Exception as e:
        print(f"❌ Erro durante o teste: {e}")
    
    finally:
        # Limpar arquivo temporário
        if os.path.exists(test_image_path):
            os.remove(test_image_path)
            print(f"\n🧹 Arquivo temporário removido: {test_image_path}")
    
    print("\n🎉 Teste de Upload concluído!")

def test_invalid_upload():
    """Testa uploads inválidos"""
    
    print("\n🚫 Testando Uploads Inválidos...")
    
    # Teste 1: Sem arquivo
    print("\n1. Testando upload sem arquivo")
    try:
        response = requests.post(f"{BASE_URL}/galeria/upload")
        if response.status_code == 400:
            print("✅ Sucesso! Erro correto para upload sem arquivo")
        else:
            print(f"❌ Status inesperado: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro: {e}")
    
    # Teste 2: Arquivo vazio
    print("\n2. Testando upload com arquivo vazio")
    try:
        files = {'file': ('empty.txt', '', 'text/plain')}
        response = requests.post(f"{BASE_URL}/galeria/upload", files=files)
        if response.status_code == 400:
            print("✅ Sucesso! Erro correto para arquivo vazio")
        else:
            print(f"❌ Status inesperado: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro: {e}")
    
    # Teste 3: Tipo de arquivo não permitido
    print("\n3. Testando upload com tipo não permitido")
    try:
        files = {'file': ('test.txt', 'conteudo de teste', 'text/plain')}
        response = requests.post(f"{BASE_URL}/galeria/upload", files=files)
        if response.status_code == 400:
            print("✅ Sucesso! Erro correto para tipo não permitido")
        else:
            print(f"❌ Status inesperado: {response.status_code}")
    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == '__main__':
    test_upload_image()
    test_invalid_upload() 