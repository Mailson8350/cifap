#!/usr/bin/env python3
"""
Script para resetar e recriar mensagens de contacto
"""
import sys
import os
from datetime import datetime, timedelta

# Adicionar o diretório raiz ao path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from src.database import db
from src.models.contato import Contato

def reset_contacts():
    """Resetar e recriar mensagens de contacto"""
    print("🔄 Resetando mensagens de contacto...")
    
    try:
        # Eliminar todas as mensagens existentes
        Contato.query.delete()
        db.session.commit()
        print("✅ Mensagens antigas eliminadas.")
        
        # Dados de exemplo com status corretos
        sample_contacts = [
            {
                'nome': 'Maria Santos',
                'email': 'maria.santos@email.com',
                'assunto': 'Informações sobre Cursos',
                'mensagem': 'Olá! Gostaria de obter mais informações sobre o curso de TIC. Quais são os requisitos de admissão e quando começam as inscrições? Obrigada!',
                'status': 'novo',
                'data_envio': datetime.now() - timedelta(hours=2)
            },
            {
                'nome': 'Pedro Costa',
                'email': 'pedro.costa@email.com',
                'assunto': 'Agendamento de Visita',
                'mensagem': 'Bom dia! Gostaria de agendar uma visita às instalações da escola para conhecer melhor os laboratórios e a infraestrutura. Qual seria o melhor horário?',
                'status': 'lido',
                'data_envio': datetime.now() - timedelta(days=1)
            },
            {
                'nome': 'Ana Oliveira',
                'email': 'ana.oliveira@email.com',
                'assunto': 'Candidaturas',
                'mensagem': 'Olá! Tenho interesse em candidatar-me ao curso de Administração. Pode-me informar sobre o processo de candidatura e documentação necessária?',
                'status': 'novo',
                'data_envio': datetime.now() - timedelta(hours=5)
            },
            {
                'nome': 'Carlos Ferreira',
                'email': 'carlos.ferreira@email.com',
                'assunto': 'Parcerias',
                'mensagem': 'Boa tarde! Sou representante de uma empresa e gostaria de discutir possíveis parcerias para estágios e formação profissional. Podemos agendar uma reunião?',
                'status': 'lido',
                'data_envio': datetime.now() - timedelta(days=2)
            },
            {
                'nome': 'Sofia Rodrigues',
                'email': 'sofia.rodrigues@email.com',
                'assunto': 'Outros',
                'mensagem': 'Olá! Gostaria de saber se vocês oferecem cursos de formação contínua para profissionais já formados. Obrigada pela atenção!',
                'status': 'novo',
                'data_envio': datetime.now() - timedelta(hours=1)
            }
        ]
        
        # Criar novas mensagens
        for i, contact_data in enumerate(sample_contacts, 1):
            new_contact = Contato(
                nome=contact_data['nome'],
                email=contact_data['email'],
                assunto=contact_data['assunto'],
                mensagem=contact_data['mensagem'],
                status=contact_data['status'],
                data_envio=contact_data['data_envio']
            )
            
            db.session.add(new_contact)
            print(f"{i}. Criando mensagem de {contact_data['nome']}...")
        
        db.session.commit()
        print(f"✅ Criadas {len(sample_contacts)} mensagens de contacto com sucesso!")
        
        # Listar todas as mensagens
        print("\n📋 Listando todas as mensagens...")
        all_contacts = Contato.query.order_by(Contato.data_envio.desc()).all()
        print(f"Total de mensagens no banco: {len(all_contacts)}")
        
        for contact in all_contacts:
            status_icon = "✅" if contact.status == 'lido' else "⏳"
            print(f"  - {contact.nome} ({contact.email}) - {contact.assunto} - {status_icon} {contact.status}")
            
    except Exception as e:
        db.session.rollback()
        print(f"❌ Erro ao resetar mensagens: {e}")
        return False
    
    return True

if __name__ == "__main__":
    try:
        # Inicializar a aplicação Flask
        from src.main import app
        
        with app.app_context():
            success = reset_contacts()
            if success:
                print("\n🎉 Processo concluído com sucesso!")
            else:
                print("\n❌ Processo falhou!")
                
    except Exception as e:
        print(f"❌ Erro: {e}")
        sys.exit(1) 