import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseService, Course as BackendCourse } from '../../lib/api/courseService';
import { newsService, News as BackendNews } from '../../lib/api/newsService';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';
import { resolveMediaUrl } from '../../lib/utils';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Headphones,
  Image,
  LockKeyhole,
  Megaphone,
  MapPin,
  Users
} from 'lucide-react';
import campusImage from '../../assets/ds.jpg';

const stripHtml = (value: string) =>
  value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const formatEventTime = (start: string, end?: string) => {
  const startDate = new Date(start);
  const startTime = startDate.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  if (!end) return startTime;
  const endDate = new Date(end);
  return `${startTime} - ${endDate.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}`;
};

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
          newsService.getPublishedNews(),
          eventService.getUpcomingEvents(),
          institutionalInfoService.getPublicInstitutionalInfo()
        ]);
        setFeaturedCourses(coursesData.slice(0, 4));
        setLatestNews(
          newsData
            .filter((item) => item.status === 'publicado')
            .sort((a, b) => {
              const dateA = a.data_publicacao ? new Date(a.data_publicacao).getTime() : 0;
              const dateB = b.data_publicacao ? new Date(b.data_publicacao).getTime() : 0;
              return dateB - dateA;
            })
        );
        setUpcomingEvents(
          eventsData
            .filter((item) => item.status !== 'cancelado' && item.status !== 'concluido')
            .sort((a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime())
        );
        setInstitutionalInfo(infoData);
      } catch (error) {
        console.error('Erro ao carregar dados da página inicial:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const quickLinks = [
    { icon: BookOpen, label: 'Cursos', sublabel: 'e Formação', to: '/cursos', color: '#0a7e43' },
    { icon: Users, label: 'Corpo Docente', sublabel: '', to: '/sobre', color: '#236be3' },
    { icon: CalendarDays, label: 'Calendário', sublabel: 'Escolar', to: '/eventos', color: '#ef781a' },
    { icon: FileText, label: 'Documentos', sublabel: 'Úteis', to: '/admissoes', color: '#7557d9' },
    { icon: Image, label: 'Galeria de', sublabel: 'Actividades', to: '/galeria', color: '#18a552' },
    { icon: Headphones, label: 'Apoio ao', sublabel: 'Estudante', to: '/contacto', color: '#2687dc' }
  ];

  const nextEvent = upcomingEvents[0];
  const eventDate = nextEvent ? new Date(nextEvent.data_inicio) : null;

  return (
    <div className="min-h-screen bg-[#f5f7f6]">
      <section
        className="relative w-full h-[430px] sm:h-[370px] lg:h-[330px] overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${campusImage})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#143d32]/95 via-[#174b3d]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[42px] bg-[#f4cf16]" style={{ clipPath: 'polygon(66% 0, 100% 0, 100% 100%, 0 100%, 0 78%)' }} />
        <div className="relative z-10 max-w-[1120px] h-full mx-auto px-4 flex items-center">
          <div className="text-white max-w-[620px] -mt-2">
            <h1 className="text-[38px] sm:text-[44px] lg:text-[49px] leading-[40px] sm:leading-[44px] lg:leading-[48px] font-black tracking-tight">
              CIFAP Bissau
            </h1>
            <p className="text-[#ffd817] text-[24px] sm:text-[28px] lg:text-[31px] leading-[27px] sm:leading-[31px] lg:leading-[34px] font-bold italic mt-3 sm:mt-2">
              Formação de Qualidade<br />para um Futuro Melhor
            </p>
            <p className="mt-5 text-[15px] sm:text-[17px] leading-[21px] sm:leading-[24px] max-w-[520px]">
              Conhecimento, Competência e Profissionalismo<br />
              ao serviço da juventude guineense.
            </p>
            <Link
              to="/sobre"
              className="mt-5 h-[44px] px-6 inline-flex items-center gap-3 rounded-full bg-[#f4cf16] text-[#17674d] font-bold text-[15px]"
            >
              Saber Mais <ArrowRight className="w-5 h-5 p-1 rounded-full bg-[#17674d] text-white" />
            </Link>
          </div>
          <div className="ml-auto hidden lg:flex flex-col items-end text-white">
            <div className="w-[86px] h-[86px] rounded-full bg-white/95 border-4 border-[#17674d] flex items-center justify-center text-[#17674d]">
              <GraduationCap className="w-12 h-12" />
            </div>
          </div>
        </div>
        <div className="absolute z-20 bottom-[10px] left-1/2 -translate-x-1/2 flex gap-2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className={`w-[12px] h-[12px] rounded-full ${dot === 0 ? 'bg-[#f4cf16]' : 'bg-white'}`} />
          ))}
        </div>
      </section>

      <section className="bg-white border-b border-gray-100">
        <div className="w-full max-w-[1120px] mx-auto px-3 sm:px-4 py-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="min-h-[72px] border border-gray-100 rounded-lg shadow-[0_2px_5px_rgba(0,0,0,.06)] flex items-center px-2 sm:px-4 hover:-translate-y-0.5 transition-transform"
              >
                <div className="w-[42px] h-[42px] sm:w-[48px] sm:h-[48px] rounded-full text-white flex items-center justify-center mr-2 sm:mr-3 shrink-0" style={{ backgroundColor: item.color }}>
                  <item.icon className="w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                <span className="text-[13px] font-bold leading-[16px]">
                  {item.label}<br />{item.sublabel}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white pb-2">
        <div className="w-full max-w-[1120px] mx-auto px-3 sm:px-4 grid grid-cols-1 lg:grid-cols-[2fr_1fr_1fr] gap-3">
          <div className="border border-gray-200 rounded-t-md overflow-hidden">
            <div className="h-[40px] px-4 flex items-center justify-between bg-[#17674d] text-white">
              <div className="flex items-center gap-2 font-bold text-[14px]"><Megaphone className="w-5 h-5" /> Notícias Recentes</div>
              <Link to="/noticias" className="text-[11px] font-semibold flex items-center gap-1">Ver Todas <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="min-h-[128px] p-4 flex gap-4">
              {loading ? (
                <div className="w-full animate-pulse bg-gray-100 rounded" />
              ) : latestNews.length > 0 ? (
                <>
                  <div className="hidden sm:block w-[180px] h-[96px] bg-gray-100 rounded overflow-hidden shrink-0">
                    {latestNews[0]?.imagem_url ? (
                      <img src={resolveMediaUrl(latestNews[0].imagem_url)} alt={latestNews[0].titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#dce5df]"><BookOpen className="w-10 h-10 text-[#17674d]" /></div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] text-gray-600 mb-2 flex items-center gap-1">
                      <CalendarDays className="w-3 h-3" />
                      {latestNews[0].data_publicacao
                        ? new Date(latestNews[0].data_publicacao).toLocaleDateString('pt-PT')
                        : 'Data não disponível'}
                    </div>
                    <Link to={`/noticias/${latestNews[0].id}`} className="block">
                      <h3 className="text-[#17674d] font-bold text-[14px] leading-[18px] mb-2 hover:underline">
                        {latestNews[0].titulo}
                      </h3>
                      <p className="text-[12px] leading-[17px] text-gray-700 line-clamp-3">
                        {stripHtml(latestNews[0].conteudo)}
                      </p>
                    </Link>
                  </div>
                </>
              ) : (
                <div className="w-full flex items-center justify-center text-center text-[12px] text-gray-500">
                  Nenhuma notícia publicada no momento.
                </div>
              )}
            </div>
          </div>

          <div className="border border-gray-200 rounded-t-md overflow-hidden">
            <div className="h-[40px] px-4 flex items-center justify-between bg-[#17674d] text-white">
              <div className="flex items-center gap-2 font-bold text-[14px]"><CalendarDays className="w-5 h-5" /> Próximos Eventos</div>
              <Link to="/eventos" className="text-[11px] font-semibold flex items-center gap-1">Ver Todas <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <div className="min-h-[128px] p-4 flex items-start gap-3">
              {eventDate && nextEvent ? (
                <>
                  <div className="w-[64px] h-[70px] rounded-md border border-gray-200 overflow-hidden text-center shrink-0">
                    <div className="h-[22px] bg-[#17945d] text-white text-[13px] font-bold uppercase">
                      {eventDate.toLocaleDateString('pt-PT', { month: 'short' }).replace('.', '')}
                    </div>
                    <div className="h-[48px] flex flex-col items-center justify-center">
                      <strong className="text-[28px] leading-[26px] text-gray-800">{eventDate.getDate()}</strong>
                      <span className="text-[12px] text-gray-500">{eventDate.getFullYear()}</span>
                    </div>
                  </div>
                  <div className="min-w-0 pt-1">
                    <Link to={`/eventos/${nextEvent.id}`} className="block">
                      <h3 className="text-[14px] font-bold text-[#17674d] leading-[18px] mb-2 hover:underline">
                        {nextEvent.titulo}
                      </h3>
                    </Link>
                    <p className="text-[12px] flex items-center gap-1 mb-1">
                      <LockKeyhole className="w-3 h-3" />
                      {formatEventTime(nextEvent.data_inicio, nextEvent.data_fim)}
                    </p>
                    {nextEvent.local && (
                      <p className="text-[12px] flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {nextEvent.local}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="w-full flex items-center justify-center text-center text-[12px] text-gray-500">
                  Nenhum evento próximo no momento.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-md border border-gray-200 bg-gray-50/70 overflow-hidden self-start">
            <Link
              to="/admin/login"
              className="h-[72px] px-4 flex items-center gap-3 text-gray-600 hover:bg-gray-100 hover:text-[#17674d] transition-colors"
            >
              <LockKeyhole className="w-5 h-5 shrink-0" />
              <div>
                <strong className="block text-[12px] font-bold">Acesso Administrativo</strong>
                <span className="text-[10px] text-gray-500">Área reservada a gestores</span>
              </div>
              <ArrowRight className="w-4 h-4 ml-auto" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
