"""
Script para criar dados de exemplo: alunos, encarregados e boletins
Execute este script para popular o banco com dados de teste
"""
import os
import sys
sys.path.insert(0, os.path.dirname(__file__))

from src.main import app
from src.database import db
from src.models.aluno import Aluno
from src.models.encarregado import Encarregado
from src.models.boletim import Boletim

def create_sample_data():
    with app.app_context():
        # Criar encarregado de exemplo
        encarregado = Encarregado.query.filter_by(email='encarregado@exemplo.com').first()
        if not encarregado:
            encarregado = Encarregado(
                nome='João Silva',
                email='encarregado@exemplo.com',
                telefone='+245 123 456 789'
            )
            encarregado.set_password('senha123')
            db.session.add(encarregado)
            db.session.commit()
            print(f"✅ Encarregado criado: {encarregado.nome} (ID: {encarregado.id})")
        else:
            print(f"ℹ️  Encarregado já existe: {encarregado.nome}")

        # Criar alunos de exemplo
        alunos_data = [
            {
                'codigo': 'AL001',
                'nome': 'Maria Silva',
                'turma': '10A',
                'ano_letivo_atual': '2024',
                'encarregado_id': encarregado.id
            },
            {
                'codigo': 'AL002',
                'nome': 'Pedro Santos',
                'turma': '11B',
                'ano_letivo_atual': '2024',
                'encarregado_id': encarregado.id
            },
            {
                'codigo': 'AL003',
                'nome': 'Ana Costa',
                'turma': '12A',
                'ano_letivo_atual': '2024',
                'encarregado_id': encarregado.id
            }
        ]

        for aluno_data in alunos_data:
            aluno = Aluno.query.filter_by(codigo=aluno_data['codigo']).first()
            if not aluno:
                aluno = Aluno(**aluno_data)
                db.session.add(aluno)
                db.session.commit()
                print(f"✅ Aluno criado: {aluno.nome} (Código: {aluno.codigo})")
            else:
                print(f"ℹ️  Aluno já existe: {aluno.nome} (Código: {aluno.codigo})")

        # Criar boletins de exemplo
        # NOTA: Os PDFs precisam ser gerados/uploadados separadamente
        # Aqui criamos apenas os registros no banco
        boletins_data = [
            {
                'codigo_aluno': 'AL001',
                'trimestre': 1,
                'ano_letivo': '2024',
                'caminho_pdf': 'boletins/AL001_T1_2024.pdf'  # Caminho relativo
            },
            {
                'codigo_aluno': 'AL001',
                'trimestre': 2,
                'ano_letivo': '2024',
                'caminho_pdf': 'boletins/AL001_T2_2024.pdf'
            },
            {
                'codigo_aluno': 'AL002',
                'trimestre': 1,
                'ano_letivo': '2024',
                'caminho_pdf': 'boletins/AL002_T1_2024.pdf'
            }
        ]

        for boletim_data in boletins_data:
            # Buscar aluno pelo código
            aluno = Aluno.query.filter_by(codigo=boletim_data['codigo_aluno']).first()
            if aluno:
                boletim = Boletim.query.filter_by(
                    codigo_aluno=boletim_data['codigo_aluno'],
                    trimestre=boletim_data['trimestre'],
                    ano_letivo=boletim_data['ano_letivo']
                ).first()
                
                if not boletim:
                    boletim = Boletim(
                        codigo_aluno=boletim_data['codigo_aluno'],
                        trimestre=boletim_data['trimestre'],
                        ano_letivo=boletim_data['ano_letivo'],
                        caminho_pdf=boletim_data['caminho_pdf'],
                        aluno_id=aluno.id
                    )
                    db.session.add(boletim)
                    db.session.commit()
                    print(f"✅ Boletim criado: {boletim.codigo_aluno} - T{boletim.trimestre} - {boletim.ano_letivo}")
                else:
                    print(f"ℹ️  Boletim já existe: {boletim.codigo_aluno} - T{boletim.trimestre} - {boletim.ano_letivo}")
            else:
                print(f"⚠️  Aluno não encontrado: {boletim_data['codigo_aluno']}")

        print("\n✅ Dados de exemplo criados com sucesso!")
        print("\n📝 NOTA: Para que os boletins funcionem completamente, você precisa:")
        print("   1. Criar a pasta 'uploads/boletins' no diretório do backend")
        print("   2. Fazer upload dos PDFs dos boletins para essa pasta")
        print("   3. Ou ajustar o caminho_pdf nos registros do banco")

if __name__ == '__main__':
    create_sample_data()

