import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { courseService, Course } from '../../lib/api/courseService';
import { BookOpen, Clock, Users, Award, Search, Filter, GraduationCap, Building, Code, Calculator, Paperclip, FileText, Download } from 'lucide-react';

const CoursesPage = () => {
  const { id } = useParams();
  
  // Se há um ID na URL, renderizar a página de detalhes
  if (id) {
    return <CourseDetailPage />;
  }
  
  // Caso contrário, renderizar a lista de cursos
  return <CoursesListPage />;
};

const CoursesListPage = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [selectedArea, setSelectedArea] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      try {
        const data = await courseService.getAllCourses();
        setCourses(data);
        setFilteredCourses(data);
        // Extrair áreas únicas
        const uniqueAreas = [...new Set(data.map(course => course.area).filter(Boolean))] as string[];
        setAreas(uniqueAreas);
      } catch (error) {
        console.error('Erro ao carregar cursos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourses();
  }, []);

  useEffect(() => {
    let result = courses;
    if (selectedArea) {
      result = result.filter(course => course.area === selectedArea);
    }
    if (searchQuery) {
      result = result.filter(course =>
        course.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (course.descricao && course.descricao.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (course.area && course.area.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    setFilteredCourses(result);
  }, [courses, selectedArea, searchQuery]);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedArea('');
  };

  const getCourseIcon = (courseName: string) => {
    const name = courseName.toLowerCase();
    if (name.includes('informática') || name.includes('informatica')) return <Code className="w-8 h-8" />;
    if (name.includes('construção') || name.includes('construcao')) return <Building className="w-8 h-8" />;
    if (name.includes('administração') || name.includes('administracao')) return <Calculator className="w-8 h-8" />;
    return <BookOpen className="w-8 h-8" />;
  };

  const stats = [
    { number: courses.length, label: 'Cursos Disponíveis', icon: BookOpen },
    { number: courses.filter(c => c.status === 'ativo').length, label: 'Cursos Ativos', icon: Award },
    { number: areas.length, label: 'Áreas de Formação', icon: GraduationCap },
    { number: Math.round(courses.reduce((acc, c) => acc + (c.duracao ? parseInt(c.duracao.split(' ')[0]) : 0), 0) / courses.length || 0), label: 'Duração Média (anos)', icon: Clock }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white py-12 sm:py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">Nossos Cursos</h1>
          <p className="text-base sm:text-lg lg:text-xl max-w-3xl mx-auto">
            Descubra a formação técnica que vai transformar o seu futuro. 
            Oferecemos cursos de qualidade com foco na prática e no mercado de trabalho.
          </p>
        </div>
      </section>

      {/* Estatísticas */}
      <section className="py-8 sm:py-12 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-2">
                  <stat.icon className="w-6 h-6 sm:w-8 sm:h-8" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                </div>
                <div className="text-xl sm:text-2xl font-bold text-gray-900">{stat.number}</div>
                <div className="text-xs sm:text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filtros */}
      <section className="py-6 sm:py-8 bg-white border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-stretch lg:items-center justify-between">
            {/* Busca */}
            <div className="relative flex-1 w-full lg:max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Pesquisar cursos..."
                className="w-full pl-9 sm:pl-10 pr-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none text-sm sm:text-base"
                style={{ boxShadow: '0 0 0 2px transparent' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
              {/* Filtro por área */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500 hidden sm:block" />
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none text-sm sm:text-base"
                  style={{ boxShadow: '0 0 0 2px transparent' }}
                >
                  <option value="">Todas as Áreas</option>
                  {areas.map((area) => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              {/* Limpar filtros */}
              {(searchQuery || selectedArea) && (
                <button
                  onClick={clearFilters}
                  className="px-3 sm:px-4 py-2 text-gray-600 hover:text-gray-800 font-medium text-sm sm:text-base"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {/* Resultados */}
          <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">
            {filteredCourses.length} de {courses.length} cursos encontrados
          </div>
        </div>
      </section>

      {/* Lista de Cursos */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-7 h-7 sm:w-8 sm:h-8 text-gray-400" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">Nenhum curso encontrado</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-4 px-4">
                {searchQuery || selectedArea
                  ? 'Tente ajustar os filtros de busca.'
                  : 'Ainda não há cursos disponíveis.'}
              </p>
              {(searchQuery || selectedArea) && (
                <button
                  onClick={clearFilters}
                  className="px-5 sm:px-6 py-2 text-white rounded-lg transition duration-300 text-sm sm:text-base"
                  style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 group"
                >
                  {/* Header do Card */}
                  <div className="h-4" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}></div>
                  
                  <div className="p-5 sm:p-6">
                    {/* Ícone e Título */}
                    <div className="flex items-center gap-3 sm:gap-4 mb-4">
                      <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl flex items-center justify-center transition-colors flex-shrink-0" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 15%, white)', color: 'var(--brand-primary, #1e3a8a)' }}>
                        {getCourseIcon(course.nome)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 truncate">{course.nome}</h2>
                        <p className="text-xs sm:text-sm text-gray-600 truncate">Área: {course.area}</p>
                      </div>
                    </div>

                    {/* Descrição */}
                    <p className="text-gray-700 mb-6 leading-relaxed line-clamp-3">
                      {course.descricao}
                    </p>

                    {/* Informações do Curso */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-center mb-1">
                          <Clock className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="text-sm text-gray-500">Duração</div>
                        <div className="font-semibold text-gray-900">{course.duracao}</div>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-center mb-1">
                          <Award className="w-4 h-4 text-gray-500" />
                        </div>
                        <div className="text-sm text-gray-500">Status</div>
                        <div className={`font-semibold ${course.status === 'ativo' ? 'text-green-600' : 'text-red-600'}`}>
                          {course.status === 'ativo' ? 'Ativo' : 'Inativo'}
                        </div>
                      </div>
                    </div>

                    {/* Botão de Ação */}
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <Link
                        to={`/cursos/${course.id}`}
                        className="flex-1 text-center px-4 py-2.5 sm:py-3 text-white font-semibold rounded-lg transition-colors duration-300 text-sm sm:text-base"
                        style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                      >
                        Ver Detalhes
                      </Link>
                      {course.status === 'ativo' && (
                        <Link
                          to="/candidatura"
                          className="px-4 py-2.5 sm:py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors duration-300 text-sm sm:text-base text-center"
                        >
                          Candidatar
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative py-12 sm:py-16 text-white" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 px-4">Pronto para o seu futuro?</h2>
          <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
            Escolha o curso que melhor se adapta aos seus interesses e objetivos. 
            Nossa equipe está pronta para ajudá-lo a tomar a melhor decisão.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4 px-4">
            <Link 
              to="/candidatura" 
              className="px-6 sm:px-8 py-3 sm:py-4 font-bold rounded-lg transition duration-300 text-sm sm:text-base"
              style={{ backgroundColor: 'var(--brand-accent, #10B981)', color: 'var(--text-primary, #111827)' }}
            >
              Candidatar-se Agora
            </Link>
            <Link 
              to="/contacto" 
              className="px-6 sm:px-8 py-3 sm:py-4 bg-transparent border-2 text-white font-semibold rounded-lg transition duration-300 text-sm sm:text-base"
              style={{ borderColor: 'color-mix(in srgb, white 80%, transparent)' }}
            >
              Fale Connosco
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const CourseDetailPage = () => {
  const { id } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true);
      try {
        if (id && !isNaN(Number(id)) && Number(id) > 0) {
          const data = await courseService.getCourseById(Number(id));
          setCourse(data);
        } else if (id) {
          console.error('ID inválido:', id);
          // Não mostrar erro para IDs como "geral", "informatica", etc.
          if (!['geral', 'informatica', 'construcao-civil', 'administracao', 'saude-publica'].includes(id.toLowerCase())) {
            console.error('ID de curso inválido:', id);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar curso:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const formatDocSize = (bytes?: number | null) => {
    if (bytes === undefined || bytes === null) return '';
    if (bytes === 0) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), sizes.length - 1);
    return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${sizes[i]}`;
  };

  const getCourseIcon = (courseName: string) => {
    const name = courseName.toLowerCase();
    if (name.includes('informática') || name.includes('informatica')) return <Code className="w-12 h-12" />;
    if (name.includes('construção') || name.includes('construcao')) return <Building className="w-12 h-12" />;
    if (name.includes('administração') || name.includes('administracao')) return <Calculator className="w-12 h-12" />;
    return <BookOpen className="w-12 h-12" />;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <h2 className="text-2xl font-bold mb-4">Curso não encontrado</h2>
        <p className="text-gray-600 mb-6">O curso que você está procurando não existe ou foi removido.</p>
        <Link 
          to="/cursos"
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-300"
        >
          Voltar para Cursos
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Banner do Curso */}
      <section className="relative text-white py-12 sm:py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white rounded-xl flex items-center justify-center flex-shrink-0" style={{ color: 'var(--brand-secondary, #7c3aed)' }}>
                {getCourseIcon(course.nome)}
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2">{course.nome}</h1>
                <p className="text-base sm:text-lg lg:text-xl" style={{ color: 'color-mix(in srgb, white 80%, transparent)' }}>Área: {course.area}</p>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2">
                  <span className="flex items-center gap-1 text-sm sm:text-base">
                    <Clock className="w-4 h-4" />
                    {course.duracao}
                  </span>
                  <span className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-semibold ${
                    course.status === 'ativo' ? 'bg-green-500' : 'bg-red-500'
                  }`}>
                    {course.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </span>
                </div>
              </div>
            </div>
            {course.status === 'ativo' && (
              <Link 
                to="/candidatura"
                className="px-6 sm:px-8 py-3 sm:py-4 font-bold rounded-lg transition duration-300 text-sm sm:text-base w-full sm:w-auto text-center"
                style={{ backgroundColor: 'var(--brand-accent, #10B981)', color: 'var(--text-primary, #111827)' }}
              >
                Candidatar-se
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Detalhes do Curso */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Coluna Principal */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 border-b pb-2 sm:pb-3 text-gray-900">Descrição do Curso</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed text-lg">
                    {course.descricao}
                  </p>
                </div>
              </div>

              {course.documentos && course.documentos.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 mb-6 sm:mb-8">
                  <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 border-b pb-2 sm:pb-3 text-gray-900 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                    <span className="text-base sm:text-xl">Documentos e Informações do Curso</span>
                  </h2>
                  <ul className="space-y-4">
                    {course.documentos.map((doc) => (
                      <li key={doc.id} className="flex items-center justify-between gap-4 flex-wrap border border-gray-100 rounded-lg px-4 py-3 hover:bg-gray-50 transition">
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-blue-500" />
                          <div>
                            <p className="font-semibold text-gray-800">
                              {doc.titulo || doc.original_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDocSize(doc.tamanho)}
                              {doc.criado_em ? ` • Atualizado em ${new Date(doc.criado_em).toLocaleDateString('pt-PT')}` : ''}
                            </p>
                          </div>
                        </div>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                        >
                          <Download className="w-4 h-4" />
                          Download
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Objetivos do Curso */}
              <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 mb-6 sm:mb-8">
                <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 border-b pb-2 sm:pb-3 text-gray-900">Objetivos do Curso</h2>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3 mt-1">•</span>
                    <span>Formar profissionais qualificados para o mercado de trabalho</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3 mt-1">•</span>
                    <span>Desenvolver competências técnicas e práticas</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3 mt-1">•</span>
                    <span>Preparar para a continuação dos estudos superiores</span>
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-600 mr-3 mt-1">•</span>
                    <span>Promover o espírito empreendedor e inovador</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Barra Lateral */}
            <div>
              <div className="bg-white rounded-lg shadow-md p-5 sm:p-6 mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 border-b pb-2 text-gray-900">Informações do Curso</h3>
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <span className="mr-3 mt-1" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>•</span>
                    <div>
                      <span className="font-semibold text-gray-900">Área:</span>
                      <p className="text-gray-600">{course.area}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-3 mt-1" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>•</span>
                    <div>
                      <span className="font-semibold text-gray-900">Duração:</span>
                      <p className="text-gray-600">{course.duracao}</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-3 mt-1" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>•</span>
                    <div>
                      <span className="font-semibold text-gray-900">Status:</span>
                      <p className={`${course.status === 'ativo' ? 'text-green-600' : 'text-red-600'}`}>
                        {course.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-3 mt-1" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>•</span>
                    <div>
                      <span className="font-semibold text-gray-900">Data de Criação:</span>
                      <p className="text-gray-600">
                        {course.data_criacao ? new Date(course.data_criacao).toLocaleDateString('pt-PT') : 'N/A'}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Call to Action */}
              <div className="rounded-lg p-5 sm:p-6" style={{ backgroundImage: 'linear-gradient(to bottom right, color-mix(in srgb, var(--brand-primary) 6%, white), color-mix(in srgb, var(--brand-secondary) 6%, white))', border: '1px solid', borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, white)' }}>
                <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4 text-gray-900">Interessado neste curso?</h3>
                <p className="text-gray-700 mb-6">
                  Candidate-se agora ou entre em contacto para mais informações sobre este curso.
                </p>
                <div className="space-y-3">
                  {course.status === 'ativo' ? (
                    <Link 
                      to="/candidatura"
                      className="block w-full px-4 py-3 text-white text-center font-semibold rounded-lg transition duration-300"
                      style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                    >
                      Candidatar-se Agora
                    </Link>
                  ) : (
                    <div className="text-center py-3 text-gray-500 bg-gray-100 rounded-lg">
                      Candidaturas Encerradas
                    </div>
                  )}
                  <Link 
                    to="/contacto"
                    className="block w-full px-4 py-3 bg-white text-center font-semibold rounded-lg transition duration-300"
                    style={{ border: '1px solid var(--brand-primary, #1e3a8a)', color: 'var(--brand-primary, #1e3a8a)' }}
                  >
                    Pedir Informações
                  </Link>
                  <Link 
                    to="/cursos"
                    className="block w-full px-4 py-3 bg-gray-100 text-gray-700 text-center font-semibold rounded-lg hover:bg-gray-200 transition duration-300"
                  >
                    Ver Outros Cursos
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CoursesPage;
