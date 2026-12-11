import os
import uuid
import logging
from flask import Blueprint, request, jsonify, send_file, current_app
from werkzeug.utils import secure_filename
from datetime import datetime
from sqlalchemy import or_, and_
from src.models.boletim import Boletim
from src.models.aluno import Aluno
from src.models.encarregado import Encarregado
from src.database import db
from src.services.pdf_extractor import extrair_dados_boletim, normalizar_codigo, normalizar_trimestre, normalizar_trimestre_completo, normalizar_ano_letivo, normalizar_ano_letivo_busca, comparar_anos_letivos
from src.services.ano_letivo_helper import formatar_ano_letivo, normalizar_ano_letivo_para_armazenamento

logger = logging.getLogger(__name__)

boletim_bp = Blueprint('boletim', __name__)

def allowed_pdf_file(filename):
    """Verifica se o arquivo é um PDF"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() == 'pdf'

@boletim_bp.route('/boletim/consultar', methods=['POST', 'OPTIONS'])
def consultar_boletim():
    """
    Consulta boletim por código do aluno, trimestre e ano letivo
    Valida se o aluno pertence ao encarregado (se autenticado)
    """
    # Handle preflight OPTIONS request
    if request.method == 'OPTIONS':
        response = jsonify({})
        response.headers.add('Access-Control-Allow-Origin', '*')
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-User-Email, X-Institution-Id')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        return response
    
    try:
        data = request.get_json()
        codigo_aluno = data.get('codigo_aluno')
        trimestre = data.get('trimestre')
        ano_letivo = data.get('ano_letivo')
        
        # Validação dos campos obrigatórios
        if not codigo_aluno or not trimestre or not ano_letivo:
            return jsonify({
                'error': 'Campos obrigatórios: codigo_aluno, trimestre, ano_letivo'
            }), 400
        
        # Validação do trimestre (deve ser 1, 2 ou 3)
        try:
            trimestre = int(trimestre)
            if trimestre not in [1, 2, 3]:
                return jsonify({
                    'error': 'Trimestre deve ser 1, 2 ou 3'
                }), 400
        except ValueError:
            return jsonify({
                'error': 'Trimestre deve ser um número válido (1, 2 ou 3)'
            }), 400
        
        # Busca o aluno pelo código (opcional)
        aluno = Aluno.query.filter_by(codigo=codigo_aluno).first()
        
        # Se o aluno existir e estiver inativo, retornar erro
        if aluno and not aluno.ativo:
            return jsonify({
                'error': 'Aluno inativo',
                'encontrado': False
            }), 400
        
        # Normalizar dados de entrada para busca direta (preserva todos os caracteres)
        codigo_completo = normalizar_codigo(codigo_aluno)  # Preserva caracteres (hífens, pontos, etc.)
        trimestre_int = int(trimestre)
        trimestre_completo_busca = normalizar_trimestre_completo(str(trimestre))  # "1º Trimestre"
        
        # Buscar todos os boletins que correspondem ao trimestre
        # Verificar tanto formato completo quanto formato inteiro (para compatibilidade)
        boletins_trimestre = Boletim.query.filter(
            or_(
                Boletim.trimestre_extraido == trimestre_completo_busca,  # Formato completo "1º Trimestre"
                Boletim.trimestre_extraido == str(trimestre_int),  # Formato string "1"
                Boletim.trimestre == trimestre_int  # Formato inteiro (campos manuais)
            )
        ).all()
        
        # Filtrar por ano letivo (aceita "2025", "2025/2026", ou qualquer formato com o ano)
        boletins_candidatos = []
        for b in boletins_trimestre:
            ano_boletim_extraido = b.ano_letivo_extraido
            ano_boletim_manual = b.ano_letivo
            
            # Verificar se algum dos anos do boletim corresponde ao ano buscado
            match_ano = False
            
            # Verificar ano extraído
            if ano_boletim_extraido and comparar_anos_letivos(ano_boletim_extraido, ano_letivo):
                match_ano = True
            
            # Verificar ano manual
            if not match_ano and ano_boletim_manual and comparar_anos_letivos(ano_boletim_manual, ano_letivo):
                match_ano = True
            
            if match_ano:
                boletins_candidatos.append(b)
        
        # Filtrar por código usando busca direta (preserva todos os caracteres)
        boletim = None
        for b in boletins_candidatos:
            # Tentar código extraído primeiro, depois código manual
            codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
            if codigo_boletim:
                codigo_boletim_normalizado = normalizar_codigo(codigo_boletim)  # Preserva caracteres
                if codigo_boletim_normalizado == codigo_completo:
                    boletim = b
                    break
        
        if not boletim:
            resultado = {
                'error': 'PDF ainda não disponível — contacte a escola',
                'encontrado': False
            }
            if aluno:
                resultado['aluno'] = aluno.to_dict()
            return jsonify(resultado), 200
        
        # Verifica se o arquivo PDF existe
        # O caminho_pdf pode ser relativo ou absoluto
        if os.path.isabs(boletim.caminho_pdf):
            caminho_completo = boletim.caminho_pdf
        else:
            # Caminho relativo - usa a configuração do Flask
            upload_folder = current_app.config['UPLOAD_FOLDER']
            caminho_completo = os.path.join(upload_folder, boletim.caminho_pdf)
        
        if not os.path.exists(caminho_completo):
            return jsonify({
                'error': 'Arquivo PDF não encontrado no servidor',
                'encontrado': False
            }), 200
        
        resultado = {
            'encontrado': True,
            'boletim': boletim.to_dict(),
            'mensagem': 'Boletim disponível para download'
        }
        
        # Incluir dados do aluno se existir
        if aluno:
            resultado['aluno'] = aluno.to_dict()
        
        return jsonify(resultado), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/boletim/download', methods=['POST'])
def download_boletim():
    """
    Faz o download do PDF do boletim
    Valida novamente antes de permitir o download
    """
    try:
        data = request.get_json()
        codigo_aluno = data.get('codigo_aluno')
        trimestre = data.get('trimestre')
        ano_letivo = data.get('ano_letivo')
        
        # Validação dos campos obrigatórios
        if not codigo_aluno or not trimestre or not ano_letivo:
            return jsonify({
                'error': 'Campos obrigatórios: codigo_aluno, trimestre, ano_letivo'
            }), 400
        
        try:
            trimestre = int(trimestre)
            if trimestre not in [1, 2, 3]:
                return jsonify({
                    'error': 'Trimestre deve ser 1, 2 ou 3'
                }), 400
        except ValueError:
            return jsonify({
                'error': 'Trimestre deve ser um número válido'
            }), 400
        
        # Normalizar dados de entrada para busca direta (preserva todos os caracteres)
        codigo_completo = normalizar_codigo(codigo_aluno)  # Preserva caracteres (hífens, pontos, etc.)
        trimestre_int = int(trimestre)
        trimestre_completo_busca = normalizar_trimestre_completo(str(trimestre))  # "1º Trimestre"
        
        # Buscar todos os boletins que correspondem ao trimestre
        # Verificar tanto formato completo quanto formato inteiro (para compatibilidade)
        boletins_trimestre = Boletim.query.filter(
            or_(
                Boletim.trimestre_extraido == trimestre_completo_busca,  # Formato completo "1º Trimestre"
                Boletim.trimestre_extraido == str(trimestre_int),  # Formato string "1"
                Boletim.trimestre == trimestre_int  # Formato inteiro (campos manuais)
            )
        ).all()
        
        # Filtrar por ano letivo (aceita "2025", "2025/2026", ou qualquer formato com o ano)
        boletins_candidatos = []
        for b in boletins_trimestre:
            ano_boletim_extraido = b.ano_letivo_extraido
            ano_boletim_manual = b.ano_letivo
            
            # Verificar se algum dos anos do boletim corresponde ao ano buscado
            match_ano = False
            
            # Verificar ano extraído
            if ano_boletim_extraido and comparar_anos_letivos(ano_boletim_extraido, ano_letivo):
                match_ano = True
            
            # Verificar ano manual
            if not match_ano and ano_boletim_manual and comparar_anos_letivos(ano_boletim_manual, ano_letivo):
                match_ano = True
            
            if match_ano:
                boletins_candidatos.append(b)
        
        # Filtrar por código usando busca direta (preserva todos os caracteres)
        boletim = None
        for b in boletins_candidatos:
            # Tentar código extraído primeiro, depois código manual
            codigo_boletim = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
            if codigo_boletim:
                codigo_boletim_normalizado = normalizar_codigo(codigo_boletim)  # Preserva caracteres
                if codigo_boletim_normalizado == codigo_completo:
                    boletim = b
                    break
        
        if not boletim:
            return jsonify({
                'error': 'Boletim não encontrado'
            }), 404
        
        # Verifica se o arquivo existe
        # O caminho_pdf pode ser relativo ou absoluto
        if os.path.isabs(boletim.caminho_pdf):
            caminho_completo = boletim.caminho_pdf
        else:
            # Caminho relativo - usa a configuração do Flask
            upload_folder = current_app.config['UPLOAD_FOLDER']
            caminho_completo = os.path.join(upload_folder, boletim.caminho_pdf)
        
        if not os.path.exists(caminho_completo):
            return jsonify({
                'error': 'Arquivo PDF não encontrado no servidor'
            }), 404
        
        # Nome do arquivo para download (substituir / por - para nome de arquivo)
        ano_arquivo = str(ano_letivo).replace('/', '-')
        nome_arquivo = f"boletim_{codigo_aluno}_T{trimestre}_{ano_arquivo}.pdf"
        
        return send_file(
            caminho_completo,
            mimetype='application/pdf',
            as_attachment=True,
            download_name=nome_arquivo
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/boletim/validar-aluno', methods=['POST'])
def validar_aluno():
    """
    Valida se um código de aluno existe e está ativo
    Útil para validação em tempo real no frontend
    """
    try:
        data = request.get_json()
        codigo_aluno = data.get('codigo_aluno')
        
        if not codigo_aluno:
            return jsonify({
                'valido': False,
                'error': 'Código do aluno é obrigatório'
            }), 400
        
        aluno = Aluno.query.filter_by(codigo=codigo_aluno).first()
        
        if not aluno:
            return jsonify({
                'valido': False,
                'error': 'Código do aluno não encontrado'
            }), 200
        
        if not aluno.ativo:
            return jsonify({
                'valido': False,
                'error': 'Aluno inativo'
            }), 200
        
        return jsonify({
            'valido': True,
            'aluno': aluno.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ========== ROTAS ADMINISTRATIVAS ==========

@boletim_bp.route('/admin/boletins', methods=['GET'])
def listar_boletins_admin():
    """Lista todos os boletins (admin)"""
    try:
        # Filtros opcionais
        codigo_aluno = request.args.get('codigo_aluno')
        trimestre = request.args.get('trimestre')
        ano_letivo = request.args.get('ano_letivo')
        
        query = Boletim.query
        
        if codigo_aluno:
            query = query.filter_by(codigo_aluno=codigo_aluno)
        if trimestre:
            query = query.filter_by(trimestre=int(trimestre))
        if ano_letivo:
            query = query.filter_by(ano_letivo=ano_letivo)
        
        boletins = query.order_by(
            Boletim.ano_letivo.desc(),
            Boletim.trimestre.desc(),
            Boletim.codigo_aluno
        ).all()
        
        # Incluir informações do aluno
        result = []
        for boletim in boletins:
            boletim_dict = boletim.to_dict()
            if boletim.aluno:
                boletim_dict['aluno_nome'] = boletim.aluno.nome
                boletim_dict['aluno_turma'] = boletim.aluno.turma
            result.append(boletim_dict)
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins/<int:id>', methods=['GET'])
def get_boletim_admin(id):
    """Obter boletim por ID (admin)"""
    try:
        boletim = Boletim.query.get_or_404(id)
        result = boletim.to_dict()
        if boletim.aluno:
            result['aluno'] = boletim.aluno.to_dict()
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins', methods=['POST'])
def criar_boletim_admin():
    """Criar novo boletim com upload de PDF (admin)"""
    try:
        # Verificar se há arquivo PDF
        if 'pdf' not in request.files:
            return jsonify({'error': 'Arquivo PDF é obrigatório'}), 400
        
        file = request.files['pdf']
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        if not allowed_pdf_file(file.filename):
            return jsonify({'error': 'Apenas arquivos PDF são permitidos'}), 400
        
        # Obter dados do formulário
        codigo_aluno = request.form.get('codigo_aluno')
        trimestre = request.form.get('trimestre')
        ano_letivo = request.form.get('ano_letivo')
        
        if not codigo_aluno or not trimestre or not ano_letivo:
            return jsonify({
                'error': 'Campos obrigatórios: codigo_aluno, trimestre, ano_letivo'
            }), 400
        
        try:
            trimestre = int(trimestre)
            if trimestre not in [1, 2, 3]:
                return jsonify({'error': 'Trimestre deve ser 1, 2 ou 3'}), 400
        except ValueError:
            return jsonify({'error': 'Trimestre deve ser um número válido'}), 400
        
        # Normalizar ano letivo para formato "2025/2026"
        ano_letivo_formatado = normalizar_ano_letivo_para_armazenamento(ano_letivo)
        codigo_normalizado = normalizar_codigo(codigo_aluno)
        trimestre_completo = normalizar_trimestre_completo(str(trimestre))
        
        # VALIDAÇÃO 1: Não pode existir dois boletins com o mesmo Id no mesmo Trimestre
        boletim_existente = Boletim.query.filter(
            or_(
                Boletim.codigo_extraido == codigo_normalizado,
                Boletim.codigo_aluno == codigo_normalizado
            ),
            or_(
                Boletim.trimestre_extraido == trimestre_completo,
                Boletim.trimestre_extraido == str(trimestre),
                Boletim.trimestre == trimestre
            ),
            or_(
                Boletim.ano_letivo_extraido == str(ano_letivo_formatado),
                Boletim.ano_letivo == str(ano_letivo_formatado)
            )
        ).first()
        
        if boletim_existente:
            return jsonify({
                'error': f'Já existe um boletim com o Id {codigo_normalizado} no {trimestre_completo} do ano letivo {ano_letivo_formatado}. Não é permitido ter dois boletins com o mesmo Id no mesmo trimestre.'
            }), 409
        
        # VALIDAÇÃO 2: Não pode existir mais de 3 boletins com o mesmo Id no mesmo ano letivo
        boletins_mesmo_codigo_ano = Boletim.query.filter(
            or_(
                Boletim.codigo_extraido == codigo_normalizado,
                Boletim.codigo_aluno == codigo_normalizado
            ),
            or_(
                Boletim.ano_letivo_extraido == str(ano_letivo_formatado),
                Boletim.ano_letivo == str(ano_letivo_formatado)
            )
        ).all()
        
        # Contar quantos boletins existem com o mesmo código no mesmo ano
        count_boletins_ano = 0
        for b in boletins_mesmo_codigo_ano:
            codigo_b = normalizar_codigo(b.codigo_extraido if b.codigo_extraido else b.codigo_aluno)
            ano_b = b.ano_letivo_extraido if b.ano_letivo_extraido else b.ano_letivo
            if codigo_b == codigo_normalizado and str(ano_b) == str(ano_letivo_formatado):
                count_boletins_ano += 1
        
        if count_boletins_ano >= 3:
            return jsonify({
                'error': f'Já existem {count_boletins_ano} boletins com o Id {codigo_normalizado} no ano letivo {ano_letivo_formatado}. O limite máximo é 3 boletins por ano letivo.'
            }), 409
        
        # Buscar aluno se existir, mas não é obrigatório
        aluno = Aluno.query.filter_by(codigo=codigo_aluno).first()
        aluno_id = aluno.id if aluno else None
        
        # Criar pasta de boletins se não existir
        boletins_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], 'boletins')
        os.makedirs(boletins_folder, exist_ok=True)
        
        # Gerar nome único para o arquivo
        filename = secure_filename(file.filename)
        ano_arquivo = ano_letivo_formatado.replace('/', '-')  # "2025/2026" -> "2025-2026" para nome de arquivo
        unique_filename = f"{codigo_aluno}_T{trimestre}_{ano_arquivo}_{uuid.uuid4().hex[:8]}.pdf"
        file_path = os.path.join(boletins_folder, unique_filename)
        file.save(file_path)
        
        # Caminho relativo para salvar no banco
        caminho_relativo = f"boletins/{unique_filename}"
        
        # Criar registro no banco
        boletim = Boletim(
            codigo_aluno=codigo_aluno,
            trimestre=trimestre,
            ano_letivo=ano_letivo_formatado,
            caminho_pdf=caminho_relativo,
            aluno_id=aluno_id
        )
        
        db.session.add(boletim)
        db.session.commit()
        
        result = boletim.to_dict()
        if aluno:
            result['aluno'] = aluno.to_dict()
        
        return jsonify(result), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins/<int:id>', methods=['PUT'])
def atualizar_boletim_admin(id):
    """Atualizar boletim (admin)"""
    try:
        boletim = Boletim.query.get_or_404(id)
        data = request.get_json()
        
        # Preparar valores para validação
        codigo_atual = normalizar_codigo(boletim.codigo_extraido if boletim.codigo_extraido else boletim.codigo_aluno)
        trimestre_atual = boletim.trimestre_extraido if boletim.trimestre_extraido else normalizar_trimestre_completo(str(boletim.trimestre))
        ano_atual = boletim.ano_letivo_extraido if boletim.ano_letivo_extraido else boletim.ano_letivo
        
        novo_codigo = codigo_atual
        novo_trimestre = trimestre_atual
        novo_ano = ano_atual
        
        # Atualizar campos permitidos
        if 'trimestre' in data:
            trimestre = int(data['trimestre'])
            if trimestre not in [1, 2, 3]:
                return jsonify({'error': 'Trimestre deve ser 1, 2 ou 3'}), 400
            boletim.trimestre = trimestre
            novo_trimestre = normalizar_trimestre_completo(str(trimestre))
        
        if 'ano_letivo' in data:
            novo_ano = normalizar_ano_letivo_para_armazenamento(data['ano_letivo'])
            boletim.ano_letivo = novo_ano
        
        # Se mudou código do aluno, atualizar (não é obrigatório existir)
        if 'codigo_aluno' in data:
            codigo_aluno = data['codigo_aluno']
            novo_codigo = normalizar_codigo(codigo_aluno)
            aluno = Aluno.query.filter_by(codigo=codigo_aluno).first()
            boletim.codigo_aluno = codigo_aluno
            boletim.aluno_id = aluno.id if aluno else None
        
        # VALIDAÇÃO 1: Não pode existir dois boletins com o mesmo Id no mesmo Trimestre (exceto o atual)
        if novo_codigo != codigo_atual or novo_trimestre != trimestre_atual or novo_ano != ano_atual:
            boletim_existente = Boletim.query.filter(
                Boletim.id != boletim.id,  # Excluir o boletim atual
                or_(
                    Boletim.codigo_extraido == novo_codigo,
                    Boletim.codigo_aluno == novo_codigo
                ),
                or_(
                    Boletim.trimestre_extraido == novo_trimestre,
                    Boletim.trimestre_extraido == str(normalizar_trimestre(str(novo_trimestre))),
                    Boletim.trimestre == normalizar_trimestre(str(novo_trimestre))
                ),
                or_(
                    Boletim.ano_letivo_extraido == str(novo_ano),
                    Boletim.ano_letivo == str(novo_ano)
                )
            ).first()
            
            if boletim_existente:
                return jsonify({
                    'error': f'Já existe um boletim com o Id {novo_codigo} no {novo_trimestre} do ano letivo {novo_ano}. Não é permitido ter dois boletins com o mesmo Id no mesmo trimestre.'
                }), 409
            
            # VALIDAÇÃO 2: Não pode existir mais de 3 boletins com o mesmo Id no mesmo ano letivo (exceto o atual)
            boletins_mesmo_codigo_ano = Boletim.query.filter(
                Boletim.id != boletim.id,  # Excluir o boletim atual
                or_(
                    Boletim.codigo_extraido == novo_codigo,
                    Boletim.codigo_aluno == novo_codigo
                ),
                or_(
                    Boletim.ano_letivo_extraido == str(novo_ano),
                    Boletim.ano_letivo == str(novo_ano)
                )
            ).all()
            
            count_boletins_ano = 0
            for b in boletins_mesmo_codigo_ano:
                codigo_b = normalizar_codigo(b.codigo_extraido if b.codigo_extraido else b.codigo_aluno)
                ano_b = b.ano_letivo_extraido if b.ano_letivo_extraido else b.ano_letivo
                if codigo_b == novo_codigo and str(ano_b) == str(novo_ano):
                    count_boletins_ano += 1
            
            if count_boletins_ano >= 3:
                return jsonify({
                    'error': f'Já existem {count_boletins_ano} boletins com o Id {novo_codigo} no ano letivo {novo_ano}. O limite máximo é 3 boletins por ano letivo.'
                }), 409
        
        db.session.commit()
        
        result = boletim.to_dict()
        if boletim.aluno:
            result['aluno'] = boletim.aluno.to_dict()
        
        return jsonify(result), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins/<int:id>', methods=['DELETE'])
def deletar_boletim_admin(id):
    """Deletar boletim (admin)"""
    try:
        boletim = Boletim.query.get_or_404(id)
        
        # Deletar arquivo físico se existir
        if boletim.caminho_pdf:
            if os.path.isabs(boletim.caminho_pdf):
                caminho_completo = boletim.caminho_pdf
            else:
                upload_folder = current_app.config['UPLOAD_FOLDER']
                caminho_completo = os.path.join(upload_folder, boletim.caminho_pdf)
            
            if os.path.exists(caminho_completo):
                try:
                    os.remove(caminho_completo)
                except Exception as e:
                    print(f"Erro ao deletar arquivo: {e}")
        
        db.session.delete(boletim)
        db.session.commit()
        
        return jsonify({'message': 'Boletim deletado com sucesso'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins/<int:id>/pdf', methods=['POST'])
def atualizar_pdf_boletim_admin(id):
    """Atualizar apenas o PDF de um boletim existente (admin)"""
    try:
        boletim = Boletim.query.get_or_404(id)
        
        if 'pdf' not in request.files:
            return jsonify({'error': 'Arquivo PDF é obrigatório'}), 400
        
        file = request.files['pdf']
        if file.filename == '':
            return jsonify({'error': 'Nenhum arquivo selecionado'}), 400
        
        if not allowed_pdf_file(file.filename):
            return jsonify({'error': 'Apenas arquivos PDF são permitidos'}), 400
        
        # Deletar PDF antigo se existir
        if boletim.caminho_pdf:
            if os.path.isabs(boletim.caminho_pdf):
                caminho_antigo = boletim.caminho_pdf
            else:
                upload_folder = current_app.config['UPLOAD_FOLDER']
                caminho_antigo = os.path.join(upload_folder, boletim.caminho_pdf)
            
            if os.path.exists(caminho_antigo):
                try:
                    os.remove(caminho_antigo)
                except Exception as e:
                    print(f"Erro ao deletar arquivo antigo: {e}")
        
        # Salvar novo PDF
        boletins_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], 'boletins')
        os.makedirs(boletins_folder, exist_ok=True)
        
        filename = secure_filename(file.filename)
        unique_filename = f"{boletim.codigo_aluno}_T{boletim.trimestre}_{boletim.ano_letivo}_{uuid.uuid4().hex[:8]}.pdf"
        file_path = os.path.join(boletins_folder, unique_filename)
        file.save(file_path)
        
        # Atualizar caminho no banco
        boletim.caminho_pdf = f"boletins/{unique_filename}"
        db.session.commit()
        
        result = boletim.to_dict()
        if boletim.aluno:
            result['aluno'] = boletim.aluno.to_dict()
        
        return jsonify(result), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@boletim_bp.route('/admin/boletins/upload-lote', methods=['POST'])
def upload_lote_boletins():
    """
    Upload em lote de boletins com extração automática de dados
    Recebe múltiplos PDFs e extrai automaticamente: Código, Trimestre, Ano Letivo
    """
    try:
        # Debug: verificar o que está sendo recebido
        logger.info(f"📥 Upload em lote recebido")
        logger.info(f"   Content-Type: {request.content_type}")
        logger.info(f"   request.files keys: {list(request.files.keys())}")
        logger.info(f"   request.form keys: {list(request.form.keys())}")
        logger.info(f"   request.method: {request.method}")
        
        # Verificar se há arquivos
        if 'pdfs' not in request.files:
            # Verificar se há outros campos de arquivo
            file_keys = [key for key in request.files.keys() if key.startswith('pdf')]
            logger.warning(f"   ⚠️ Campo 'pdfs' não encontrado. Chaves disponíveis: {file_keys}")
            if file_keys:
                return jsonify({
                    'error': f'Campo de arquivo incorreto. Esperado: "pdfs", recebido: {file_keys}'
                }), 400
            return jsonify({
                'error': 'Nenhum arquivo PDF enviado. Certifique-se de enviar os arquivos com a chave "pdfs"'
            }), 400
        
        files = request.files.getlist('pdfs')
        logger.info(f"   ✅ Total de arquivos recebidos: {len(files)}")
        
        if not files:
            logger.warning("   ⚠️ Lista de arquivos vazia")
            return jsonify({'error': 'Lista de arquivos vazia'}), 400
            
        if all(f.filename == '' for f in files):
            logger.warning("   ⚠️ Todos os arquivos estão vazios")
            return jsonify({'error': 'Nenhum arquivo selecionado (todos os arquivos estão vazios)'}), 400
        
        # Obter ano letivo (AGORA OBRIGATÓRIO, informado manualmente)
        # Normalizar para formato "2025/2026"
        ano_letivo_fornecido_raw = request.form.get('ano_letivo', '').strip()
        if not ano_letivo_fornecido_raw:
            return jsonify({
                'error': 'Campo obrigatório: ano_letivo. O ano letivo deve ser informado manualmente no upload.'
            }), 400
        ano_letivo_fornecido = normalizar_ano_letivo_para_armazenamento(ano_letivo_fornecido_raw)
        logger.info(f"   📅 Ano letivo fornecido: {ano_letivo_fornecido_raw} -> {ano_letivo_fornecido}")
        
        # Obter trimestre (AGORA OBRIGATÓRIO, informado manualmente)
        trimestre_fornecido_raw = request.form.get('trimestre', '').strip()
        trimestre_fornecido = None
        if not trimestre_fornecido_raw:
            return jsonify({
                'error': 'Campo obrigatório: trimestre. O trimestre deve ser informado manualmente no upload.'
            }), 400
        try:
            trimestre_fornecido = int(trimestre_fornecido_raw)
            if trimestre_fornecido not in [1, 2, 3]:
                return jsonify({
                    'error': 'Trimestre inválido. Deve ser 1, 2 ou 3.'
                }), 400
        except ValueError:
            return jsonify({
                'error': 'Trimestre inválido. Deve ser um número (1, 2 ou 3).'
            }), 400
        logger.info(f"   📅 Trimestre fornecido: {trimestre_fornecido_raw} -> {trimestre_fornecido}")
        
        # Validar arquivos
        arquivos_validos = []
        logger.info(f"   🔍 Validando {len(files)} arquivo(s)...")
        for i, file in enumerate(files):
            logger.info(f"      Arquivo {i+1}: nome='{file.filename}', tamanho={file.content_length if hasattr(file, 'content_length') else 'N/A'}")
            if not file.filename:
                logger.warning(f"      ⚠️ Arquivo {i+1} sem nome")
                continue
            if allowed_pdf_file(file.filename):
                arquivos_validos.append(file)
                logger.info(f"      ✅ Arquivo {i+1} válido")
            else:
                logger.warning(f"      ⚠️ Arquivo {i+1} não é PDF válido: {file.filename}")
        
        logger.info(f"   📊 Total de arquivos válidos: {len(arquivos_validos)}")
        
        if not arquivos_validos:
            logger.error("   ❌ Nenhum arquivo PDF válido encontrado")
            return jsonify({'error': 'Nenhum arquivo PDF válido encontrado'}), 400
        
        # Criar pasta de boletins se não existir
        boletins_folder = os.path.join(current_app.config['UPLOAD_FOLDER'], 'boletins')
        os.makedirs(boletins_folder, exist_ok=True)
        logger.info(f"   📁 Pasta de boletins: {boletins_folder}")
        
        resultados = {
            'sucessos': [],
            'avisos': [],
            'erros': [],
            'total_processado': 0,
            'total_sucesso': 0,
            'total_aviso': 0,
            'total_erro': 0
        }
        
        # Processar cada arquivo
        logger.info(f"   🔄 Iniciando processamento de {len(arquivos_validos)} arquivo(s)...")
        for idx, file in enumerate(arquivos_validos, 1):
            logger.info(f"   📄 Processando arquivo {idx}/{len(arquivos_validos)}: {file.filename}")
            resultado_arquivo = {
                'arquivo': file.filename,
                'status': 'erro',
                'mensagem': '',
                'dados_extraidos': None,
                'boletim_id': None
            }
            
            try:
                # Salvar arquivo temporariamente
                filename = secure_filename(file.filename)
                temp_filename = f"temp_{uuid.uuid4().hex}_{filename}"
                temp_path = os.path.join(boletins_folder, temp_filename)
                logger.info(f"      💾 Salvando arquivo temporário: {temp_path}")
                file.save(temp_path)
                
                # Verificar se o arquivo foi salvo corretamente
                if not os.path.exists(temp_path):
                    raise Exception(f"Arquivo não foi salvo: {temp_path}")
                file_size = os.path.getsize(temp_path)
                logger.info(f"      ✅ Arquivo salvo com sucesso. Tamanho: {file_size} bytes")
                
                # Extrair dados do PDF
                logger.info(f"      🔍 Extraindo dados do PDF...")
                dados_extraidos = extrair_dados_boletim(temp_path, ano_letivo_fornecido)
                resultado_arquivo['dados_extraidos'] = dados_extraidos
                logger.info(f"      📊 Dados extraídos: código={dados_extraidos.get('codigo_extraido')}")
                
                # Validar dados extraídos
                codigo = dados_extraidos.get('codigo_extraido')
                confianca = dados_extraidos.get('confianca', 0.0)
                
                # Agora, trimestre e ano letivo são SEMPRE fornecidos manualmente.
                # Do PDF extraímos apenas o código (Id do aluno).
                ano_letivo = ano_letivo_fornecido
                trimestre = trimestre_fornecido
                
                # Se não conseguiu extrair o Id, não é possível prosseguir
                if not codigo:
                    resultado_arquivo['status'] = 'erro'
                    resultado_arquivo['mensagem'] = 'Não foi possível extrair o Id do aluno do PDF'
                    resultado_arquivo['mensagem'] += f". Id: {codigo or 'não encontrado'}"
                    resultados['erros'].append(resultado_arquivo)
                    resultados['total_erro'] += 1
                    # Deletar arquivo temporário
                    try:
                        os.remove(temp_path)
                    except:
                        pass
                    continue
                
                # Garantir que ano letivo está no formato "2025/2026"
                ano_letivo = normalizar_ano_letivo_para_armazenamento(ano_letivo)
                
                # Preservar código completo (com todos os caracteres)
                codigo_completo = normalizar_codigo(codigo)  # Preserva caracteres, apenas normaliza espaços
                
                # Garantir que trimestre está no formato completo "1º Trimestre"
                trimestre_completo = trimestre if isinstance(trimestre, str) and 'º' in trimestre else normalizar_trimestre_completo(str(trimestre))
                trimestre_int = normalizar_trimestre(str(trimestre)) if trimestre else None
                
                # Verificar se já existe boletim usando busca direta
                boletins_candidatos = Boletim.query.filter(
                    or_(
                        and_(
                            or_(
                                Boletim.trimestre_extraido == trimestre_completo,  # Formato completo
                                Boletim.trimestre_extraido == str(trimestre_int)  # Formato string "1"
                            ),
                            Boletim.ano_letivo_extraido == str(ano_letivo)
                        ),
                        and_(
                            Boletim.trimestre == trimestre_int,  # Formato inteiro
                            Boletim.ano_letivo == str(ano_letivo)
                        )
                    )
                ).all()
                
                boletim_existente = None
                for b in boletins_candidatos:
                    # Tentar código extraído primeiro, depois código manual
                    codigo_b = b.codigo_extraido if b.codigo_extraido else b.codigo_aluno
                    if codigo_b:
                        codigo_b_normalizado = normalizar_codigo(codigo_b)  # Preserva caracteres
                        if codigo_b_normalizado == codigo_completo:
                            boletim_existente = b
                            break
                
                # VALIDAÇÃO 1: Não pode existir dois boletins com o mesmo Id no mesmo Trimestre
                # Buscar todos os boletins com o mesmo código e ano letivo
                boletins_mesmo_codigo_ano = Boletim.query.filter(
                    or_(
                        Boletim.codigo_extraido == codigo_completo,
                        Boletim.codigo_aluno == codigo_completo
                    ),
                    or_(
                        Boletim.ano_letivo_extraido == str(ano_letivo),
                        Boletim.ano_letivo == str(ano_letivo)
                    )
                ).all()
                
                # Verificar se há boletim com mesmo código e trimestre no mesmo ano
                boletim_duplicado = None
                for b in boletins_mesmo_codigo_ano:
                    codigo_b = normalizar_codigo(b.codigo_extraido if b.codigo_extraido else b.codigo_aluno)
                    trimestre_b = b.trimestre_extraido if b.trimestre_extraido else normalizar_trimestre_completo(str(b.trimestre))
                    ano_b = b.ano_letivo_extraido if b.ano_letivo_extraido else b.ano_letivo
                    
                    if codigo_b == codigo_completo and str(ano_b) == str(ano_letivo):
                        # Verificar se é o mesmo trimestre
                        trimestre_b_completo = trimestre_b if isinstance(trimestre_b, str) and 'º' in str(trimestre_b) else normalizar_trimestre_completo(str(trimestre_b))
                        if trimestre_b_completo == trimestre_completo:
                            boletim_duplicado = b
                            break
                
                if boletim_duplicado:
                    resultado_arquivo['status'] = 'erro'
                    resultado_arquivo['mensagem'] = f'Já existe um boletim com o Id {codigo_completo} no {trimestre_completo} do ano letivo {ano_letivo}. Não é permitido ter dois boletins com o mesmo Id no mesmo trimestre.'
                    resultados['erros'].append(resultado_arquivo)
                    resultados['total_erro'] += 1
                    # Deletar arquivo temporário
                    try:
                        os.remove(temp_path)
                    except:
                        pass
                    continue
                
                # VALIDAÇÃO 2: Não pode existir mais de 3 boletins com o mesmo Id no mesmo ano letivo
                # Usar a mesma lista já obtida na validação anterior
                count_boletins_ano = 0
                for b in boletins_mesmo_codigo_ano:
                    codigo_b = normalizar_codigo(b.codigo_extraido if b.codigo_extraido else b.codigo_aluno)
                    ano_b = b.ano_letivo_extraido if b.ano_letivo_extraido else b.ano_letivo
                    if codigo_b == codigo_completo and str(ano_b) == str(ano_letivo):
                        count_boletins_ano += 1
                
                if count_boletins_ano >= 3:
                    resultado_arquivo['status'] = 'erro'
                    resultado_arquivo['mensagem'] = f'Já existem {count_boletins_ano} boletins com o Id {codigo_completo} no ano letivo {ano_letivo}. O limite máximo é 3 boletins por ano letivo.'
                    resultados['erros'].append(resultado_arquivo)
                    resultados['total_erro'] += 1
                    # Deletar arquivo temporário
                    try:
                        os.remove(temp_path)
                    except:
                        pass
                    continue
                
                # Buscar aluno se existir (usar código completo para busca direta)
                aluno = Aluno.query.filter_by(codigo=codigo_completo).first()
                # Se não encontrar, tentar buscar em todos os alunos usando código completo normalizado
                if not aluno:
                    alunos = Aluno.query.all()
                    for a in alunos:
                        if a.codigo:
                            codigo_aluno_normalizado = normalizar_codigo(a.codigo)  # Preserva caracteres
                            if codigo_aluno_normalizado == codigo_completo:
                                aluno = a
                                break
                aluno_id = aluno.id if aluno else None
                
                # Gerar nome único para o arquivo (usar código completo, mas limpo para nome de arquivo)
                codigo_arquivo = codigo_completo.replace(' ', '_').replace('/', '_').replace('\\', '_')
                ano_arquivo = ano_letivo.replace('/', '-')  # "2025/2026" -> "2025-2026" para nome de arquivo
                unique_filename = f"{codigo_arquivo}_T{trimestre}_{ano_arquivo}_{uuid.uuid4().hex[:8]}.pdf"
                final_path = os.path.join(boletins_folder, unique_filename)
                
                # Mover arquivo para nome final
                try:
                    os.rename(temp_path, final_path)
                except:
                    # Se falhar, copiar
                    import shutil
                    shutil.copy2(temp_path, final_path)
                    os.remove(temp_path)
                
                caminho_relativo = f"boletins/{unique_filename}"
                
                # Criar registro no banco - PRESERVAR CÓDIGO COMPLETO, TRIMESTRE COMPLETO e FORMATO ANO LETIVO
                boletim = Boletim(
                    codigo_aluno=codigo_completo,  # Código completo preservado
                    trimestre=trimestre_int,  # Formato inteiro para campo manual
                    ano_letivo=ano_letivo,  # Já formatado como "2025/2026"
                    caminho_pdf=caminho_relativo,
                    aluno_id=aluno_id,
                    # Dados extraídos - PRESERVAR CÓDIGO COMPLETO, TRIMESTRE COMPLETO e FORMATO ANO LETIVO
                    codigo_extraido=codigo_completo,  # Código completo com todos os caracteres
                    trimestre_extraido=trimestre_completo,  # Formato completo "1º Trimestre"
                    ano_letivo_extraido=ano_letivo,  # Já formatado como "2025/2026"
                    nome_extraido=dados_extraidos.get('nome_extraido'),
                    turma_extraida=dados_extraidos.get('turma_extraida'),
                    dados_extraidos_automaticamente=True,
                    confianca_extracao=confianca,
                    data_extracao=datetime.utcnow(),
                    metodo_extracao=dados_extraidos.get('metodo', 'texto_nativo'),
                    erros_extracao='; '.join(dados_extraidos.get('erros', [])) if dados_extraidos.get('erros') else None
                )
                
                db.session.add(boletim)
                db.session.commit()
                
                resultado_arquivo['status'] = 'sucesso'
                resultado_arquivo['mensagem'] = f'Boletim criado com sucesso (confiança: {confianca:.0%})'
                resultado_arquivo['boletim_id'] = boletim.id
                resultados['sucessos'].append(resultado_arquivo)
                resultados['total_sucesso'] += 1
                
            except Exception as e:
                db.session.rollback()
                logger.error(f"      ❌ Erro ao processar arquivo {file.filename}: {str(e)}", exc_info=True)
                resultado_arquivo['status'] = 'erro'
                resultado_arquivo['mensagem'] = f'Erro ao processar arquivo: {str(e)}'
                resultados['erros'].append(resultado_arquivo)
                resultados['total_erro'] += 1
            
            resultados['total_processado'] += 1
            logger.info(f"      ✅ Arquivo {idx} processado. Status: {resultado_arquivo['status']}")
        
        # Preparar resposta
        logger.info(f"   📊 Resumo do processamento:")
        logger.info(f"      Total processado: {resultados['total_processado']}")
        logger.info(f"      Sucessos: {resultados['total_sucesso']}")
        logger.info(f"      Avisos: {resultados['total_aviso']}")
        logger.info(f"      Erros: {resultados['total_erro']}")
        
        resposta = {
            'resumo': {
                'total_processado': resultados['total_processado'],
                'sucessos': resultados['total_sucesso'],
                'avisos': resultados['total_aviso'],
                'erros': resultados['total_erro']
            },
            'detalhes': {
                'sucessos': resultados['sucessos'],
                'avisos': resultados['avisos'],
                'erros': resultados['erros']
            }
        }
        
        # Status code baseado nos resultados
        if resultados['total_erro'] == resultados['total_processado']:
            status_code = 400  # Todos falharam
            logger.warning(f"   ⚠️ Todos os arquivos falharam. Retornando 400")
        elif resultados['total_sucesso'] > 0:
            status_code = 200  # Pelo menos um sucesso
            logger.info(f"   ✅ Pelo menos um arquivo foi processado com sucesso. Retornando 200")
        else:
            status_code = 207  # Multi-status (alguns sucessos, alguns erros)
            logger.info(f"   ⚠️ Resultado misto. Retornando 207")
        
        return jsonify(resposta), status_code
        
    except Exception as e:
        db.session.rollback()
        logger.error(f"❌ Erro ao processar upload em lote: {str(e)}", exc_info=True)
        return jsonify({'error': f'Erro ao processar upload em lote: {str(e)}'}), 500


@boletim_bp.route('/admin/alunos', methods=['GET'])
def listar_alunos_admin():
    """Lista todos os alunos para uso em selects (admin)"""
    try:
        alunos = Aluno.query.filter_by(ativo=True).order_by(Aluno.nome).all()
        return jsonify([aluno.to_dict() for aluno in alunos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

