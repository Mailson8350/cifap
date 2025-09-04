import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Calendar, BookOpen } from 'lucide-react';
import { Application, ApplicationStats } from '../../lib/api/applicationService';
import { Course } from '../../lib/api/courseService';

interface ApplicationsAnalyticsProps {
  applications: Application[];
  courses: Course[];
  stats: ApplicationStats | null;
}

const ApplicationsAnalytics = ({ applications, courses, stats }: ApplicationsAnalyticsProps) => {
  const [selectedPeriod, setSelectedPeriod] = useState('30_DAYS');

  // Dados para gráficos
  const getApplicationsByMonth = () => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const data = new Array(12).fill(0);
    
    applications.forEach(app => {
      const date = new Date(app.data_candidatura);
      const month = date.getMonth();
      data[month]++;
    });
    
    return { labels: months, data };
  };

  const getApplicationsByCourse = () => {
    const courseStats: { [key: string]: number } = {};
    
    applications.forEach(app => {
      const courseName = app.curso_nome || 'Curso não especificado';
      courseStats[courseName] = (courseStats[courseName] || 0) + 1;
    });
    
    return Object.entries(courseStats).map(([name, count]) => ({ name, count }));
  };

  const getApprovalRateByCourse = () => {
    const courseStats: { [key: string]: { total: number; approved: number } } = {};
    
    applications.forEach(app => {
      const courseName = app.curso_nome || 'Curso não especificado';
      if (!courseStats[courseName]) {
        courseStats[courseName] = { total: 0, approved: 0 };
      }
      courseStats[courseName].total++;
      if (app.status === 'aprovada') {
        courseStats[courseName].approved++;
      }
    });
    
    return Object.entries(courseStats).map(([name, stats]) => ({
      name,
      rate: Math.round((stats.approved / stats.total) * 100)
    }));
  };

  const getStatusDistribution = () => {
    const statusCounts = {
      pendente: 0,
      em_analise: 0,
      aprovada: 0,
      rejeitada: 0
    };
    
    applications.forEach(app => {
      statusCounts[app.status as keyof typeof statusCounts]++;
    });
    
    return Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / applications.length) * 100)
    }));
  };

  const monthlyData = getApplicationsByMonth();
  const courseData = getApplicationsByCourse();
  const approvalData = getApprovalRateByCourse();
  const statusData = getStatusDistribution();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Analytics de Candidaturas</h2>
        <select
          value={selectedPeriod}
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="7_DAYS">Últimos 7 dias</option>
          <option value="30_DAYS">Últimos 30 dias</option>
          <option value="90_DAYS">Últimos 90 dias</option>
          <option value="1_YEAR">Último ano</option>
        </select>
      </div>

      {/* Cards de Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total de Candidaturas</p>
              <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Taxa de Aprovação</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats ? Math.round((stats.aprovadas / stats.total) * 100) : 0}%
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Cursos Ativos</p>
              <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Calendar className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Este Mês</p>
              <p className="text-2xl font-bold text-gray-900">
                {applications.filter(app => {
                  const appDate = new Date(app.data_candidatura);
                  const now = new Date();
                  return appDate.getMonth() === now.getMonth() && appDate.getFullYear() === now.getFullYear();
                }).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição por Status */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Status</h3>
          <div className="space-y-3">
            {statusData.map((item) => (
              <div key={item.status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    item.status === 'aprovada' ? 'bg-green-500' :
                    item.status === 'rejeitada' ? 'bg-red-500' :
                    item.status === 'em_analise' ? 'bg-blue-500' : 'bg-yellow-500'
                  }`}></div>
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {item.status.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        item.status === 'aprovada' ? 'bg-green-500' :
                        item.status === 'rejeitada' ? 'bg-red-500' :
                        item.status === 'em_analise' ? 'bg-blue-500' : 'bg-yellow-500'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-right">
                    {item.percentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Candidaturas por Curso */}
        <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Candidaturas por Curso</h3>
          <div className="space-y-3">
            {courseData.slice(0, 5).map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 truncate flex-1">
                  {item.name}
                </span>
                <div className="flex items-center space-x-2">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${(item.count / Math.max(...courseData.map(c => c.count))) * 100}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8 text-right">
                    {item.count}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Taxa de Aprovação por Curso */}
      <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Taxa de Aprovação por Curso</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {approvalData.map((item) => (
            <div key={item.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-sm font-medium text-gray-700 truncate flex-1">
                {item.name}
              </span>
              <div className="flex items-center space-x-2">
                <div className="w-16 bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${item.rate >= 70 ? 'bg-green-500' : item.rate >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                    style={{ width: `${item.rate}%` }}
                  ></div>
                </div>
                <span className={`text-sm font-semibold w-12 text-right ${
                  item.rate >= 70 ? 'text-green-600' : item.rate >= 50 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {item.rate}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ApplicationsAnalytics; 