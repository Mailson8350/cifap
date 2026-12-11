import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, Edit, Trash2, Upload, Download, X, Loader2, AlertCircle, CheckCircle, User, UploadCloud, FileCheck } from 'lucide-react';
import { boletimService, BoletimAdmin, Aluno, CriarBoletimData, UploadLoteResponse } from '../../lib/api/boletimService';

const BoletinsPage = () => {
  const [boletins, setBoletins] = useState<BoletimAdmin[]>([]);
  const [alunos, setAlunos] = useState<Aluno[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTrimestre, setFilterTrimestre] = useState('');
  const [filterAno, setFilterAno] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState({
    codigo_aluno: '',
    trimestre: 1,
    ano_letivo: `${currentYear}/${currentYear + 1}`,
  });
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  
  // Estado para upload em lote
  const [showUploadLote, setShowUploadLote] = useState(false);
  const [pdfFilesLote, setPdfFilesLote] = useState<File[]>([]);
  const [anoLetivoLote, setAnoLetivoLote] = useState(`${currentYear}/${currentYear + 1}`);
  const [trimestreLote, setTrimestreLote] = useState(1);
  const [uploadingLote, setUploadingLote] = useState(false);
  const [resultadoLote, setResultadoLote] = useState<UploadLoteResponse | null>(null);

  useEffect(() => {
    fetchBoletins();
    fetchAlunos();
  }, []);

  useEffect(() => {
    fetchBoletins();
  }, [filterTrimestre, filterAno]);

  const fetchBoletins = async () => {
    try {
      setLoading(true);
      const filtros: any = {};
      if (filterTrimestre) filtros.trimestre = parseInt(filterTrimestre);
      if (filterAno) filtros.ano_letivo = filterAno;
      
      const data = await boletimService.listarBoletins(filtros);
      setBoletins(data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao carregar boletins');
    } finally {
      setLoading(false);
    }
  };

  const fetchAlunos = async () => {
    try {
      const data = await boletimService.listarAlunos();
      setAlunos(data);
    } catch (err) {
      console.error('Erro ao carregar alunos:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfFile) {
      setError('Selecione um arquivo PDF');
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(null);

    try {
      const data: CriarBoletimData = {
        pdf: pdfFile,
        codigo_aluno: formData.codigo_aluno,
        trimestre: formData.trimestre,
        ano_letivo: formData.ano_letivo,
      };

      if (editingId) {
        // Atualizar apenas o PDF se estiver editando
        await boletimService.atualizarPDF(editingId, pdfFile);
        setSuccess('PDF atualizado com sucesso!');
      } else {
        await boletimService.criarBoletim(data);
        setSuccess('Boletim criado com sucesso!');
      }

      setShowForm(false);
      setPdfFile(null);
      setFormData({
        codigo_aluno: '',
        trimestre: 1,
        ano_letivo: `${currentYear}/${currentYear + 1}`,
      });
      fetchBoletins();
      
      // Limpar mensagens após 3 segundos
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || 'Erro ao salvar boletim';
      setError(errorMessage);
      
      // Se o erro for "Aluno não encontrado", dar dica útil
      if (errorMessage.includes('Aluno não encontrado')) {
        setError(`${errorMessage}. Verifique se o Id do aluno está correto ou crie o aluno primeiro.`);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir este boletim?')) {
      return;
    }

    try {
      await boletimService.deletarBoletim(id);
      setSuccess('Boletim excluído com sucesso!');
      fetchBoletins();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao excluir boletim');
    }
  };

  const handleEdit = (boletim: BoletimAdmin) => {
    setEditingId(boletim.id);
    setFormData({
      codigo_aluno: boletim.codigo_aluno,
      trimestre: boletim.trimestre,
      ano_letivo: boletim.ano_letivo,
    });
    setPdfFile(null);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditingId(null);
    setFormData({
      codigo_aluno: '',
      trimestre: 1,
      ano_letivo: new Date().getFullYear().toString(),
    });
    setPdfFile(null);
    setShowForm(true);
  };

  const handleUploadLote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pdfFilesLote.length === 0) {
      setError('Selecione pelo menos um arquivo PDF');
      return;
    }

    setUploadingLote(true);
    setError(null);
    setSuccess(null);
    setResultadoLote(null);

    try {
      const resultado = await boletimService.uploadLote(pdfFilesLote, anoLetivoLote, trimestreLote);
      setResultadoLote(resultado);
      
      if (resultado.resumo.sucessos > 0) {
        setSuccess(`Upload concluído! ${resultado.resumo.sucessos} boletim(ns) processado(s) com sucesso.`);
      }
      
      if (resultado.resumo.erros > 0) {
        setError(`${resultado.resumo.erros} arquivo(s) com erro. Verifique os detalhes.`);
      }
      
      // Recarregar lista de boletins
      fetchBoletins();
      
      // Limpar arquivos após sucesso
      if (resultado.resumo.erros === 0) {
        setPdfFilesLote([]);
        setTrimestreLote(1);
        setTimeout(() => {
          setShowUploadLote(false);
          setResultadoLote(null);
        }, 5000);
      }
    } catch (err: any) {
      console.error('Erro no upload em lote:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Erro ao fazer upload em lote';
      setError(`Erro: ${errorMessage}. Verifique se os arquivos são PDFs válidos e tente novamente.`);
      
      // Se houver detalhes do erro, mostrar também
      if (err.response?.data?.detalhes) {
        console.error('Detalhes do erro:', err.response.data.detalhes);
      }
    } finally {
      setUploadingLote(false);
    }
  };

  const filteredBoletins = boletins.filter(boletim => {
    const matchSearch = searchQuery === '' || 
      boletim.codigo_aluno.toLowerCase().includes(searchQuery.toLowerCase()) ||
      boletim.aluno_nome?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  // Gerar lista de anos letivos no formato "2025/2026"
  const anos = Array.from({ length: 5 }, (_, i) => {
    const anoInicio = currentYear - i;
    return `${anoInicio}/${anoInicio + 1}`;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-8 h-8" />
            Gestão de Boletins
          </h1>
          <p className="text-gray-600 mt-1">Gerencie os boletins escolares dos alunos</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUploadLote(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
          >
            <UploadCloud className="w-5 h-5" />
            Upload em Lote
          </button>
          <button
            onClick={handleNew}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Novo Boletim
          </button>
        </div>
      </div>

      {/* Mensagens */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Id ou nome do aluno..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Trimestre</label>
            <select
              value={filterTrimestre}
              onChange={(e) => setFilterTrimestre(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos</option>
              <option value="1">1º Trimestre</option>
              <option value="2">2º Trimestre</option>
              <option value="3">3º Trimestre</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ano Letivo</label>
            <select
              value={filterAno}
              onChange={(e) => setFilterAno(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Todos</option>
              {anos.map(ano => (
                <option key={ano} value={ano}>{ano}</option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setFilterTrimestre('');
                setFilterAno('');
                setSearchQuery('');
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Formulário Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingId ? 'Atualizar PDF do Boletim' : 'Novo Boletim'}
                </h2>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setError(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <User className="w-4 h-4 inline mr-1" />
                    Id do Aluno *
                  </label>
                  <input
                    type="text"
                    value={formData.codigo_aluno}
                    onChange={(e) => setFormData({ ...formData, codigo_aluno: e.target.value.toUpperCase() })}
                    placeholder="Digite o Id do aluno (ex: AL001)"
                    required
                    disabled={!!editingId}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  />
                  {editingId && (
                    <p className="mt-1 text-sm text-gray-500">
                      O Id do aluno não pode ser alterado ao atualizar o PDF
                    </p>
                  )}
                  {!editingId && alunos.length > 0 && (
                    <p className="mt-1 text-sm text-gray-500">
                      Alunos disponíveis: {alunos.map(a => a.codigo).join(', ')}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Trimestre *
                    </label>
                    <select
                      value={formData.trimestre}
                      onChange={(e) => setFormData({ ...formData, trimestre: parseInt(e.target.value) })}
                      required
                      disabled={!!editingId}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                    >
                      <option value={1}>1º Trimestre</option>
                      <option value={2}>2º Trimestre</option>
                      <option value={3}>3º Trimestre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Ano Letivo *
                    </label>
                    <select
                      value={formData.ano_letivo}
                      onChange={(e) => setFormData({ ...formData, ano_letivo: e.target.value })}
                      required
                      disabled={!!editingId}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                    >
                      {anos.map(ano => (
                        <option key={ano} value={ano}>{ano}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Arquivo PDF *
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                      required={!editingId}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <label
                      htmlFor="pdf-upload"
                      className="cursor-pointer flex flex-col items-center gap-2"
                    >
                      <Upload className="w-8 h-8 text-gray-400" />
                      <span className="text-sm text-gray-600">
                        {pdfFile ? pdfFile.name : 'Clique para selecionar o PDF'}
                      </span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <FileText className="w-5 h-5" />
                        {editingId ? 'Atualizar PDF' : 'Criar Boletim'}
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setError(null);
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Boletins */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
          <p className="text-gray-600 mt-2">Carregando boletins...</p>
        </div>
      ) : filteredBoletins.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Nenhum boletim encontrado</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aluno
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trimestre
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ano Letivo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredBoletins.map((boletim) => (
                  <tr key={boletim.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {boletim.codigo_aluno}
                        </div>
                        <div className="text-sm text-gray-500">
                          {boletim.aluno_nome || 'N/A'}
                          {boletim.aluno_turma && ` - ${boletim.aluno_turma}`}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                        {boletim.trimestre}º Trimestre
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {boletim.ano_letivo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(boletim.data_geracao).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(boletim)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Atualizar PDF"
                        >
                          <Upload className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(boletim.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Excluir"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Upload em Lote */}
      {showUploadLote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <UploadCloud className="w-6 h-6" />
                  Upload em Lote de Boletins
                </h2>
                <button
                  onClick={() => {
                    setShowUploadLote(false);
                    setPdfFilesLote([]);
                    setResultadoLote(null);
                    setError(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {!resultadoLote ? (
                <form onSubmit={handleUploadLote} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ano Letivo (Opcional)
                      </label>
                      <select
                        value={anoLetivoLote}
                        onChange={(e) => setAnoLetivoLote(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        {anos.map(ano => (
                          <option key={ano} value={ano}>{ano}</option>
                        ))}
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        O sistema tentará extrair o ano letivo de cada PDF. Se não conseguir, usará este valor.
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Trimestre (Opcional)
                      </label>
                      <select
                        value={trimestreLote}
                        onChange={(e) => setTrimestreLote(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      >
                        <option value={1}>1º Trimestre</option>
                        <option value={2}>2º Trimestre</option>
                        <option value={3}>3º Trimestre</option>
                      </select>
                      <p className="mt-1 text-sm text-gray-500">
                        O sistema tentará extrair o trimestre de cada PDF. Se não conseguir, usará este valor.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Selecionar PDFs (Múltiplos arquivos)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        accept=".pdf"
                        multiple
                        onChange={(e) => setPdfFilesLote(Array.from(e.target.files || []))}
                        className="hidden"
                        id="pdf-upload-lote"
                      />
                      <label
                        htmlFor="pdf-upload-lote"
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        <UploadCloud className="w-12 h-12 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Clique para selecionar múltiplos PDFs
                        </span>
                        <span className="text-xs text-gray-500">
                          Ou arraste e solte os arquivos aqui
                        </span>
                      </label>
                    </div>
                    {pdfFilesLote.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-sm font-medium text-gray-700">
                          {pdfFilesLote.length} arquivo(s) selecionado(s):
                        </p>
                        <div className="max-h-40 overflow-y-auto space-y-1">
                          {pdfFilesLote.map((file, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">
                              <FileCheck className="w-4 h-4 text-green-600" />
                              <span className="flex-1">{file.name}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const novos = [...pdfFilesLote];
                                  novos.splice(index, 1);
                                  setPdfFilesLote(novos);
                                }}
                                className="text-red-600 hover:text-red-800"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-800">
                      <strong>ℹ️ Como funciona:</strong> O sistema extrairá automaticamente o Id do Aluno de cada PDF. 
                      Você pode informar o Ano Letivo e Trimestre (opcionais) que serão usados se não forem extraídos do PDF.
                    </p>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="submit"
                      disabled={uploadingLote || pdfFilesLote.length === 0}
                      className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {uploadingLote ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Processando...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-5 h-5" />
                          Processar Upload em Lote
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowUploadLote(false);
                        setPdfFilesLote([]);
                        setError(null);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancelar
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-bold text-lg mb-2">Resumo do Processamento</h3>
                    <div className="grid grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">{resultadoLote.resumo.total_processado}</div>
                        <div className="text-sm text-gray-600">Total</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">{resultadoLote.resumo.sucessos}</div>
                        <div className="text-sm text-gray-600">Sucessos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-yellow-600">{resultadoLote.resumo.avisos}</div>
                        <div className="text-sm text-gray-600">Avisos</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">{resultadoLote.resumo.erros}</div>
                        <div className="text-sm text-gray-600">Erros</div>
                      </div>
                    </div>
                  </div>

                  {resultadoLote.detalhes.sucessos.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2">✅ Sucessos</h4>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {resultadoLote.detalhes.sucessos.map((item, idx) => (
                          <div key={idx} className="text-sm bg-green-50 p-2 rounded">
                            {item.arquivo} - {item.mensagem}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resultadoLote.detalhes.avisos.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-yellow-700 mb-2">⚠️ Avisos</h4>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {resultadoLote.detalhes.avisos.map((item, idx) => (
                          <div key={idx} className="text-sm bg-yellow-50 p-2 rounded">
                            {item.arquivo} - {item.mensagem}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {resultadoLote.detalhes.erros.length > 0 && (
                    <div>
                      <h4 className="font-semibold text-red-700 mb-2">❌ Erros</h4>
                      <div className="space-y-1 max-h-32 overflow-y-auto">
                        {resultadoLote.detalhes.erros.map((item, idx) => (
                          <div key={idx} className="text-sm bg-red-50 p-2 rounded">
                            {item.arquivo} - {item.mensagem}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => {
                        setShowUploadLote(false);
                        setPdfFilesLote([]);
                        setResultadoLote(null);
                      }}
                      className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Fechar
                    </button>
                    <button
                      onClick={() => {
                        setPdfFilesLote([]);
                        setResultadoLote(null);
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Novo Upload
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoletinsPage;

