#!/usr/bin/env python3
"""
Script para corrigir os status das mensagens de contacto
"""
import sys
import os

# Adicionar o diretório raiz ao path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.database import db
from src.models.contato import Contato

def fix_contact_status():
    """Corrigir os status das mensagens de contacto"""
    print("🔧 Corrigindo status das mensagens de contacto...")
    
    try:
        # Buscar todas as mensagens com status inválido
        invalid_contacts = Contato.query.filter(
            Contato.status.in_(['unread', 'read'])
        ).all()
        
        if not invalid_contacts:
            print("✅ Nenhuma mensagem com status inválido encontrada.")
            return True
        
        print(f"📧 Encontradas {len(invalid_contacts)} mensagens com status inválido.")
        
        # Corrigir os status
        for contact in invalid_contacts:
            old_status = contact.status
            if contact.status == 'unread':
                contact.status = 'novo'
            elif contact.status == 'read':
                contact.status = 'lido'
            
            print(f"  - ID {contact.id}: '{old_status}' → '{contact.status}'")
        
        db.session.commit()
        print(f"✅ Status corrigidos com sucesso!")
        
        # Listar todas as mensagens
        print("\n📋 Listando todas as mensagens...")
        all_contacts = Contato.query.order_by(Contato.data_envio.desc()).all()
        print(f"Total de mensagens no banco: {len(all_contacts)}")
        
        for contact in all_contacts:
            status_icon = "✅" if contact.status == 'lido' else "⏳"
            print(f"  - {contact.nome} ({contact.email}) - {contact.assunto} - {status_icon} {contact.status}")
            
    except Exception as e:
        db.session.rollback()
        print(f"❌ Erro ao corrigir status: {e}")
        return False
    
    return True

if __name__ == "__main__":
    try:
        # Inicializar a aplicação Flask
        from src.main import app
        
        with app.app_context():
            success = fix_contact_status()
            if success:
                print("\n🎉 Processo concluído com sucesso!")
            else:
                print("\n❌ Processo falhou!")
                
    except Exception as e:
        print(f"❌ Erro: {e}")
        sys.exit(1) 