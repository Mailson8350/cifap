import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../../lib/api/applicationService';
import { eventService } from '../../lib/api/eventService';
import { courseService } from '../../lib/api/courseService';
import { newsService } from '../../lib/api/newsService';
import { BarChart, PieChart, LineChart } from '../../components/Charts';
import { 
  Users, 
  Calendar, 
  BookOpen, 
  Newspaper, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  Eye,
  Plus,
  ArrowRight
} from 'lucide-react';

interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalEvents: number;
  upcomingEvents: number;
  totalCourses: number;
  activeCourses: number;
  totalNews: number;
  monthlyGrowth: number;
  weeklyApplications: number;
}

interface RecentApplication {
  id: number;
  applicationCode: string;
  fullName: string;
  courseName: string;
  status: 'pendente' | 'em_analise' | 'aprovada' | 'rejeitada';
  createdAt: string;
}

interface QuickAction {
  title: string;
  description: string;
  icon: any;
  link: string;
  color: string;
}

const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    totalEvents: 0,
    upcomingEvents: 0,
    totalCourses: 0,
    activeCourses: 0,
    totalNews: 0,
    monthlyGrowth: 0,
    weeklyApplications: 0
  });
  
  const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([]);
  const [applicationsByCourse, setApplicationsByCourse] = useState({ labels: [], values: [] });
  const [applicationsByStatus, setApplicationsByStatus] = useState({ labels: [], values: [] });
  const [applicationsTrend, setApplicationsTrend] = useState({ labels: [], values: [] });
  const [loading, setLoading] = useState(true);

  const quickActions: QuickAction[] = [
    {
      title: 'Nova Candidatura',
      description: 'Registrar nova candidatura',
      icon: Plus,
      link: '/admin/candidaturas/nova',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    {
      title: 'Criar Evento',
      description: 'Adicionar novo evento',
      icon: Calendar,
      link: '/admin/eventos/novo',
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    {
      title: 'Publicar Notícia',
      description: 'Criar nova notícia',
      icon: Newspaper,
      link: '/admin/noticias/nova',
      color: 'bg-green-500 hover:bg-green-600'
    },
    {
      title: 'Adicionar Curso',
      description: 'Criar novo curso',
      icon: BookOpen,
      link: '/admin/cursos/novo',
      color: 'bg-orange-500 hover:bg-orange-600'
    }
  ];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Buscar dados de todas as fontes
      const [applications, events, courses, news] = await Promise.all([
        applicationService.getAllApplications(),
        eventService.getAllEvents(),
        courseService.getAllCourses(),
        newsService.getAllNews()
      ]);

      // Calcular estatísticas
      const pendingApplications = applications.filter(app => app.status === 'pendente' || app.status === 'em_analise').length;
      const approvedApplications = applications.filter(app => app.status === 'aprovada').length;
      const rejectedApplications = applications.filter(app => app.status === 'rejeitada').length;
      const upcomingEvents = events.filter(event => new Date(event.data_inicio) > new Date()).length;
      const activeCourses = courses.filter(course => course.status === 'ativo').length;

      // Calcular crescimento mensal (simulado)
      const monthlyGrowth = 12.5;
      
      // Calcular candidaturas da semana
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const weeklyApplications = applications.filter(app => 
        new Date(app.data_candidatura) >= oneWeekAgo
      ).length;

      // Atualizar estatísticas
      setStats({
        totalApplications: applications.length,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalEvents: events.length,
        upcomingEvents,
        totalCourses: courses.length,
        activeCourses,
        totalNews: news.length,
        monthlyGrowth,
        weeklyApplications
      });

      // Atualizar candidaturas recentes
      const recent = applications
        .sort((a, b) => new Date(b.data_candidatura).getTime() - new Date(a.data_candidatura).getTime())
        .slice(0, 5)
        .map(app => ({
          id: app.id,
          applicationCode: app.codigo_candidatura,
          fullName: app.nome_candidato,
          courseName: app.curso_nome || 'Curso não especificado',
          status: app.status,
          createdAt: app.data_candidatura
        }));

      setRecentApplications(recent);

      // Preparar dados para gráfico de candidaturas por curso
      const courseMap = new Map();
      courses.forEach(course => {
        courseMap.set(course.id, { name: course.nome, count: 0 });
      });
      
      applications.forEach(app => {
        if (courseMap.has(app.curso_id)) {
          const course = courseMap.get(app.curso_id);
          course.count += 1;
          courseMap.set(app.curso_id, course);
        }
      });
      
      const courseLabels = [];
      const courseValues = [];
      courseMap.forEach(course => {
        courseLabels.push(course.name);
        courseValues.push(course.count);
      });
      
      setApplicationsByCourse({
        labels: courseLabels,
        values: courseValues
      });
      
      // Preparar dados para gráfico de candidaturas por status
      const statusCounts = {
        'pendente': 0,
        'em_analise': 0,
        'aprovada': 0,
        'rejeitada': 0
      };
      
      applications.forEach(app => {
        if (statusCounts.hasOwnProperty(app.status)) {
          statusCounts[app.status] += 1;
        }
      });
      
      setApplicationsByStatus({
        labels: ['Pendentes', 'Em Análise', 'Aprovadas', 'Rejeitadas'],
        values: [statusCounts.pendente, statusCounts.em_analise, statusCounts.aprovada, statusCounts.rejeitada]
      });
      
      // Preparar dados para gráfico de tendência de candidaturas (últimos 6 meses)
      const monthLabels = [];
      const monthCounts = [];
      
      // Gerar rótulos para os últimos 6 meses
      for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthName = date.toLocaleDateString('pt-PT', { month: 'short' });
        const yearNum = date.getFullYear();
        monthLabels.push(`${monthName} ${yearNum}`);
        monthCounts.push(0);
      }
      
      // Contar candidaturas por mês
      applications.forEach(app => {
        const appDate = new Date(app.data_candidatura);
        const now = new Date();
        
        // Verificar se a candidatura está nos últimos 6 meses
        if (appDate >= new Date(now.setMonth(now.getMonth() - 6))) {
          for (let i = 0; i < 6; i++) {
            const compareDate = new Date();
            compareDate.setMonth(compareDate.getMonth() - i);
            
            if (appDate.getMonth() === compareDate.getMonth() && 
                appDate.getFullYear() === compareDate.getFullYear()) {
              monthCounts[5 - i] += 1;
              break;
            }
          }
        }
      });
      
      setApplicationsTrend({
        labels: monthLabels,
        values: monthCounts
      });
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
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
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendente':
        return 'Pendente';
      case 'em_analise':
        return 'Em Análise';
      case 'aprovada':
        return 'Aprovado';
      case 'rejeitada':
        return 'Rejeitado';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Visão geral do sistema administrativo</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <span className="text-sm text-gray-500">
            Última atualização: {new Date().toLocaleString('pt-PT')}
          </span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map((action, index) => (
          <Link
            key={index}
            to={action.link}
            className={`${action.color} text-white p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105`}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{action.title}</h3>
                <p className="text-sm opacity-90">{action.description}</p>
              </div>
              <action.icon className="w-8 h-8" />
            </div>
          </Link>
        ))}
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Candidaturas</p>
              <p className="text-3xl font-bold text-blue-600">{stats.totalApplications}</p>
              <div className="flex items-center mt-2">
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">+{stats.monthlyGrowth}% este mês</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Candidaturas Pendentes</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingApplications}</p>
              <p className="text-sm text-gray-500 mt-2">{stats.weeklyApplications} esta semana</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Eventos Próximos</p>
              <p className="text-3xl font-bold text-purple-600">{stats.upcomingEvents}</p>
              <p className="text-sm text-gray-500 mt-2">de {stats.totalEvents} total</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cursos Ativos</p>
              <p className="text-3xl font-bold text-green-600">{stats.activeCourses}</p>
              <p className="text-sm text-gray-500 mt-2">de {stats.totalCourses} total</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Status das Candidaturas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Status das Candidaturas</h3>
            <Link to="/admin/candidaturas" className="text-blue-600 hover:text-blue-800 text-sm">
              Ver todas
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <Clock className="w-5 h-5 text-yellow-600 mr-3" />
                <span className="font-medium">Pendentes</span>
              </div>
              <span className="font-bold text-yellow-600">{stats.pendingApplications}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                <span className="font-medium">Aprovadas</span>
              </div>
              <span className="font-bold text-green-600">{stats.approvedApplications}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center">
                <XCircle className="w-5 h-5 text-red-600 mr-3" />
                <span className="font-medium">Rejeitadas</span>
              </div>
              <span className="font-bold text-red-600">{stats.rejectedApplications}</span>
            </div>
          </div>
        </div>

        {/* Candidaturas Recentes */}
        <div className="md:col-span-2 bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Candidaturas Recentes</h3>
            <Link
              to="/admin/candidaturas"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
            >
              Ver todas
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          {recentApplications.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Nenhuma candidatura recente</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentApplications.map((application) => (
                <div key={application.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold text-sm">
                        {application.fullName ? application.fullName.charAt(0) : '?'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{application.fullName}</p>
                      <p className="text-sm text-gray-500">{application.courseName}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full border ${getStatusBadgeClass(application.status)}`}>
                      {getStatusText(application.status)}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatDate(application.createdAt)}
                    </span>
                    <Link
                      to={`/admin/candidaturas/${application.id}`}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <Eye className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidaturas por Curso</h3>
          <BarChart 
            data={applicationsByCourse}
            title=""
            xAxisLabel="Cursos"
            yAxisLabel="Número de Candidaturas"
            height={300}
          />
        </div>
        
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Status</h3>
          <PieChart 
            data={applicationsByStatus}
            title=""
            height={300}
          />
        </div>
      </div>
      
      <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tendência de Candidaturas</h3>
        <LineChart 
          data={applicationsTrend}
          title=""
          xAxisLabel="Mês"
          yAxisLabel="Número de Candidaturas"
          height={300}
        />
      </div>
    </div>
  );
};

export default DashboardPage;
