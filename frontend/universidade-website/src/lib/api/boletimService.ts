import api from './api';

export interface ConsultarBoletimRequest {
  codigo_aluno: string;
  trimestre: number;
  ano_letivo: string;
}

export interface BoletimResponse {
  encontrado: boolean;
  boletim?: {
    id: number;
    codigo_aluno: string;
    trimestre: number;
    ano_letivo: string;
    caminho_pdf: string;
    data_geracao: string;
    data_atualizacao: string;
  };
  aluno?: {
    id: number;
    codigo: string;
    nome: string;
    turma: string;
    ano_letivo_atual: string;
  };
  mensagem?: string;
  error?: string;
}

export const boletimService = {
  /**
   * Consulta um boletim por código do aluno, trimestre e ano letivo
   */
  async consultar(data: ConsultarBoletimRequest): Promise<BoletimResponse> {
    const response = await api.post<BoletimResponse>('/boletim/consultar', data);
    return response.data;
  },

  /**
   * Faz o download do PDF do boletim
   */
  async download(data: ConsultarBoletimRequest): Promise<Blob> {
    const response = await api.post('/boletim/download', data, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Valida se um código de aluno existe
   */
  async validarAluno(codigoAluno: string): Promise<{ valido: boolean; aluno?: any; error?: string }> {
    const response = await api.post('/boletim/validar-aluno', {
      codigo_aluno: codigoAluno,
    });
    return response.data;
  },

  // ========== MÉTODOS ADMINISTRATIVOS ==========

  /**
   * Lista todos os boletins (admin)
   */
  async listarBoletins(filtros?: { codigo_aluno?: string; trimestre?: number; ano_letivo?: string }): Promise<BoletimAdmin[]> {
    const params = new URLSearchParams();
    if (filtros?.codigo_aluno) params.append('codigo_aluno', filtros.codigo_aluno);
    if (filtros?.trimestre) params.append('trimestre', filtros.trimestre.toString());
    if (filtros?.ano_letivo) params.append('ano_letivo', filtros.ano_letivo);
    
    const response = await api.get(`/admin/boletins?${params.toString()}`);
    return response.data;
  },

  /**
   * Obter boletim por ID (admin)
   */
  async getBoletimById(id: number): Promise<BoletimAdmin> {
    const response = await api.get(`/admin/boletins/${id}`);
    return response.data;
  },

  /**
   * Criar novo boletim com upload de PDF (admin)
   */
  async criarBoletim(data: CriarBoletimData): Promise<BoletimAdmin> {
    const formData = new FormData();
    formData.append('pdf', data.pdf);
    formData.append('codigo_aluno', data.codigo_aluno);
    formData.append('trimestre', data.trimestre.toString());
    formData.append('ano_letivo', data.ano_letivo);

    const response = await api.post('/admin/boletins', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 60000, // 60 segundos para upload de arquivos grandes
    });
    return response.data;
  },

  /**
   * Atualizar boletim (admin)
   */
  async atualizarBoletim(id: number, data: AtualizarBoletimData): Promise<BoletimAdmin> {
    const response = await api.put(`/admin/boletins/${id}`, data);
    return response.data;
  },

  /**
   * Deletar boletim (admin)
   */
  async deletarBoletim(id: number): Promise<void> {
    await api.delete(`/admin/boletins/${id}`);
  },

  /**
   * Atualizar apenas o PDF de um boletim (admin)
   */
  async atualizarPDF(id: number, pdf: File): Promise<BoletimAdmin> {
    const formData = new FormData();
    formData.append('pdf', pdf);

    const response = await api.post(`/admin/boletins/${id}/pdf`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  /**
   * Lista todos os alunos (admin)
   */
  async listarAlunos(): Promise<Aluno[]> {
    const response = await api.get('/admin/alunos');
    return response.data;
  },

  /**
   * Upload em lote de boletins com extração automática (admin)
   */
  async uploadLote(pdfs: File[], anoLetivo?: string, trimestre?: number): Promise<UploadLoteResponse> {
    console.log('📤 Iniciando upload em lote:', { 
      totalArquivos: pdfs.length, 
      nomes: pdfs.map(f => f.name),
      anoLetivo,
      trimestre
    });
    
    const formData = new FormData();
    
    // Adicionar cada arquivo PDF com a chave 'pdfs'
    pdfs.forEach((pdf, index) => {
      console.log(`📎 Adicionando arquivo ${index + 1}:`, pdf.name, pdf.type, pdf.size);
      formData.append('pdfs', pdf);
    });
    
    // Adicionar ano letivo se fornecido
    if (anoLetivo && anoLetivo.trim()) {
      formData.append('ano_letivo', anoLetivo.trim());
      console.log('📅 Ano letivo adicionado:', anoLetivo.trim());
    }
    
    // Adicionar trimestre se fornecido
    if (trimestre && trimestre >= 1 && trimestre <= 3) {
      formData.append('trimestre', trimestre.toString());
      console.log('📅 Trimestre adicionado:', trimestre);
    }

    // Verificar se FormData tem os arquivos
    console.log('📋 FormData criado. Verificando conteúdo...');
    for (const pair of formData.entries()) {
      console.log('  -', pair[0], ':', pair[1] instanceof File ? `${pair[1].name} (${pair[1].size} bytes)` : pair[1]);
    }

    // Não definir Content-Type manualmente - deixar o axios definir com o boundary correto
    const response = await api.post('/admin/boletins/upload-lote', formData, {
      timeout: 300000, // 5 minutos para processar múltiplos PDFs
    });
    return response.data;
  },
};

// Tipos para admin
export interface BoletimAdmin {
  id: number;
  codigo_aluno: string;
  trimestre: number;
  ano_letivo: string;
  caminho_pdf: string;
  data_geracao: string;
  data_atualizacao: string;
  aluno_id?: number;
  aluno_nome?: string;
  aluno_turma?: string;
  aluno?: Aluno;
}

export interface Aluno {
  id: number;
  codigo: string;
  nome: string;
  data_nascimento?: string;
  turma?: string;
  ano_letivo_atual?: string;
  ativo: boolean;
  encarregado_id?: number;
}

export interface CriarBoletimData {
  pdf: File;
  codigo_aluno: string;
  trimestre: number;
  ano_letivo: string;
}

export interface AtualizarBoletimData {
  codigo_aluno?: string;
  trimestre?: number;
  ano_letivo?: string;
}

export interface UploadLoteResponse {
  resumo: {
    total_processado: number;
    sucessos: number;
    avisos: number;
    erros: number;
  };
  detalhes: {
    sucessos: Array<{
      arquivo: string;
      status: 'sucesso';
      mensagem: string;
      dados_extraidos?: any;
      boletim_id?: number;
    }>;
    avisos: Array<{
      arquivo: string;
      status: 'aviso';
      mensagem: string;
      dados_extraidos?: any;
    }>;
    erros: Array<{
      arquivo: string;
      status: 'erro';
      mensagem: string;
      dados_extraidos?: any;
    }>;
  };
}

