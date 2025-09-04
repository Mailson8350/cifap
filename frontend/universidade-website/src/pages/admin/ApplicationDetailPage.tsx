import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { applicationService, Application } from '../../lib/api/applicationService';
import { courseService, Course } from '../../lib/api/courseService';
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle,
  User,
  Mail,
  Phone,
  FileText,
  Calendar,
  BookOpen,
  Eye,
  Download,
  Trash2
} from 'lucide-react';

const ApplicationDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [application, setApplication] = useState<Application | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (id && !isNaN(parseInt(id)) && parseInt(id) > 0) {
      fetchApplicationDetails(parseInt(id));
    } else if (id) {
      console.error('ID inválido:', id);
      // Não mostrar alerta para IDs como "nova", "edit", etc.
      if (!['nova', 'edit', 'new'].includes(id.toLowerCase())) {
        alert('ID de candidatura inválido');
      }
      navigate('/admin/candidaturas');
    }
  }, [id, navigate]);

  const fetchApplicationDetails = async (applicationId: number) => {
    try {
      setLoading(true);
      const applicationData = await applicationService.getApplicationById(applicationId);
      
      if (!applicationData) {
        alert('Candidatura não encontrada');
        navigate('/admin/candidaturas');
        return;
      }

      setApplication(applicationData);

      // Buscar detalhes do curso se houver curso_id
      if (applicationData.curso_id) {
        try {
          const courseData = await courseService.getCourseById(applicationData.curso_id);
          setCourse(courseData);
        } catch (error) {
          console.error('Erro ao buscar curso:', error);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes da candidatura:', error);
      alert('Erro ao carregar detalhes da candidatura');
      navigate('/admin/candidaturas');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: 'aprovada' | 'rejeitada') => {
    if (!application) return;

    try {
      setUpdatingStatus(true);
      await applicationService.updateApplicationStatus(application.id, newStatus);
      
      // Atualizar o estado local
      setApplication({ ...application, status: newStatus });
      
      alert(`Candidatura ${newStatus === 'aprovada' ? 'aprovada' : 'rejeitada'} com sucesso!`);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status da candidatura');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!application) return;

    if (!confirm('Tem certeza que deseja excluir esta candidatura? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      await applicationService.deleteApplication(application.id);
      alert('Candidatura excluída com sucesso!');
      navigate('/admin/candidaturas');
    } catch (error) {
      console.error('Erro ao excluir candidatura:', error);
      alert('Erro ao excluir candidatura');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'em_analise':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'aprovada':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejeitada':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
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
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pendente':
        return <Clock className="w-4 h-4" />;
      case 'em_analise':
        return <AlertCircle className="w-4 h-4" />;
      case 'aprovada':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejeitada':
        return <XCircle className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!application) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">Candidatura não encontrada</p>
        <Link to="/admin/candidaturas" className="text-blue-600 hover:text-blue-800 mt-2 inline-block">
          Voltar para candidaturas
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/candidaturas')}
            className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Detalhes da Candidatura</h1>
            <p className="text-gray-600 mt-1">
              Código: {application.codigo_candidatura}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${getStatusBadgeClass(application.status)}`}>
            {getStatusIcon(application.status)}
            {getStatusText(application.status)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Informações Principais */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dados do Candidato */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5" />
              Dados do Candidato
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                <p className="text-gray-900 font-medium">{application.nome_candidato}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <p className="text-gray-900 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  {application.email}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                <p className="text-gray-900">{application.documento_cpf}</p>
              </div>
              
              {application.telefone && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {application.telefone}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Dados do Curso */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Dados do Curso
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
                <p className="text-gray-900 font-medium">
                  {course ? course.nome : application.curso_nome || 'Curso não especificado'}
                </p>
              </div>
              
              {course && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Área</label>
                    <p className="text-gray-900">{course.area || 'Não especificada'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duração</label>
                    <p className="text-gray-900">{course.duracao || 'Não especificada'}</p>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status do Curso</label>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                      course.status === 'ativo' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {course.status === 'ativo' ? 'Ativo' : 'Inativo'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Observações */}
          {application.observacoes && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Observações
              </h2>
              <p className="text-gray-700 whitespace-pre-wrap">{application.observacoes}</p>
            </div>
          )}

          {/* Documentos */}
          {application.documentos && application.documentos.length > 0 && (
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Download className="w-5 h-5" />
                Documentos Anexados
              </h2>
              
              <div className="space-y-3">
                {application.documentos.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{doc.tipo}</p>
                        <p className="text-sm text-gray-500">ID: {doc.id}</p>
                      </div>
                    </div>
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                      <Eye className="w-4 h-4" />
                      Visualizar
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Informações da Candidatura */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Informações da Candidatura
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data da Candidatura</label>
                <p className="text-gray-900">{formatDate(application.data_candidatura)}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Código da Candidatura</label>
                <p className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                  {application.codigo_candidatura}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ID da Candidatura</label>
                <p className="text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded">
                  {application.id}
                </p>
              </div>
            </div>
          </div>

          {/* Ações */}
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações</h3>
            
            <div className="space-y-3">
              {application.status === 'pendente' && (
                <>
                  <button
                    onClick={() => handleStatusChange('aprovada')}
                    disabled={updatingStatus}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center gap-2"
                  >
                    {updatingStatus ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <CheckCircle className="w-4 h-4" />
                    )}
                    Aprovar Candidatura
                  </button>
                  
                  <button
                    onClick={() => handleStatusChange('rejeitada')}
                    disabled={updatingStatus}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-300 flex items-center justify-center gap-2"
                  >
                    {updatingStatus ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                    Rejeitar Candidatura
                  </button>
                </>
              )}
              
              <button
                onClick={handleDelete}
                className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-300 flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Excluir Candidatura
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetailPage; 