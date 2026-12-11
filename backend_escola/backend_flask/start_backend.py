#!/usr/bin/env python3
"""
Script para iniciar o backend Flask
"""

import os
import sys
import subprocess
import time

def start_backend():
    """Inicia o backend Flask"""
    
    print("🚀 Iniciando backend Flask...")
    
    # Verifica se estamos no diretório correto
    if not os.path.exists('src/main.py'):
        print("❌ Erro: Execute este script no diretório backend_flask")
        return
    
    try:
        # Inicia o servidor Flask
        print("📡 Iniciando servidor na porta 5000...")
        subprocess.run([sys.executable, 'src/main.py'], check=True)
    except KeyboardInterrupt:
        print("\n🛑 Servidor interrompido pelo usuário")
    except Exception as e:
        print(f"❌ Erro ao iniciar servidor: {str(e)}")

if __name__ == "__main__":
    start_backend() 