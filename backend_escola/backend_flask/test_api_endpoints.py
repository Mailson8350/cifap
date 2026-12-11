#!/usr/bin/env python3
"""
Script para testar todas as APIs do sistema
"""
import requests
import json
from datetime import datetime

# Configurações
BASE_URL = "http://localhost:5000"
ENDPOINTS = [
    "/api/candidaturas",
    "/api/candidaturas/estatisticas",
    "/api/cursos",
    "/api/eventos",
    "/api/noticias",
    "/api/usuarios"
]

def test_api_endpoints():
    """Testar todos os endpoints da API"""
    print("🔍 TESTE DE ENDPOINTS DA API")
    print("=" * 50)
    print(f"🌐 Base URL: {BASE_URL}")
    print(f"⏰ Teste iniciado em: {datetime.now().strftime('%d/%m/%Y %H:%M:%S')}")
    print()
    
    results = {}
    
    for endpoint in ENDPOINTS:
        url = f"{BASE_URL}{endpoint}"
        print(f"📡 Testando: {endpoint}")
        
        try:
            response = requests.get(url, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Status: {response.status_code}")
                print(f"   📊 Dados recebidos: {len(data) if isinstance(data, list) else 'objeto'}")
                
                # Análise específica por endpoint
                if endpoint == "/api/candidaturas":
                    print(f"   📋 Candidaturas: {len(data)}")
                    if data:
                        statuses = {}
                        for app in data:
                            status = app.get('status', 'unknown')
                            statuses[status] = statuses.get(status, 0) + 1
                        print(f"   📈 Status: {statuses}")
                
                elif endpoint == "/api/candidaturas/estatisticas":
                    print(f"   📊 Estatísticas: {data}")
                
                elif endpoint == "/api/cursos":
                    print(f"   📚 Cursos: {len(data)}")
                    if data:
                        active_courses = [c for c in data if c.get('status') == 'ativo']
                        print(f"   ✅ Cursos ativos: {len(active_courses)}")
                
                elif endpoint == "/api/eventos":
                    print(f"   📅 Eventos: {len(data)}")
                
                elif endpoint == "/api/noticias":
                    print(f"   📰 Notícias: {len(data)}")
                
                elif endpoint == "/api/usuarios":
                    print(f"   👥 Usuários: {len(data)}")
                
                results[endpoint] = {
                    'status': 'success',
                    'status_code': response.status_code,
                    'data_count': len(data) if isinstance(data, list) else 'object'
                }
                
            else:
                print(f"   ❌ Status: {response.status_code}")
                print(f"   📄 Resposta: {response.text[:200]}...")
                results[endpoint] = {
                    'status': 'error',
                    'status_code': response.status_code,
                    'error': response.text[:200]
                }
                
        except requests.exceptions.ConnectionError:
            print(f"   ❌ Erro: Não foi possível conectar ao servidor")
            print(f"   💡 Verifique se o servidor Flask está rodando em {BASE_URL}")
            results[endpoint] = {
                'status': 'connection_error',
                'error': 'Servidor não disponível'
            }
            
        except requests.exceptions.Timeout:
            print(f"   ⏰ Erro: Timeout na requisição")
            results[endpoint] = {
                'status': 'timeout',
                'error': 'Timeout'
            }
            
        except Exception as e:
            print(f"   ❌ Erro inesperado: {e}")
            results[endpoint] = {
                'status': 'unexpected_error',
                'error': str(e)
            }
        
        print()
    
    # Resumo dos resultados
    print("📊 RESUMO DOS TESTES")
    print("=" * 50)
    
    successful = sum(1 for r in results.values() if r['status'] == 'success')
    total = len(results)
    
    print(f"✅ Endpoints funcionando: {successful}/{total}")
    print(f"📈 Taxa de sucesso: {(successful/total)*100:.1f}%")
    print()
    
    for endpoint, result in results.items():
        if result['status'] == 'success':
            print(f"✅ {endpoint}: OK")
        else:
            print(f"❌ {endpoint}: {result.get('error', 'Erro desconhecido')}")
    
    print()
    print("=" * 50)
    
    if successful == total:
        print("🎉 Todos os endpoints estão funcionando corretamente!")
    else:
        print("⚠️  Alguns endpoints apresentaram problemas.")
        print("💡 Verifique o servidor Flask e as rotas configuradas.")
    
    return results

def test_specific_endpoints():
    """Testar endpoints específicos com mais detalhes"""
    print("\n🔍 TESTE DETALHADO DE ENDPOINTS ESPECÍFICOS")
    print("=" * 50)
    
    # Teste de candidaturas com filtros
    print("\n📋 Testando filtros de candidaturas...")
    
    filters = [
        "?status=pendente",
        "?status=aprovada",
        "?curso_id=1",
        "?curso_id=2"
    ]
    
    for filter_param in filters:
        url = f"{BASE_URL}/api/candidaturas{filter_param}"
        try:
            response = requests.get(url, timeout=10)
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ {filter_param}: {len(data)} resultados")
            else:
                print(f"   ❌ {filter_param}: Status {response.status_code}")
        except Exception as e:
            print(f"   ❌ {filter_param}: Erro - {e}")
    
    # Teste de estatísticas
    print("\n📊 Testando estatísticas...")
    try:
        response = requests.get(f"{BASE_URL}/api/candidaturas/estatisticas", timeout=10)
        if response.status_code == 200:
            stats = response.json()
            print(f"   📈 Estatísticas carregadas:")
            for key, value in stats.items():
                print(f"      - {key}: {value}")
        else:
            print(f"   ❌ Erro ao carregar estatísticas: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Erro ao carregar estatísticas: {e}")

if __name__ == '__main__':
    # Teste básico
    results = test_api_endpoints()
    
    # Teste detalhado
    test_specific_endpoints()
    
    print("\n✅ Teste de APIs concluído!") 