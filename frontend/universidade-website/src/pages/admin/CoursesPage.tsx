import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { courseService, Course, CourseDocument } from '../../lib/api/courseService';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  BookOpen, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  BarChart3,
  Calendar,
  MapPin,
  Paperclip,
  Download,
  FileText,
  UploadCloud
} from 'lucide-react';

const formatBytes = (bytes?: number | null) => {
  if (bytes === undefined || bytes === null) return '';
  if (bytes === 0) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizes.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
};

const CoursesListPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [statusFilter, setStatusFilter] = useState<'todos' | 'ativo' | 'inativo'>('todos');
  const [areaFilter, setAreaFilter] = useState<string>('todos');
  const [areas, setAreas] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [deletingCourse, setDeletingCourse] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Carregando cursos...');
        const coursesData = await courseService.getAllCourses();
        console.log('📊 Cursos carregados:', coursesData);
        setCourses(coursesData);
        setFilteredCourses(coursesData);
        
        // Extrair áreas únicas dos cursos carregados - SOLUÇÃO ROBUSTA
        const areasSet = new Set<string>();
        coursesData.forEach(course => {
          if (course.area && course.area.trim()) {
            areasSet.add(course.area.trim());
          }
        });
        setAreas(Array.from(areasSet));
        console.log('🏷️ Áreas extraídas:', Array.from(areasSet));
      } catch (error) {
        console.error('❌ Erro ao carregar dados:', error);
        setAreas([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let filtered = courses;

    // Filtro por busca
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        course => 
          course.nome.toLowerCase().includes(query) || 
          (course.descricao && course.descricao.toLowerCase().includes(query)) ||
          (course.area && course.area.toLowerCase().includes(query))
      );
    }

    // Filtro por status
    if (statusFilter !== 'todos') {
      filtered = filtered.filter(course => course.status === statusFilter);
    }

    // Filtro por área
    if (areaFilter !== 'todos') {
      filtered = filtered.filter(course => course.area === areaFilter);
    }

    setFilteredCourses(filtered);
  }, [searchQuery, statusFilter, areaFilter, courses]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleAddCourse = () => {
    navigate('/admin/cursos/new');
  };

  const handleEditCourse = (id: number) => {
    navigate(`/admin/cursos/edit/${id}`);
  };

  const handleViewCourse = (id: number) => {
    navigate(`/admin/cursos/view/${id}`);
  };

  const handleDeleteCourse = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este curso? Esta ação não pode ser desfeita.')) {
      try {
        setDeletingCourse(id);
        await courseService.deleteCourse(id);
        setCourses(courses.filter(course => course.id !== id));
        setFilteredCourses(filteredCourses.filter(course => course.id !== id));
        alert('Curso excluído com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir curso:', error);
        alert('Ocorreu um erro ao excluir o curso. Por favor, tente novamente.');
      } finally {
        setDeletingCourse(null);
      }
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('todos');
    setAreaFilter('todos');
  };

  const getStats = () => {
    const total = courses.length;
    const ativos = courses.filter(c => c.status === 'ativo').length;
    const inativos = courses.filter(c => c.status === 'inativo').length;
    const areasUnicas = new Set(courses.map(c => c.area).filter(Boolean)).size;

    return { total, ativos, inativos, areasUnicas };
  };

  const stats = getStats();

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestão de Cursos</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Gerencie todos os cursos da instituição</p>
        </div>
        <button
          onClick={handleAddCourse}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          Adicionar Curso
        </button>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Total de Cursos</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Cursos Ativos</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.ativos}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Cursos Inativos</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.inativos}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Áreas</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.areasUnicas}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 overflow-x-hidden">
        <div className="flex flex-col gap-4">
          {/* Search Bar */}
          <div className="w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Pesquisar cursos..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-lg border transition duration-300 flex items-center justify-center gap-2 ${
                  showFilters 
                    ? 'bg-blue-50 border-blue-200 text-blue-700' 
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>

              {(searchQuery || statusFilter !== 'todos' || areaFilter !== 'todos') && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-300 flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Limpar
                </button>
              )}
            </div>

            {/* Active Filters Summary */}
            {(searchQuery || statusFilter !== 'todos' || areaFilter !== 'todos') && (
              <div className="text-sm text-gray-500 text-center sm:text-left">
                {searchQuery && <span className="mr-2">Busca: "{searchQuery}"</span>}
                {statusFilter !== 'todos' && <span className="mr-2">Status: {statusFilter}</span>}
                {areaFilter !== 'todos' && <span>Área: {areaFilter}</span>}
              </div>
            )}
          </div>

          {/* Filtros Expandidos */}
          {showFilters && (
            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'todos' | 'ativo' | 'inativo')}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="todos">Todos os Status</option>
                    <option value="ativo">Ativos</option>
                    <option value="inativo">Inativos</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Área</label>
                  <select
                    value={areaFilter}
                    onChange={(e) => setAreaFilter(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="todos">Todas as Áreas</option>
                    {areas.map((area) => (
                      <option key={area} value={area}>{area}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lista de Cursos */}
      <div className="bg-white rounded-lg shadow-md overflow-x-hidden">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhum curso encontrado</p>
            <p className="text-gray-400 mt-2">Tente ajustar os filtros ou adicionar um novo curso</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto max-w-full">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Curso
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Área
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Duração
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data Criação
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCourses.map((course) => (
                    <tr key={course.id} className="hover:bg-gray-50 transition duration-150">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-12 w-12">
                            <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg">
                              {course.nome ? course.nome.charAt(0).toUpperCase() : '?'}
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-semibold text-gray-900">{course.nome || 'Nome não disponível'}</div>
                            <div className="text-sm text-gray-500 line-clamp-2">
                              {course.descricao?.substring(0, 80) || 'Descrição não disponível'}...
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">{course.area || '-'}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-500">
                          <Clock className="w-4 h-4 mr-1" />
                          {course.duracao || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          course.status === 'ativo' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {course.status === 'ativo' ? (
                            <>
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Ativo
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3 h-3 mr-1" />
                              Inativo
                            </>
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {course.data_criacao ? new Date(course.data_criacao).toLocaleDateString('pt-PT') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleViewCourse(course.id)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition duration-150"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditCourse(course.id)}
                            className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50 transition duration-150"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(course.id)}
                            disabled={deletingCourse === course.id}
                            className={`text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition duration-150 ${
                              deletingCourse === course.id ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title="Excluir"
                          >
                            {deletingCourse === course.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden">
              <div className="divide-y divide-gray-200">
                {filteredCourses.map((course) => (
                  <div key={course.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-3">
                      {/* Course Icon */}
                      <div className="flex-shrink-0 h-16 w-16">
                        <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl">
                          {course.nome ? course.nome.charAt(0).toUpperCase() : '?'}
                        </div>
                      </div>

                      {/* Course Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                              {course.nome || 'Nome não disponível'}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                              {course.descricao || 'Descrição não disponível'}
                            </p>
                          </div>
                          <div className="ml-2 flex-shrink-0">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              course.status === 'ativo' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-gray-100 text-gray-800'
                            }`}>
                              {course.status === 'ativo' ? (
                                <>
                                  <CheckCircle className="w-3 h-3 mr-1" />
                                  Ativo
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3 h-3 mr-1" />
                                  Inativo
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        {/* Course Info */}
                        <div className="mt-3 space-y-2">
                          {/* Area */}
                          {course.area && (
                            <div className="flex items-center text-sm text-gray-500">
                              <BookOpen className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                              <span className="truncate">{course.area}</span>
                            </div>
                          )}

                          {/* Duration */}
                          {course.duracao && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Clock className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                              <span className="truncate">{course.duracao}</span>
                            </div>
                          )}

                          {/* Creation Date */}
                          {course.data_criacao && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Calendar className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                              <span className="truncate">Criado em: {new Date(course.data_criacao).toLocaleDateString('pt-PT')}</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="mt-4 flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleViewCourse(course.id)}
                            className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition duration-150"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEditCourse(course.id)}
                            className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition duration-150"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCourse(course.id)}
                            disabled={deletingCourse === course.id}
                            className={`text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition duration-150 ${
                              deletingCourse === course.id ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title="Excluir"
                          >
                            {deletingCourse === course.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Resumo dos Filtros */}
      {filteredCourses.length > 0 && (
        <div className="text-sm text-gray-500 text-center">
          Mostrando {filteredCourses.length} de {courses.length} cursos
          {(searchQuery || statusFilter !== 'todos' || areaFilter !== 'todos') && (
            <span className="ml-2">(filtrados)</span>
          )}
        </div>
      )}
    </div>
  );
};

const CUSTOM_AREA_VALUE = '__custom_area__';

const CourseFormPage = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [courseId, setCourseId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [existingDocuments, setExistingDocuments] = useState<CourseDocument[]>([]);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);
  const [documentError, setDocumentError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    area: '',
    duracao: '',
    status: 'ativo' as 'ativo' | 'inativo'
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [areas, setAreas] = useState<string[]>([]);
  const [areaSelection, setAreaSelection] = useState<string>('');
  const [customArea, setCustomArea] = useState<string>('');

  useEffect(() => {
    const path = window.location.pathname;
    const editMatch = path.match(/\/admin\/cursos\/edit\/(\d+)/);
    
    if (editMatch) {
      const id = parseInt(editMatch[1], 10);
      setIsEditing(true);
      setCourseId(id);
      fetchCourseDetails(id);
    }

    // Carregar áreas disponíveis dos cursos existentes
    fetchAreas();
  }, []);

  const fetchAreas = async () => {
    try {
      const coursesData = await courseService.getAllCourses();
      const areasSet = new Set<string>();
      coursesData.forEach(course => {
        if (course.area && course.area.trim()) {
          areasSet.add(course.area.trim());
        }
      });
      const normalizedAreas = Array.from(areasSet);
      setAreas(normalizedAreas);
      updateAreaSelection(formData.area || '', normalizedAreas);
    } catch (error) {
      console.error('Erro ao carregar áreas:', error);
      setAreas([]);
    }
  };

  const fetchCourseDetails = async (id: number) => {
    try {
      setLoading(true);
      const course = await courseService.getCourseById(id);
      if (course) {
        setFormData({
          nome: course.nome,
          descricao: course.descricao,
          area: course.area || '',
          duracao: course.duracao || '',
          status: course.status
        });
        setExistingDocuments(course.documentos ?? []);
        updateAreaSelection(course.area || '');
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes do curso:', error);
      alert('Ocorreu um erro ao carregar os detalhes do curso. Por favor, tente novamente.');
      navigate('/admin/cursos');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));

    // Limpar erro do campo quando o usuário começa a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const updateAreaSelection = (areaValue: string, availableAreas: string[] = areas) => {
    if (areaValue && availableAreas.includes(areaValue)) {
      if (areaSelection !== areaValue) {
        setAreaSelection(areaValue);
      }
      if (customArea) {
        setCustomArea('');
      }
    } else if (areaValue) {
      if (areaSelection !== CUSTOM_AREA_VALUE) {
        setAreaSelection(CUSTOM_AREA_VALUE);
      }
      if (customArea !== areaValue) {
        setCustomArea(areaValue);
      }
    } else {
      if (areaSelection !== '') {
        setAreaSelection('');
      }
      if (customArea) {
        setCustomArea('');
      }
    }
  };

  const handleAreaSelectionChange = (value: string) => {
    if (value === CUSTOM_AREA_VALUE) {
      setAreaSelection(CUSTOM_AREA_VALUE);
      setFormData(prev => ({ ...prev, area: customArea }));
    } else {
      setAreaSelection(value);
      setCustomArea('');
      setFormData(prev => ({ ...prev, area: value }));
    }
    if (errors.area) {
      setErrors(prev => ({ ...prev, area: '' }));
    }
  };

  const handleFileSelection = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) {
      return;
    }
    setPendingFiles(prev => [...prev, ...files]);
    setDocumentError(null);
    event.target.value = '';
  };

  const removePendingFile = (index: number) => {
    setPendingFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleDeleteDocument = async (documentId: number) => {
    if (!courseId) {
      return;
    }

    if (!window.confirm('Tem certeza que deseja remover este documento?')) {
      return;
    }

    try {
      await courseService.deleteCourseDocument(courseId, documentId);
      setExistingDocuments(prev => prev.filter(doc => doc.id !== documentId));
    } catch (error) {
      console.error('Erro ao remover documento:', error);
      alert('Erro ao remover documento. Tente novamente.');
    }
  };

  const uploadPendingDocuments = async (targetCourseId: number) => {
    if (pendingFiles.length === 0) {
      return;
    }

    setUploadingDocuments(true);
    try {
      const uploaded: CourseDocument[] = [];
      for (const file of pendingFiles) {
        const uploadedDoc = await courseService.uploadCourseDocument(targetCourseId, file);
        uploaded.push(uploadedDoc);
      }
      setExistingDocuments(prev => [...uploaded, ...prev]);
      setPendingFiles([]);
    } catch (error) {
      console.error('Erro ao enviar documentos do curso:', error);
      setDocumentError('Falha ao enviar documentos. Tente novamente.');
      throw new Error('UPLOAD_FAILED');
    } finally {
      setUploadingDocuments(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.nome.trim()) {
      newErrors.nome = 'O nome do curso é obrigatório';
    } else if (formData.nome.trim().length < 3) {
      newErrors.nome = 'O nome deve ter pelo menos 3 caracteres';
    }
    
    if (!formData.descricao.trim()) {
      newErrors.descricao = 'A descrição do curso é obrigatória';
    } else if (formData.descricao.trim().length < 10) {
      newErrors.descricao = 'A descrição deve ter pelo menos 10 caracteres';
    }
    
    if (!formData.area?.trim()) {
      newErrors.area = 'A área é obrigatória';
    }
    
    if (formData.duracao && formData.duracao.trim().length < 2) {
      newErrors.duracao = 'A duração deve ter pelo menos 2 caracteres';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setDocumentError(null);
    let savedCourseId = courseId;
    
    try {
      setSaving(true);
      
      if (isEditing && courseId) {
        const updatedCourse = await courseService.updateCourse(courseId, formData);
        savedCourseId = updatedCourse?.id ?? courseId;
      } else {
        const createdCourse = await courseService.createCourse(formData);
        if (createdCourse?.id) {
          savedCourseId = createdCourse.id;
          setCourseId(createdCourse.id);
        }
      }

      if (!savedCourseId) {
        throw new Error('COURSE_SAVE_FAILED');
      }

      if (pendingFiles.length > 0) {
        await uploadPendingDocuments(savedCourseId);
      }
      
      alert(isEditing ? 'Curso atualizado com sucesso!' : 'Curso criado com sucesso!');
      navigate('/admin/cursos');
    } catch (error: any) {
      if (error?.message === 'UPLOAD_FAILED') {
        alert('Curso salvo, mas ocorreu um erro ao enviar alguns documentos. Você pode tentar novamente na edição do curso.');
        if (!isEditing && savedCourseId) {
          navigate(`/admin/cursos/edit/${savedCourseId}`);
        }
      } else {
        console.error('Erro ao salvar curso:', error);
        alert('Ocorreu um erro ao salvar o curso. Por favor, tente novamente.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (formData.nome || formData.descricao || formData.area) {
      if (window.confirm('Tem certeza que deseja cancelar? As alterações serão perdidas.')) {
        navigate('/admin/cursos');
      }
    } else {
      navigate('/admin/cursos');
    }
  };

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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Curso' : 'Novo Curso'}
          </h1>
          <p className="text-gray-600 mt-1">
            {isEditing ? 'Atualize as informações do curso' : 'Crie um novo curso para a instituição'}
          </p>
        </div>
        <button
          onClick={handleCancel}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-300 flex items-center gap-2"
        >
          <XCircle className="w-4 h-4" />
          Cancelar
        </button>
      </div>

      {/* Formulário */}
      <div className="bg-white rounded-lg shadow-md">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Nome do Curso */}
            <div className="lg:col-span-2">
              <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-2">
                Nome do Curso *
              </label>
              <input
                type="text"
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleInputChange}
                placeholder="Ex: Técnico em Informática"
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                  errors.nome ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
              />
              {errors.nome && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  {errors.nome}
                </p>
              )}
            </div>

            {/* Área */}
            <div>
              <label htmlFor="area" className="block text-sm font-medium text-gray-700 mb-2">
                Área *
              </label>
              <select
                id="area"
                name="area"
                value={areaSelection}
                onChange={(e) => handleAreaSelectionChange(e.target.value)}
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                  errors.area ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Selecione uma área</option>
                {areas.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
                <option value={CUSTOM_AREA_VALUE}>Outra (especificar)</option>
              </select>
              {areaSelection === CUSTOM_AREA_VALUE && (
                <input
                  type="text"
                  name="customArea"
                  value={customArea}
                  onChange={(e) => {
                    const value = e.target.value;
                    setCustomArea(value);
                    setFormData(prev => ({ ...prev, area: value }));
                  }}
                  placeholder="Digite a área"
                  className="w-full p-3 border border-gray-300 rounded-lg mt-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
              {errors.area && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  {errors.area}
                </p>
              )}
            </div>

            {/* Duração */}
            <div>
              <label htmlFor="duracao" className="block text-sm font-medium text-gray-700 mb-2">
                Duração
              </label>
              <input
                type="text"
                id="duracao"
                name="duracao"
                value={formData.duracao}
                onChange={handleInputChange}
                placeholder="Ex: 3 anos, 6 semestres"
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                  errors.duracao ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
              />
              {errors.duracao && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <XCircle className="w-4 h-4" />
                  {errors.duracao}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status *
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
              >
                <option value="ativo">Ativo</option>
                <option value="inativo">Inativo</option>
              </select>
              <p className="mt-1 text-sm text-gray-500">
                {formData.status === 'ativo' ? 'Curso disponível para matrículas' : 'Curso temporariamente indisponível'}
              </p>
            </div>

            {/* Descrição */}
            <div className="lg:col-span-2">
              <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
                Descrição *
              </label>
              <textarea
                id="descricao"
                name="descricao"
                value={formData.descricao}
                onChange={handleInputChange}
                rows={6}
                placeholder="Descreva o curso, objetivos, disciplinas principais, mercado de trabalho..."
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 resize-none ${
                  errors.descricao ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
              />
              <div className="flex justify-between items-center mt-1">
                {errors.descricao && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <XCircle className="w-4 h-4" />
                    {errors.descricao}
                  </p>
                )}
                <p className="text-sm text-gray-500 ml-auto">
                  {(formData.descricao || '').length}/1000 caracteres
                </p>
              </div>
            </div>

            {/* Documentos e Informações do Curso */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-gray-500" />
                Documentos e Informações do Curso
              </label>
              <p className="text-sm text-gray-500">
                Anexe documentos com informações adicionais sobre o curso (planos de estudo, brochuras, matrizes curriculares, entre outros). Suporta PDF, DOC, PPT, planilhas ou imagens. Tamanho máximo de 16&nbsp;MB por arquivo.
              </p>
              <div className="mt-3 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <label
                  className={`flex items-center justify-center px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer transition ${
                    uploadingDocuments || saving
                      ? 'border-gray-300 text-gray-400 cursor-not-allowed'
                      : 'border-gray-300 text-gray-600 hover:border-blue-500 hover:text-blue-600'
                  }`}
                >
                  <UploadCloud className="w-4 h-4 mr-2" />
                  {uploadingDocuments ? 'Aguarde...' : 'Selecionar ficheiros'}
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.zip,.rar,.png,.jpg,.jpeg,.gif,.webp"
                    className="hidden"
                    onChange={handleFileSelection}
                    disabled={uploadingDocuments || saving}
                  />
                </label>
                {pendingFiles.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPendingFiles([])}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Limpar seleção ({pendingFiles.length})
                  </button>
                )}
              </div>

              {documentError && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-2">
                  <XCircle className="w-4 h-4" />
                  {documentError}
                </p>
              )}

              {pendingFiles.length > 0 && (
                <div className="mt-4 bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-blue-800 flex items-center gap-2">
                    <Paperclip className="w-4 h-4" />
                    Documentos/Informações a enviar ({pendingFiles.length})
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {pendingFiles.map((file, index) => (
                      <li
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between bg-white rounded-md px-3 py-2 shadow-sm text-sm text-blue-900"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-blue-500" />
                          <div>
                            <p className="font-medium">{file.name}</p>
                            <p className="text-xs text-gray-500">{formatBytes(file.size)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removePendingFile(index)}
                          className="text-red-600 hover:text-red-800 text-xs"
                        >
                          Remover
                        </button>
                      </li>
                    ))}
                  </ul>
                  {uploadingDocuments && (
                    <p className="mt-3 text-xs text-blue-700 flex items-center gap-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></span>
                      Enviando documentos...
                    </p>
                  )}
                </div>
              )}

              {existingDocuments.length > 0 && (
                <div className="mt-4 bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-gray-600" />
                    Documentos/Informações anexados ({existingDocuments.length})
                  </h4>
                  <ul className="mt-3 space-y-2">
                    {existingDocuments.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex items-center justify-between bg-white rounded-md px-3 py-2 shadow-sm text-sm text-gray-800"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <div>
                            <p className="font-medium">
                              {doc.titulo || doc.original_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatBytes(doc.tamanho)}
                              {doc.criado_em ? ` • ${new Date(doc.criado_em).toLocaleDateString('pt-PT')}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-xs"
                          >
                            <Download className="w-4 h-4" />
                            Download
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="text-red-600 hover:text-red-800"
                            disabled={uploadingDocuments || saving}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Botões */}
          <div className="mt-8 flex justify-end gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-300 flex items-center gap-2"
            >
              <XCircle className="w-4 h-4" />
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center gap-2 ${
                saving ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  {isEditing ? 'Atualizar Curso' : 'Criar Curso'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Informações Adicionais */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <BookOpen className="w-5 h-5 text-blue-600" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Dicas para um bom curso</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Use um nome claro e descritivo</li>
                <li>Inclua informações sobre o mercado de trabalho</li>
                <li>Mencione as principais disciplinas</li>
                <li>Especifique requisitos ou pré-requisitos</li>
                <li>Descreva as oportunidades de carreira</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CourseViewPage = () => {
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const path = window.location.pathname;
    const viewMatch = path.match(/\/admin\/cursos\/view\/(\d+)/);
    
    if (viewMatch) {
      const id = parseInt(viewMatch[1], 10);
      fetchCourseDetails(id);
    }
  }, []);

  const fetchCourseDetails = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const courseData = await courseService.getCourseById(id);
      if (courseData) {
        setCourse(courseData);
      } else {
        setError('Curso não encontrado');
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes do curso:', error);
      setError('Ocorreu um erro ao carregar os detalhes do curso');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="text-center py-12">
        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">{error || 'Curso não encontrado'}</p>
        <button
          onClick={() => navigate('/admin/cursos')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
        >
          Voltar para Cursos
        </button>
      </div>
    );
  }

  // Verificação adicional de segurança
  if (!course.nome) {
    return (
      <div className="text-center py-12">
        <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 text-lg">Dados do curso incompletos</p>
        <button
          onClick={() => navigate('/admin/cursos')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
        >
          Voltar para Cursos
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Detalhes do Curso</h1>
          <p className="text-gray-600 mt-1">Informações completas sobre o curso</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate(`/admin/cursos/edit/${course.id}`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Editar
          </button>
          <button
            onClick={() => navigate('/admin/cursos')}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-300 flex items-center gap-2"
          >
            <XCircle className="w-4 h-4" />
            Voltar
          </button>
        </div>
      </div>

      {/* Informações Principais */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start space-x-6">
          <div className="flex-shrink-0">
            <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-2xl">
              {(course.nome || 'C').charAt(0).toUpperCase()}
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold text-gray-900">{course.nome}</h2>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                course.status === 'ativo' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {course.status === 'ativo' ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Ativo
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 mr-1" />
                    Inativo
                  </>
                )}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="flex items-center text-gray-600">
                <MapPin className="w-5 h-5 mr-2" />
                <span className="font-medium">{course.area || 'Área não especificada'}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Clock className="w-5 h-5 mr-2" />
                <span className="font-medium">{course.duracao || 'Duração não especificada'}</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-2" />
                <span className="font-medium">
                  Criado em {course.data_criacao ? new Date(course.data_criacao).toLocaleDateString('pt-PT') : 'Data não disponível'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Descrição */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <BookOpen className="w-5 h-5 mr-2" />
          Descrição do Curso
        </h3>
        <div className="prose max-w-none">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {course.descricao || 'Nenhuma descrição disponível para este curso.'}
          </p>
        </div>
      </div>

      {/* Informações Adicionais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Coordenador
          </h3>
          <div className="text-gray-700">
            {course.coordenador_nome ? (
              <p className="font-medium">{course.coordenador_nome}</p>
            ) : (
              <p className="text-gray-500 italic">Coordenador não atribuído</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2" />
            Estatísticas
          </h3>
          <div className="space-y-2 text-gray-700">
            <p><span className="font-medium">ID do Curso:</span> {course.id}</p>
            <p><span className="font-medium">Status:</span> {course.status === 'ativo' ? 'Disponível' : 'Indisponível'}</p>
            <p><span className="font-medium">Tipo:</span> Curso Técnico</p>
          </div>
        </div>
      </div>

      {/* Documentos do Curso */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Paperclip className="w-5 h-5 mr-2" />
          Documentos do Curso
        </h3>
        {course.documentos && course.documentos.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {course.documentos.map((doc) => (
              <li key={doc.id} className="py-3 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-800">
                      {doc.titulo || doc.original_name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatBytes(doc.tamanho)}
                      {doc.criado_em ? ` • ${new Date(doc.criado_em).toLocaleDateString('pt-PT')}` : ''}
                    </p>
                  </div>
                </div>
                <a
                  href={doc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">
            Nenhum documento anexado a este curso no momento.
          </p>
        )}
      </div>

      {/* Ações */}
      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Disponíveis</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => navigate(`/admin/cursos/edit/${course.id}`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Editar Curso
          </button>
          <button
            onClick={() => navigate('/admin/candidaturas')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition duration-300 flex items-center gap-2"
          >
            <Users className="w-4 h-4" />
            Ver Candidaturas
          </button>
          <button
            onClick={() => navigate('/admin/cursos')}
            className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition duration-300 flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" />
            Voltar para Lista
          </button>
        </div>
      </div>
    </div>
  );
};

const CoursesPage = () => {
  const location = useLocation();
  const isFormPage = location.pathname.includes('/admin/cursos/new') || location.pathname.includes('/admin/cursos/edit/');
  const isViewPage = location.pathname.includes('/admin/cursos/view/');

  return (
    <div>
      {isFormPage ? <CourseFormPage /> : isViewPage ? <CourseViewPage /> : <CoursesListPage />}
    </div>
  );
};

export default CoursesPage;
