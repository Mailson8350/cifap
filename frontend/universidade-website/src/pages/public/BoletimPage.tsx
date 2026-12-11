import React, { useState } from 'react';
import { FileText, Download, Search, AlertCircle, CheckCircle, Loader2, User, Calendar, BookOpen } from 'lucide-react';
import { boletimService, ConsultarBoletimRequest, BoletimResponse } from '../../lib/api/boletimService';

const BoletimPage = () => {
  const currentYear = new Date().getFullYear();
  const [formData, setFormData] = useState<ConsultarBoletimRequest>({
    codigo_aluno: '',
    trimestre: 1,
    ano_letivo: `${currentYear}/${currentYear + 1}`,
  });
  
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<BoletimResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'trimestre' ? parseInt(value) : value
    }));
    // Limpar resultado anterior ao mudar os campos
    setResultado(null);
    setError(null);
  };

  const handleConsultar = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResultado(null);

    try {
      const response = await boletimService.consultar(formData);
      setResultado(response);
      
      if (!response.encontrado) {
        setError(response.error || 'Boletim não encontrado');
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Erro ao consultar boletim. Tente novamente.';
      setError(errorMessage);
      setResultado({
        encontrado: false,
        error: errorMessage
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!resultado?.encontrado || !resultado.boletim) return;

    setDownloading(true);
    try {
      const blob = await boletimService.download(formData);
      
      // Criar URL do blob e fazer download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `boletim_${formData.codigo_aluno}_T${formData.trimestre}_${formData.ano_letivo}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || 'Erro ao baixar PDF. Tente novamente.';
      setError(errorMessage);
    } finally {
      setDownloading(false);
    }
  };

  // Gerar lista de anos letivos no formato "2025/2026"
  const anosLetivos = Array.from({ length: 5 }, (_, i) => {
    const anoInicio = currentYear - i;
    return `${anoInicio}/${anoInicio + 1}`;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 bg-blue-600 rounded-full mb-3 sm:mb-4">
            <FileText className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 px-4">
            Consulta de Boletim
          </h1>
          <p className="text-base sm:text-lg text-gray-600 px-4">
            Digite o Id do aluno, trimestre e ano letivo para consultar e baixar o boletim
          </p>
        </div>

        {/* Formulário */}
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8 mb-6">
          <form onSubmit={handleConsultar} className="space-y-6">
            {/* Id do Aluno */}
            <div>
              <label htmlFor="codigo_aluno" className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-1" />
                Id do Aluno
              </label>
              <input
                type="text"
                id="codigo_aluno"
                name="codigo_aluno"
                value={formData.codigo_aluno}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="Digite o Id do aluno"
              />
            </div>

            {/* Trimestre e Ano Letivo em linha */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Trimestre */}
              <div>
                <label htmlFor="trimestre" className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Trimestre
                </label>
                <select
                  id="trimestre"
                  name="trimestre"
                  value={formData.trimestre}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value={1}>1º Trimestre</option>
                  <option value={2}>2º Trimestre</option>
                  <option value={3}>3º Trimestre</option>
                </select>
              </div>

              {/* Ano Letivo */}
              <div>
                <label htmlFor="ano_letivo" className="block text-sm font-medium text-gray-700 mb-2">
                  <BookOpen className="w-4 h-4 inline mr-1" />
                  Ano Letivo
                </label>
                <select
                  id="ano_letivo"
                  name="ano_letivo"
                  value={formData.ano_letivo}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  {anosLetivos.map(ano => (
                    <option key={ano} value={ano}>{ano}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Botão Consultar */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Consultando...
                </>
              ) : (
                <>
                  <Search className="w-5 h-5" />
                  Consultar
                </>
              )}
            </button>
          </form>
        </div>

        {/* Resultado */}
        {resultado && (
          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
            {resultado.encontrado && resultado.boletim ? (
              <div className="space-y-6">
                {/* Sucesso */}
                <div className="flex items-start gap-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-green-900 mb-1">
                      Boletim Encontrado!
                    </h3>
                    <p className="text-green-700 text-sm">
                      {resultado.mensagem || 'O boletim está disponível para download.'}
                    </p>
                  </div>
                </div>

                {/* Informações do Aluno */}
                {resultado.aluno && (
                  <div className="p-4 sm:p-6 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900 mb-3 text-sm sm:text-base">Informações do Aluno</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Nome:</span>
                        <p className="font-medium text-gray-900">{resultado.aluno.nome}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Id:</span>
                        <p className="font-medium text-gray-900">{resultado.aluno.codigo}</p>
                      </div>
                      {resultado.aluno.turma && (
                        <div>
                          <span className="text-gray-600">Turma:</span>
                          <p className="font-medium text-gray-900">{resultado.aluno.turma}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Botão de Download */}
                <button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="w-full bg-green-600 text-white py-4 px-6 rounded-lg font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 text-lg"
                >
                  {downloading ? (
                    <>
                      <Loader2 className="w-6 h-6 animate-spin" />
                      Baixando...
                    </>
                  ) : (
                    <>
                      <Download className="w-6 h-6" />
                      Baixar PDF do Boletim
                    </>
                  )}
                </button>
              </div>
            ) : (
              /* Não Encontrado */
              <div className="flex items-start gap-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-yellow-900 mb-1">
                    Boletim Não Encontrado
                  </h3>
                  <p className="text-yellow-700 text-sm">
                    {resultado.error || 'PDF ainda não disponível — contacte a escola.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Erro */}
        {error && !resultado && (
          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
            <div className="flex items-start gap-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 mb-1">
                  Erro
                </h3>
                <p className="text-red-700 text-sm">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Informações Adicionais */}
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">Como usar:</h3>
          <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
            <li>Digite o Id do aluno fornecido pela escola</li>
            <li>Selecione o trimestre desejado (1º, 2º ou 3º)</li>
            <li>Escolha o ano letivo correspondente</li>
            <li>Clique em "Consultar" para verificar se o boletim está disponível</li>
            <li>Se encontrado, clique em "Baixar PDF do Boletim" para fazer o download</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BoletimPage;

