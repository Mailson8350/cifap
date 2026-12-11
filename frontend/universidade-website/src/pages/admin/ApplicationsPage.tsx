import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationService, Application, ApplicationStats } from '../../lib/api/applicationService';
import { courseService, Course } from '../../lib/api/courseService';
import ApplicationsAnalytics from '../../components/admin/ApplicationsAnalytics';
import DocumentViewer from '../../components/admin/DocumentViewer';
import PDFGenerator from '../../components/admin/PDFGenerator';
import GenerateNewsFromApproved from '../../components/admin/GenerateNewsFromApproved';
import { 
  Search, 
  Filter, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Users, 
  FileText,
  BarChart3,
  CalendarDays,
  TrendingUp,
  AlertCircle,
  Plus,
  Download,
  Printer,
  FileImage,
  ChevronDown,
  Calendar,
  BookOpen,
  Layers,
  Newspaper
} from 'lucide-react';

const ApplicationsPage = () => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState<Application[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [courseFilter, setCourseFilter] = useState<string>('ALL');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [showFilters, setShowFilters] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<number | null>(null);
  const [selectedApplications, setSelectedApplications] = useState<number[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showDocumentViewer, setShowDocumentViewer] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<{
    url: string;
    type: string;
    name: string;
  } | null>(null);
  const [showPDFGenerator, setShowPDFGenerator] = useState(false);
  const [showNewsGenerator, setShowNewsGenerator] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      console.log('🔄 Carregando candidaturas...');
      
      const [applicationsData, statsData, coursesData] = await Promise.all([
        applicationService.getAllApplications(),
        applicationService.getApplicationStats(),
        courseService.getAllCourses()
      ]);
      
      console.log('📋 Candidaturas carregadas:', applicationsData);
      console.log('📊 Estatísticas carregadas:', statsData);
      console.log('📚 Cursos carregados:', coursesData);
      
      setApplications(applicationsData);
      setStats(statsData);
      setCourses(coursesData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredApplications = () => {
    let filtered = applications;

    // Aplicar filtro de status
    if (statusFilter !== 'ALL') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    // Aplicar filtro de curso
    if (courseFilter !== 'ALL') {
      filtered = filtered.filter(app => app.curso_id === parseInt(courseFilter));
    }

    // Aplicar filtro de nível
    if (levelFilter !== 'ALL') {
      if (levelFilter === 'GERAL') {
        filtered = filtered.filter(app => {
          const appCourse = courses.find(c => c.id === app.curso_id);
          return appCourse?.area === 'Ensino Básico Geral (3.º Ciclo)';
        });
      } else if (levelFilter === 'TECNICO') {
        filtered = filtered.filter(app => {
          const appCourse = courses.find(c => c.id === app.curso_id);
          return appCourse && appCourse.area !== 'Ensino Básico Geral (3.º Ciclo)';
        });
      }
    }

    // Aplicar filtro de data
    if (dateFilter !== 'ALL') {
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
      const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
      
      filtered = filtered.filter(app => {
        const appDate = new Date(app.data_candidatura);
        switch (dateFilter) {
          case 'LAST_7_DAYS':
            return appDate >= sevenDaysAgo;
          case 'LAST_30_DAYS':
            return appDate >= thirtyDaysAgo;
          case 'THIS_MONTH':
            return appDate.getMonth() === now.getMonth() && appDate.getFullYear() === now.getFullYear();
          case 'THIS_YEAR':
            return appDate.getFullYear() === now.getFullYear();
          default:
            return true;
        }
      });
    }

    // Aplicar busca
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        app =>
          app.nome_candidato.toLowerCase().includes(query) ||
          app.email.toLowerCase().includes(query) ||
          app.documento_cpf.toLowerCase().includes(query) ||
          (app.curso_nome && app.curso_nome.toLowerCase().includes(query))
      );
    }

    return filtered;
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
  };

  const handleCourseFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCourseFilter(e.target.value);
  };

  const handleLevelFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLevelFilter(e.target.value);
  };

  const handleDateFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setDateFilter(e.target.value);
  };

  const handleViewDetails = (id: number) => {
    navigate(`/admin/candidaturas/${id}`);
  };

  const handleStatusChange = async (id: number, newStatus: 'aprovada' | 'rejeitada') => {
    try {
      setUpdatingStatus(id);
      await applicationService.updateApplicationStatus(id, newStatus);
      
      // Atualizar a lista local
      setApplications(applications.map(app =>
        app.id === id ? { ...app, status: newStatus } : app
      ));
      
      // Atualizar estatísticas
      fetchData();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status da candidatura');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCourseFilter('ALL');
    setLevelFilter('ALL');
    setDateFilter('ALL');
    setSelectedApplications([]);
    setShowBulkActions(false);
    setShowPDFGenerator(false);
  };

  const handleSelectAll = () => {
    const filtered = getFilteredApplications();
    if (selectedApplications.length === filtered.length) {
      setSelectedApplications([]);
      setShowBulkActions(false);
    } else {
      setSelectedApplications(filtered.map(app => app.id));
      setShowBulkActions(true);
    }
  };

  const handleSelectApplication = (id: number) => {
    setSelectedApplications(prev => {
      const newSelection = prev.includes(id) 
        ? prev.filter(appId => appId !== id)
        : [...prev, id];
      
      setShowBulkActions(newSelection.length > 0);
      return newSelection;
    });
  };

  const handleBulkStatusChange = async (newStatus: 'aprovada' | 'rejeitada') => {
    if (!confirm(`Tem certeza que deseja ${newStatus === 'aprovada' ? 'aprovar' : 'rejeitar'} ${selectedApplications.length} candidatura(s)?`)) {
      return;
    }

    try {
      setUpdatingStatus(-1); // Indicador de operação em lote
      
      await Promise.all(
        selectedApplications.map(id => 
          applicationService.updateApplicationStatus(id, newStatus)
        )
      );
      
      // Atualizar a lista local
      setApplications(applications.map(app =>
        selectedApplications.includes(app.id) ? { ...app, status: newStatus } : app
      ));
      
      setSelectedApplications([]);
      setShowBulkActions(false);
      
      // Atualizar estatísticas
      fetchData();
      
      alert(`${selectedApplications.length} candidatura(s) ${newStatus === 'aprovada' ? 'aprovada(s)' : 'rejeitada(s)'} com sucesso!`);
    } catch (error) {
      console.error('Erro ao atualizar candidaturas em lote:', error);
      alert('Erro ao atualizar candidaturas em lote');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const generatePDF = async (type: 'list' | 'course' | 'level') => {
    setShowPDFGenerator(true);
  };

  const exportToExcel = async () => {
    try {
      const filtered = getFilteredApplications();
      
      // Aqui você implementaria a lógica de exportação para Excel
      console.log('Exportando para Excel:', filtered);
      alert('Exportação para Excel será implementada em breve!');
      
      // Exemplo de implementação:
      // const workbook = XLSX.utils.book_new();
      // const worksheet = XLSX.utils.json_to_sheet(filtered);
      // XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidaturas');
      // XLSX.writeFile(workbook, `candidaturas_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (error) {
      console.error('Erro ao exportar para Excel:', error);
      alert('Erro ao exportar para Excel');
    }
  };

  const handleViewDocument = (documentUrl: string, documentType: string, fileName: string) => {
    setSelectedDocument({
      url: documentUrl,
      type: documentType,
      name: fileName
    });
    setShowDocumentViewer(true);
  };

  const handleCloseDocumentViewer = () => {
    setShowDocumentViewer(false);
    setSelectedDocument(null);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'aprovada':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejeitada':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'em_analise':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'pendente':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'aprovada':
        return 'Aprovada';
      case 'rejeitada':
        return 'Rejeitada';
      case 'em_analise':
        return 'Em Análise';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'aprovada':
        return <CheckCircle className="w-3 h-3" />;
      case 'rejeitada':
        return <XCircle className="w-3 h-3" />;
      case 'em_analise':
        return <AlertCircle className="w-3 h-3" />;
      case 'pendente':
        return <Clock className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  // Obter candidaturas aprovadas selecionadas
  const getSelectedApprovedApplications = (): Application[] => {
    const filtered = getFilteredApplications();
    const approved = filtered.filter(app => app.status === 'aprovada');
    
    if (selectedApplications.length > 0) {
      // Retornar apenas os selecionados que são aprovados
      return approved.filter(app => selectedApplications.includes(app.id));
    }
    
    // Se nenhum selecionado, retornar todos os aprovados filtrados
    return approved;
  };

  const handleGenerateNews = () => {
    const approved = getSelectedApprovedApplications();
    
    if (approved.length === 0) {
      alert('Selecione pelo menos uma candidatura aprovada para gerar a notícia.');
      return;
    }
    
    // Se há seleção, usar apenas selecionados; senão, usar todos os aprovados filtrados
    setShowNewsGenerator(true);
  };

  const handleNewsGenerated = (newsId: number) => {
    setShowNewsGenerator(false);
    setSelectedApplications([]);
    setShowBulkActions(false);
    alert(`Notícia criada com sucesso! ID: ${newsId}`);
    // Opcional: redirecionar para edição da notícia
    // navigate(`/admin/noticias/edit/${newsId}`);
  };

  const filteredApplications = getFilteredApplications();
  const approvedCount = filteredApplications.filter(app => app.status === 'aprovada').length;
  const selectedApprovedCount = getSelectedApprovedApplications().length;

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Candidaturas</h1>
          <p className="text-gray-600 mt-1">
            Gerencie todas as candidaturas dos alunos
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => setShowAnalytics(!showAnalytics)}
            className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            {showAnalytics ? 'Ocultar Analytics' : 'Ver Analytics'}
          </button>
          
          <div className="flex gap-2">
            {approvedCount > 0 && (
              <button
                onClick={handleGenerateNews}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                title="Gerar Notícia com Lista de Aprovados"
              >
                <Newspaper className="w-4 h-4" />
                Gerar Notícia
                {selectedApprovedCount > 0 && (
                  <span className="bg-indigo-700 px-2 py-0.5 rounded text-xs">
                    ({selectedApprovedCount})
                  </span>
                )}
              </button>
            )}
            
            <button
              onClick={() => generatePDF('list')}
              className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              title="Gerar Lista PDF"
            >
              <Printer className="w-4 h-4" />
              Lista PDF
            </button>
            
            <button
              onClick={exportToExcel}
              className="bg-orange-600 text-white px-3 py-2 rounded-lg hover:bg-orange-700 transition-colors flex items-center gap-2"
              title="Exportar Excel"
            >
              <Download className="w-4 h-4" />
              Excel
            </button>
          </div>
          
          <button
            onClick={() => navigate('/admin/candidaturas/nova')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nova Candidatura
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pendentes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendentes}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Em Análise</p>
                <p className="text-2xl font-bold text-gray-900">{stats.em_analise}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Aprovadas</p>
                <p className="text-2xl font-bold text-gray-900">{stats.aprovadas}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rejeitadas</p>
                <p className="text-2xl font-bold text-gray-900">{stats.rejeitadas}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Analytics */}
      {showAnalytics && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <ApplicationsAnalytics 
            applications={applications}
            courses={courses}
            stats={stats}
          />
        </div>
      )}

      {/* PDF Generator */}
      {showPDFGenerator && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Gerar Relatório PDF</h3>
            <button
              onClick={() => setShowPDFGenerator(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
          <PDFGenerator
            applications={getFilteredApplications()}
            courses={courses}
            type="list"
            filters={{
              status: statusFilter !== 'ALL' ? statusFilter : undefined,
              course: courseFilter !== 'ALL' ? courseFilter : undefined,
              level: levelFilter !== 'ALL' ? levelFilter : undefined,
              date: dateFilter !== 'ALL' ? dateFilter : undefined,
            }}
          />
        </div>
      )}

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-center">
          <div className="relative flex-grow">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Pesquisar por nome, email, CPF ou curso..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-300 flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filtros
            </button>
            
            {(searchQuery || statusFilter !== 'ALL' || courseFilter !== 'ALL' || levelFilter !== 'ALL' || dateFilter !== 'ALL') && (
              <button
                onClick={clearFilters}
                className="px-4 py-3 text-gray-600 hover:text-gray-800 transition duration-300"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        {/* Filtros Expandidos */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Todos os Status</option>
                  <option value="pendente">Pendentes</option>
                  <option value="em_analise">Em Análise</option>
                  <option value="aprovada">Aprovadas</option>
                  <option value="rejeitada">Rejeitadas</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Curso
                </label>
                <select
                  value={courseFilter}
                  onChange={handleCourseFilterChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Todos os Cursos</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nível
                </label>
                <select
                  value={levelFilter}
                  onChange={handleLevelFilterChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Todos os Níveis</option>
                  <option value="GERAL">7º a 9º Ano</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Período
                </label>
                <select
                  value={dateFilter}
                  onChange={handleDateFilterChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ALL">Todos os Períodos</option>
                  <option value="LAST_7_DAYS">Últimos 7 Dias</option>
                  <option value="LAST_30_DAYS">Últimos 30 Dias</option>
                  <option value="THIS_MONTH">Este Mês</option>
                  <option value="THIS_YEAR">Este Ano</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Ações em Lote */}
        {showBulkActions && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-blue-800">
                  {selectedApplications.length} candidatura(s) selecionada(s)
                </span>
                {selectedApprovedCount > 0 && (
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                    {selectedApprovedCount} aprovada(s)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {selectedApprovedCount > 0 && (
                  <button
                    onClick={handleGenerateNews}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                    title="Gerar notícia com candidatos aprovados selecionados"
                  >
                    <Newspaper className="w-4 h-4" />
                    Gerar Notícia ({selectedApprovedCount})
                  </button>
                )}
                <button
                  onClick={() => handleBulkStatusChange('aprovada')}
                  disabled={updatingStatus === -1}
                  className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {updatingStatus === -1 ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  Aprovar Selecionadas
                </button>
                <button
                  onClick={() => handleBulkStatusChange('rejeitada')}
                  disabled={updatingStatus === -1}
                  className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {updatingStatus === -1 ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  Rejeitar Selecionadas
                </button>
                <button
                  onClick={() => {
                    setSelectedApplications([]);
                    setShowBulkActions(false);
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dica para Gerar Notícia */}
        {approvedCount > 0 && !showBulkActions && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4 mt-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Newspaper className="w-5 h-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-medium text-indigo-900">
                    {approvedCount} candidatura(s) aprovada(s) disponível(is)
                  </p>
                  <p className="text-xs text-indigo-700 mt-1">
                    Selecione as candidaturas aprovadas e clique em "Gerar Notícia" para criar uma notícia com a lista
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  // Filtrar apenas aprovados e selecionar todos
                  const approved = filteredApplications.filter(app => app.status === 'aprovada');
                  setSelectedApplications(approved.map(app => app.id));
                  setShowBulkActions(true);
                }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 text-sm"
              >
                <Newspaper className="w-4 h-4" />
                Selecionar Todos Aprovados
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Lista de Candidaturas */}
      <div className="bg-white rounded-lg shadow-md">
        {filteredApplications.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhuma candidatura encontrada</p>
            {searchQuery || statusFilter !== 'ALL' || courseFilter !== 'ALL' || levelFilter !== 'ALL' || dateFilter !== 'ALL' ? (
              <button
                onClick={clearFilters}
                className="mt-2 text-blue-600 hover:text-blue-800"
              >
                Limpar filtros
              </button>
            ) : (
              <p className="text-gray-400 mt-2">Não há candidaturas cadastradas ainda</p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedApplications.length === filteredApplications.length && filteredApplications.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Candidato
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Curso
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data Candidatura
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredApplications.map((application) => (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedApplications.includes(application.id)}
                        onChange={() => handleSelectApplication(application.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold">
                            {application.nome_candidato.charAt(0).toUpperCase()}
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {application.nome_candidato}
                          </div>
                          <div className="text-sm text-gray-500">
                            {application.email}
                          </div>
                          {application.telefone && (
                            <div className="text-xs text-gray-400">
                              {application.telefone}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {application.curso_nome || 'Curso não especificado'}
                      </div>
                      <div className="text-xs text-gray-500">
                        CPF: {application.documento_cpf}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(application.data_candidatura)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadgeClass(application.status)}`}>
                        {getStatusIcon(application.status)}
                        {getStatusText(application.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        {application.documento_cpf && (
                          <button
                            onClick={() => handleViewDocument(
                              `/uploads/${application.documento_cpf}`,
                              'image/*',
                              `Documento_${application.nome_candidato}`
                            )}
                            className="text-purple-600 hover:text-purple-900 flex items-center gap-1"
                            title="Ver Documento"
                          >
                            <FileImage className="w-4 h-4" />
                            Documento
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleViewDetails(application.id)}
                          className="text-blue-600 hover:text-blue-900 flex items-center gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          Detalhes
                        </button>
                        
                        {application.status === 'pendente' && (
                          <>
                            <button
                              onClick={() => handleStatusChange(application.id, 'aprovada')}
                              disabled={updatingStatus === application.id}
                              className="text-green-600 hover:text-green-900 flex items-center gap-1 disabled:opacity-50"
                            >
                              {updatingStatus === application.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                              Aprovar
                            </button>
                            <button
                              onClick={() => handleStatusChange(application.id, 'rejeitada')}
                              disabled={updatingStatus === application.id}
                              className="text-red-600 hover:text-red-900 flex items-center gap-1 disabled:opacity-50"
                            >
                              {updatingStatus === application.id ? (
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                              ) : (
                                <XCircle className="w-4 h-4" />
                              )}
                              Rejeitar
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Resumo dos Filtros */}
      {(searchQuery || statusFilter !== 'ALL' || courseFilter !== 'ALL' || levelFilter !== 'ALL' || dateFilter !== 'ALL') && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-800">
                Mostrando {filteredApplications.length} de {applications.length} candidaturas
              </span>
            </div>
            <button
              onClick={clearFilters}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Limpar filtros
            </button>
          </div>
        </div>
      )}

      {/* Document Viewer Modal */}
      {showDocumentViewer && selectedDocument && (
        <DocumentViewer
          documentUrl={selectedDocument.url}
          documentType={selectedDocument.type}
          fileName={selectedDocument.name}
          onClose={handleCloseDocumentViewer}
        />
      )}

      {/* Generate News Modal */}
      <GenerateNewsFromApproved
        applications={getSelectedApprovedApplications()}
        isOpen={showNewsGenerator}
        onClose={() => setShowNewsGenerator(false)}
        onSuccess={handleNewsGenerated}
      />
    </div>
  );
};

export default ApplicationsPage;
