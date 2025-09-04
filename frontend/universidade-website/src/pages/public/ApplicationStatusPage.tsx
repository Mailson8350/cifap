import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService, Application } from '../../lib/api/applicationService';

const ApplicationStatusPage = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCode(e.target.value);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!code.trim()) {
      setError('Por favor, digite o código de candidatura');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      const data = await applicationService.checkApplicationStatus(code);
      setApplication(data);
      setSearched(true);
    } catch (error) {
      console.error('Erro ao verificar status:', error);
      setError('Candidatura não encontrada. Verifique o código e tente novamente.');
      setApplication(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800';
      case 'em_analise':
        return 'bg-blue-100 text-blue-800';
      case 'aprovada':
        return 'bg-green-100 text-green-800';
      case 'rejeitada':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Pendente';
      case 'em_analise':
        return 'Em Análise';
      case 'aprovada':
        return 'Aprovada';
      case 'rejeitada':
        return 'Rejeitada';
      default:
        return 'Desconhecido';
    }
  };

  const getStatusDescription = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Sua candidatura foi recebida e está aguardando análise.';
      case 'em_analise':
        return 'Sua candidatura está sendo analisada pela nossa equipe. Você receberá uma notificação em breve.';
      case 'aprovada':
        return 'Parabéns! Sua candidatura foi aprovada. Entre em contacto connosco para prosseguir com a matrícula.';
      case 'rejeitada':
        return 'Infelizmente sua candidatura não foi aprovada. Entre em contacto connosco para mais informações.';
      default:
        return '';
    }
  };

  return (
    <div className="min-h-screen">
      {/* Banner da página */}
      <section className="bg-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold mb-4">Status da Candidatura</h1>
          <p className="text-xl max-w-3xl">
            Verifique o status da sua candidatura utilizando o código recebido.
          </p>
        </div>
      </section>

      {/* Formulário de Verificação */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <form onSubmit={handleSubmit} className="mb-6">
              <div className="mb-4">
                <label htmlFor="code" className="block text-gray-700 font-medium mb-2">
                  Código de Candidatura
                </label>
                <input
                  type="text"
                  id="code"
                  value={code}
                  onChange={handleInputChange}
                  className={`w-full p-3 border ${error ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  placeholder="Ex: APP001"
                />
                {error && (
                  <p className="text-red-500 text-sm mt-1">{error}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-300 ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Verificando...' : 'Verificar Status'}
              </button>
            </form>
            
            {searched && application && (
              <div className="border-t pt-6">
                <h2 className="text-2xl font-bold mb-4">Resultado da Consulta</h2>
                
                {/* Status Banner */}
                <div className={`p-4 rounded-lg mb-6 ${getStatusColor(application.status)}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg">{getStatusText(application.status)}</h3>
                      <p className="text-sm mt-1">{getStatusDescription(application.status)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">Código:</p>
                      <p className="font-mono font-bold">{application.applicationCode}</p>
                    </div>
                  </div>
                </div>
                
                {/* Detalhes da Candidatura */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold mb-4">Detalhes da Candidatura</h3>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Nome Completo:</p>
                      <p className="font-semibold">{application.nome_candidato}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Email:</p>
                      <p>{application.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Telefone:</p>
                      <p>{application.telefone || 'Não informado'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Código da Candidatura:</p>
                      <p className="font-mono text-blue-600">{application.codigo_candidatura}</p>
                    </div>
                    <div className="md:col-span-2">
                      <p className="text-sm text-gray-600 mb-1">Curso Candidatado:</p>
                      <p className="font-semibold text-lg">{application.curso_nome || 'Curso não especificado'}</p>
                    </div>
                  </div>
                  
                  {application.observacoes && (
                    <div className="mt-6">
                      <p className="text-sm text-gray-600 mb-2">Observações:</p>
                      <div className="bg-white p-4 rounded border">
                        <p className="text-gray-800">{application.observacoes}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600">
                      <strong>Data de Candidatura:</strong> {new Date(application.data_candidatura).toLocaleDateString('pt-PT')}
                    </p>
                  </div>
                </div>
                
                {/* Próximos Passos */}
                {application.status === 'aprovada' && (
                  <div className="mt-6 bg-green-50 border border-green-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-green-800 mb-3">Próximos Passos</h3>
                    <ul className="space-y-2 text-green-700">
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">✓</span>
                        <span>Entre em contacto connosco para agendar a matrícula</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">✓</span>
                        <span>Prepare os documentos necessários para a matrícula</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-green-600 mt-1">✓</span>
                        <span>Compareça na data agendada para finalizar o processo</span>
                      </li>
                    </ul>
                    <div className="mt-4">
                      <a 
                        href="/contacto" 
                        className="inline-block px-6 py-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700 transition duration-300"
                      >
                        Contactar Escola
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {searched && !application && !error && (
              <div className="border-t pt-6 text-center">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">Candidatura Não Encontrada</h3>
                  <p className="text-yellow-700 mb-4">
                    Nenhuma candidatura foi encontrada com o código informado. Verifique se o código está correto.
                  </p>
                  <div className="space-y-2 text-sm text-yellow-600">
                    <p>• Verifique se digitou o código corretamente</p>
                    <p>• Certifique-se de que a candidatura foi enviada com sucesso</p>
                    <p>• Entre em contacto connosco se precisar de ajuda</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          <div className="text-center space-y-4">
            <button
              onClick={() => navigate('/candidatura')}
              className="px-6 py-3 bg-blue-100 text-blue-800 font-semibold rounded-md hover:bg-blue-200 transition duration-300"
            >
              Nova Candidatura
            </button>
            <div>
              <a 
                href="/contacto" 
                className="text-blue-600 hover:text-blue-800 underline"
              >
                Precisa de ajuda? Entre em contacto connosco
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApplicationStatusPage; 