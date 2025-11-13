import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService, Course as BackendCourse } from '../../lib/api/courseService';
import { newsService, News as BackendNews } from '../../lib/api/newsService';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';
import TestimonialsSection from '../../components/TestimonialsSection';
import { resolveMediaUrl } from '../../lib/utils';
import { 
  GraduationCap, 
  Users, 
  MapPin, 
  Award, 
  BookOpen, 
  Building, 
  CheckCircle,
  ArrowRight,
  Play
} from 'lucide-react';

const HomePage = () => {
  const [featuredCourses, setFeaturedCourses] = useState<BackendCourse[]>([]);
  const [latestNews, setLatestNews] = useState<BackendNews[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<BackendEvent[]>([]);
  const [institutionalInfo, setInstitutionalInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [coursesData, newsData, eventsData, infoData] = await Promise.all([
          courseService.getAllCourses(),
          newsService.getAllNews(),
          eventService.getAllEvents(),
          institutionalInfoService.getPublicInstitutionalInfo()
        ]);
        
        setFeaturedCourses(coursesData.slice(0, 4));
        setLatestNews(newsData);
        setUpcomingEvents(eventsData);
        setInstitutionalInfo(infoData);
      } catch (error) {
        console.error('Erro ao carregar dados da página inicial:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Estatísticas já renderizadas abaixo

  const features = [
    {
      icon: Building,
      title: "Infraestrutura Moderna",
      description: "Laboratórios e oficinas equipadas para formação técnica prática"
    },
    {
      icon: Users,
      title: "Corpo Docente Qualificado",
      description: "Professores especializados em educação técnica e profissional"
    },
    {
      icon: Award,
      title: "Certificações Reconhecidas",
      description: "Diplomas técnicos reconhecidos pelo Ministério da Educação"
    },
    {
      icon: CheckCircle,
      title: "Inserção no Mercado",
      description: "Parcerias com empresas para estágios e empregos"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white overflow-hidden" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0 bg-black opacity-20"></div>
        {/* Removido o background SVG inline que causava erro de sintaxe */}
        <div className="container mx-auto px-4 py-24 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                Formamos <span style={{ color: 'var(--brand-secondary, #7c3aed)' }}>Técnicos</span> para o Futuro
              </h1>
              <p className="text-xl mb-8 leading-relaxed" style={{ color: 'color-mix(in srgb, white 80%, transparent)' }}>
                O {institutionalInfo?.institution_name || 'Liceu Politécnico SOS'} oferece formação técnica de qualidade no ensino secundário, 
                preparando jovens para o mercado de trabalho e para o ensino superior.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link 
                  to="/candidatura" 
                  className="px-8 py-4 font-bold rounded-lg transition duration-300 flex items-center gap-2"
                  style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' }}
                >
                  Candidatar-se Agora
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  to="/cursos" 
                  className="px-8 py-4 bg-transparent border-2 text-white font-semibold rounded-lg transition duration-300"
                  style={{ borderColor: 'color-mix(in srgb, white 90%, transparent)' }}
                >
                  Explorar Cursos
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}>
                    <Play className="w-10 h-10" style={{ color: '#fff' }} />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Conheça Nossa Instituição</h3>
                  <p className="mb-4" style={{ color: 'color-mix(in srgb, white 80%, transparent)' }}>Assista ao vídeo institucional e descubra nossa história</p>
                  <button className="px-6 py-2 font-semibold rounded-lg transition duration-300" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' }}>
                    Assistir Vídeo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 12%, transparent)' }}>
                <GraduationCap className="w-8 h-8" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
              </div>
              <div className="text-3xl font-bold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>{institutionalInfo?.statistics?.total_courses || '5+'}</div>
              <div className="text-gray-600">Cursos Disponíveis</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-accent) 12%, transparent)' }}>
                <Users className="w-8 h-8" style={{ color: 'var(--brand-secondary, #7c3aed)' }} />
              </div>
              <div className="text-3xl font-bold mb-2" style={{ color: 'var(--brand-secondary, #7c3aed)' }}>{institutionalInfo?.statistics?.total_students || '500+'}</div>
              <div className="text-gray-600">Alunos Matriculados</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-8 h-8 text-purple-600" />
              </div>
              <div className="text-3xl font-bold text-purple-900 mb-2">2</div>
              <div className="text-gray-600">Modalidades de Ensino</div>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-orange-600" />
              </div>
              <div className="text-3xl font-bold text-orange-900 mb-2">{institutionalInfo?.statistics?.approval_rate || '95%'}</div>
              <div className="text-gray-600">Taxa de Sucesso</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Por que escolher o {institutionalInfo?.institution_name || 'Instituto Técnico'}?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Oferecemos uma formação completa que combina teoria e prática, preparando você para os desafios do mercado de trabalho.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition duration-300">
                <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(30,58,138,0.12)' }}>
                  <feature.icon className="w-6 h-6" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cursos em Destaque */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Nossos {institutionalInfo?.statistics?.total_courses || 'Cursos'}</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Oferecemos Ensino Geral (7º-9º ano) e Cursos Técnicos (10º-12º ano) para preparar os alunos para o futuro.
            </p>
          </div>
          
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
            </div>
          ) : featuredCourses.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Nenhum curso disponível no momento</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredCourses.map((course, index) => {
                const colors = [
                  { bg: 'from-blue-50 to-blue-100', icon: '💻', text: 'text-blue-800', button: 'bg-blue-600 hover:bg-blue-700' },
                  { bg: 'from-orange-50 to-orange-100', icon: '🏗️', text: 'text-orange-800', button: 'bg-orange-600 hover:bg-orange-700' },
                  { bg: 'from-green-50 to-green-100', icon: '📊', text: 'text-green-800', button: 'bg-green-600 hover:bg-green-700' },
                  { bg: 'from-purple-50 to-purple-100', icon: '📚', text: 'text-purple-800', button: 'bg-purple-600 hover:bg-purple-700' }
                ];
                const colorScheme = colors[index % colors.length];
                
                return (
                  <div key={course.id} className={`bg-gradient-to-br ${colorScheme.bg} rounded-xl p-6 hover:shadow-lg transition duration-300`}>
                    <div className={`w-12 h-12 ${colorScheme.button.split(' ')[0]} rounded-lg flex items-center justify-center mb-4`}>
                      <span className="text-white font-bold">{colorScheme.icon}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-gray-900">{course.nome}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {course.descricao || 'Descrição não disponível'}
                    </p>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm text-gray-500">
                        Duração: {course.duracao || 'Não especificada'}
                      </span>
                      <span className={`text-sm ${colorScheme.text} px-2 py-1 rounded`}>
                        {course.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                    <Link 
                      to={`/cursos/${course.id}`}
                      className={`block w-full text-center px-4 py-2 ${colorScheme.button} text-white font-semibold rounded-lg transition duration-300`}
                    >
                      Saber Mais
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
          
          <div className="text-center mt-12">
            <Link 
              to="/cursos"
              className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
            >
              Ver Todos os Cursos
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Notícias e Eventos */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Notícias e Eventos</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Fique por dentro das novidades e eventos do {institutionalInfo?.institution_name || 'Instituto Técnico'}.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Notícias */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Últimas Notícias</h3>
                <Link to="/noticias" className="font-semibold" style={{ color: 'var(--brand-secondary, #7c3aed)' }}>
                  Ver todas →
                </Link>
              </div>
              
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {latestNews.slice(0, 3).map((news) => (
                    <div key={news.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition duration-300">
                      <div className="flex gap-4">
                        {news.imagem_url ? (
                          <img 
                            src={resolveMediaUrl(news.imagem_url) || news.imagem_url} 
                            alt={news.titulo} 
                            className="w-20 h-20 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-20 h-20 bg-gray-100 flex items-center justify-center rounded-lg">
                            <span className="text-gray-400 text-xs">📰</span>
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">{news.titulo}</h4>
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">{news.conteudo.substring(0, 100)}...</p>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-500 text-sm">
                              {news.data_publicacao ? new Date(news.data_publicacao).toLocaleDateString('pt-PT') : 'Data não disponível'}
                            </span>
                            <Link 
                              to={`/noticias/${news.id}`}
                              className="text-sm font-semibold"
                              style={{ color: 'var(--brand-secondary, #7c3aed)' }}
                            >
                              Ler mais →
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Eventos */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Próximos Eventos</h3>
                <Link to="/eventos" className="font-semibold" style={{ color: 'var(--brand-secondary, #7c3aed)' }}>
                  Ver todos →
                </Link>
              </div>
              
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingEvents.slice(0, 3).map((event) => (
                    <div key={event.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition duration-300">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg text-gray-900 mb-1">{event.titulo}</h4>
                          <p className="text-gray-600 text-sm line-clamp-2">{event.descricao}</p>
                        </div>
                        <div className="ml-4 text-right">
                          <div className="px-3 py-1 rounded-full text-xs font-semibold mb-2" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 15%, white)', color: 'var(--brand-primary, #1e3a8a)' }}>
                            {event.status}
                          </div>
                          <div className="text-sm text-gray-500">
                            {new Date(event.data_inicio).toLocaleDateString('pt-PT')}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center text-gray-500 text-sm">
                          <MapPin className="w-4 h-4 mr-1" />
                          {event.local || 'Local não especificado'}
                        </div>
                        <Link 
                          to={`/eventos/${event.id}`}
                          className="text-sm font-semibold"
                          style={{ color: 'var(--brand-secondary, #7c3aed)' }}
                        >
                          Detalhes →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Testemunhas */}
      <TestimonialsSection />

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-r from-blue-900 to-blue-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Pronto para começar sua formação técnica?</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto text-blue-100">
            Junte-se aos {institutionalInfo?.statistics?.total_students || 'centenas de'} jovens que já transformaram suas vidas através da nossa formação técnica de qualidade no ensino secundário.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/candidatura" 
              className="px-8 py-4 bg-yellow-400 text-blue-900 font-bold rounded-lg hover:bg-yellow-300 transition duration-300 flex items-center gap-2"
            >
              Candidatar-se Agora
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              to="/contacto" 
              className="px-8 py-4 bg-transparent border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-900 transition duration-300"
            >
              Fale Connosco
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
