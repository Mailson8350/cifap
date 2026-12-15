import { ReactNode, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronDown, MapPin, Mail, Phone, Facebook, Youtube, MessageCircle, GraduationCap, Info, Newspaper, CalendarDays, Image, LockKeyhole, BookOpen, Megaphone, FileText, Users } from 'lucide-react';
import { courseService } from '../lib/api/courseService';
import { institutionalInfoService } from '../lib/api/institutionalInfoService';
import { themeService } from '../lib/api/themeService';
import { getBackendOrigin } from '../lib/utils';

interface LayoutProps {
  children: ReactNode;
}

interface Course {
  id: number;
  nome: string;
  area?: string;
  status?: string;
}

const Layout = ({ children }: LayoutProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [institutionalInfo, setInstitutionalInfo] = useState<any>(null);
  const [theme, setTheme] = useState<{ primaryColor?: string; secondaryColor?: string; logo?: string } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Carregar cursos e informações institucionais em paralelo
        const [coursesData, infoData] = await Promise.all([
          courseService.getAllCourses(),
          institutionalInfoService.getPublicInstitutionalInfo()
        ]);
        
        // Verificar se coursesData é um array válido
        if (Array.isArray(coursesData)) {
          // Filtrar apenas cursos ativos
          const activeCourses = coursesData.filter((course: Course) => course.status === 'ativo');
          setCourses(activeCourses);
        } else {
          console.error('Dados de cursos inválidos:', coursesData);
          setCourses([]);
        }
        setInstitutionalInfo(infoData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        // Fallback para cursos básicos em caso de erro
        setCourses([
          { id: 1, nome: 'Ensino Geral', area: 'Geral', status: 'ativo' },
          { id: 2, nome: 'Técnico de Informática', area: 'Técnico', status: 'ativo' },
          { id: 3, nome: 'Técnico de Construção Civil', area: 'Técnico', status: 'ativo' },
          { id: 4, nome: 'Técnico de Administração', area: 'Técnico', status: 'ativo' },
          { id: 5, nome: 'Técnico de Saúde Pública', area: 'Técnico', status: 'ativo' }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Aplicar tema do backend no carregamento desse layout
  useEffect(() => {
    const loadPublicTheme = async () => {
      try {
        const data = await themeService.getPublicTheme();
        if (data?.theme) {
          const root = document.documentElement;
          if (data.theme.primaryColor) root.style.setProperty('--brand-primary', data.theme.primaryColor);
          if (data.theme.secondaryColor) root.style.setProperty('--brand-secondary', data.theme.secondaryColor);
          if (data.theme.accentColor) root.style.setProperty('--brand-accent', data.theme.accentColor);
          if (data.theme.surfaceColor) root.style.setProperty('--brand-surface', data.theme.surfaceColor);
          if (data.theme.textPrimary) root.style.setProperty('--text-primary', data.theme.textPrimary);
          if (data.theme.textSecondary) root.style.setProperty('--text-secondary', data.theme.textSecondary);
          // Tons mais escuros para uso em seções abaixo do cabeçalho
          root.style.setProperty('--brand-primary-deep', 'color-mix(in srgb, var(--brand-primary) 85%, black)');
          root.style.setProperty('--brand-secondary-deep', 'color-mix(in srgb, var(--brand-secondary) 85%, black)');
        }
        setTheme(data?.theme || null);
      } catch {}
    };
    loadPublicTheme();
  }, []);

  const resolveLogoUrl = (logo?: string | null) => {
    if (!logo) return null;
    if (/^https?:\/\//i.test(logo) || logo.startsWith('data:')) {
      return logo;
    }
    const normalized = logo.startsWith('/') ? logo : `/${logo}`;
    return `${getBackendOrigin()}${normalized}`;
  };

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  // Agrupar cursos por área
  const groupedCourses = courses.reduce((acc, course) => {
    const area = course.area || 'Outros';
    if (!acc[area]) {
      acc[area] = [];
    }
    acc[area].push(course);
    return acc;
  }, {} as Record<string, Course[]>);

  // Função para gerar slug do curso
  const generateCourseSlug = (courseName: string) => {
    return courseName.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <div className="hidden md:block h-[34px] text-white text-[12px]" style={{ backgroundColor: '#17674d' }}>
        <div className="max-w-[1120px] h-full mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Bissau - Guiné-Bissau</span>
            <span className="flex items-center gap-2"><Mail className="w-4 h-4" /> {institutionalInfo?.contact?.email || 'info@cifap-bissau.gb'}</span>
            <span className="flex items-center gap-2"><Phone className="w-4 h-4" /> {institutionalInfo?.contact?.phone || '+245 95 123 456'}</span>
          </div>
          <div className="flex items-center gap-3">
            <a href="#" aria-label="Facebook" className="w-6 h-6 rounded-full bg-white text-[#17674d] flex items-center justify-center"><Facebook className="w-4 h-4" /></a>
            <a href="#" aria-label="YouTube" className="w-6 h-6 rounded-full bg-white text-[#17674d] flex items-center justify-center"><Youtube className="w-4 h-4" /></a>
            <a href="#" aria-label="WhatsApp" className="w-6 h-6 rounded-full bg-white text-[#17674d] flex items-center justify-center"><MessageCircle className="w-4 h-4" /></a>
          </div>
        </div>
      </div>

      <header className="bg-white text-[#1f2a37] shadow-md sticky top-0 md:top-auto z-50">
        <nav className="relative max-w-[1120px] mx-auto px-4 h-[76px] sm:h-[88px] lg:h-[98px] flex items-center">
          <div className="w-full flex justify-between items-center gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 flex-shrink-0">
              <div className="w-[58px] h-[58px] sm:w-[68px] sm:h-[68px] lg:w-[78px] lg:h-[78px] rounded-full border-4 border-[#d52b36] bg-white flex items-center justify-center overflow-hidden flex-shrink-0">
                {resolveLogoUrl(theme?.logo) ? (
                  <img src={resolveLogoUrl(theme?.logo) ?? ''} alt="Logo" className="max-w-full max-h-full object-contain" />
                ) : (
                  <div className="text-center leading-none">
                    <GraduationCap className="w-8 h-8 mx-auto text-[#17674d] mb-1" />
                    <span className="block text-[15px] font-black text-[#17674d]">{institutionalInfo?.institution_acronym || 'CIFAP'}</span>
                  </div>
                )}
              </div>
              <div className="min-w-0 hidden sm:block border-r border-gray-300 pr-6">
                <h1 className="text-[27px] leading-7 font-black text-[#17674d]">
                  {institutionalInfo?.institution_acronym === 'CIFAP' ? 'CIFAP Bissau' : (institutionalInfo?.institution_name || 'CIFAP Bissau')}
                </h1>
                <p className="text-[12px] leading-[14px] font-bold mt-1 max-w-[250px]">
                  {institutionalInfo?.institution_subtitle || 'Centro de Instrução e Formação Artesanal e Profissional'}
                </p>
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-1 flex-1 justify-end text-[13px] font-semibold">
              <Link to="/" className="h-[42px] px-3 flex items-center gap-2 rounded-md bg-[#17674d] text-white">
                <Info className="w-4 h-4" /> Início
              </Link>
              <Link to="/sobre" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <GraduationCap className="w-4 h-4" />
                Sobre Nós
                <ChevronDown className="w-3 h-3" />
              </Link>
              <Link to="/admissoes" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <FileText className="w-4 h-4" /> Admissões
              </Link>
              
              {/* Cursos Dropdown */}
              <div className="relative group">
                <button className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                  <BookOpen className="w-4 h-4" />
                  <span>Cursos</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
                <div className="absolute top-full left-0 mt-2 w-80 bg-white text-gray-800 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <div className="py-2">
                    <Link to="/cursos" className="block px-4 py-2 font-semibold text-[var(--brand-secondary)] hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Todos os Cursos</Link>
                    
                    {!loading && Object.entries(groupedCourses).map(([area, areaCourses]) => {
                      // Agrupar cursos técnicos e gerais
                      const isTechnicalCourse = ['Tecnologia', 'Engenharia', 'Gestão', 'Ciências da Saúde e Meio Ambiente'].includes(area);
                      const isGeneralCourse = area === 'Ensino Básico Geral (3.º Ciclo)';
                      
                      // Se for curso técnico, agrupar com outros técnicos
                      if (isTechnicalCourse) {
                        return null; // Será renderizado no grupo técnico
                      }
                      
                      // Se for curso geral, renderizar separadamente
                      if (isGeneralCourse) {
                        return (
                          <div key={area} className="border-t border-gray-100 mt-2 pt-2">
                            <div className="px-4 py-1 text-sm font-semibold text-gray-600 bg-gray-50">
                              Curso Geral (7º-9º ano)
                            </div>
                            {areaCourses.map((course) => (
                              <Link 
                                key={course.id}
                                to={`/cursos/${course.id}`}
                                className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]"
                              >
                                {course.nome}
                              </Link>
                            ))}
                          </div>
                        );
                      }
                      
                      // Outros cursos (se houver)
                      return (
                        <div key={area} className="border-t border-gray-100 mt-2 pt-2">
                          <div className="px-4 py-1 text-sm font-semibold text-gray-600 bg-gray-50">
                            {area}
                          </div>
                          {areaCourses.map((course) => (
                            <Link 
                              key={course.id}
                              to={`/cursos/${course.id}`}
                              className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)] transition-colors duration-150"
                            >
                              {course.nome}
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                    
                    {/* Grupo de Cursos Técnicos */}
                    {!loading && (() => {
                      const technicalCourses = courses.filter(course => 
                        ['Tecnologia', 'Engenharia', 'Gestão', 'Ciências da Saúde e Meio Ambiente'].includes(course.area || '')
                      );
                      
                      if (technicalCourses.length > 0) {
                        return (
                          <div className="border-t border-gray-100 mt-2 pt-2">
                            <div className="px-4 py-1 text-sm font-semibold text-gray-600 bg-gray-50">
                              Cursos Técnicos (10º-12º ano)
                            </div>
                            {technicalCourses.map((course) => (
                              <Link 
                                key={course.id}
                                to={`/cursos/${course.id}`}
                                className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)] transition-colors duration-150"
                              >
                                {course.nome}
                              </Link>
                            ))}
                          </div>
                        );
                      }
                      return null;
                    })()}
                    
                    {/* Fallback se não houver cursos carregados */}
                    {loading && (
                      <>
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <div className="px-4 py-1 text-sm font-semibold text-gray-600 bg-gray-50">Curso Geral (7º-9º ano)</div>
                          <Link to="/cursos/geral" className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Ensino Geral</Link>
                        </div>
                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <div className="px-4 py-1 text-sm font-semibold text-gray-600 bg-gray-50">Cursos Técnicos (10º-12º ano)</div>
                          <Link to="/cursos/informatica" className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Técnico de Informática</Link>
                          <Link to="/cursos/construcao-civil" className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Técnico de Construção Civil</Link>
                          <Link to="/cursos/administracao" className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Técnico de Administração</Link>
                          <Link to="/cursos/saude-publica" className="block px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--brand-primary)_10%,white)]">Técnico de Saúde Pública</Link>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <Link to="/noticias" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <Newspaper className="w-4 h-4" /> Notícias
              </Link>
              <Link to="/eventos" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <CalendarDays className="w-4 h-4" /> Eventos
              </Link>
              <Link to="/galeria" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <Image className="w-4 h-4" /> Galeria
              </Link>
              <Link to="/testemunhos" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <Users className="w-4 h-4" /> Testemunhos
              </Link>
              <Link to="/boletim" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <LockKeyhole className="w-4 h-4" /> Boletim
              </Link>
              <Link to="/contacto" className="h-[42px] px-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#17674d]">
                <Mail className="w-4 h-4" /> Contactos
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="lg:hidden p-2 flex-shrink-0"
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <div className="lg:hidden mt-3 pb-4 border-t border-gray-200 bg-white animate-in slide-in-from-top-2 absolute left-0 right-0 top-full shadow-lg px-4">
              <div className="flex flex-col space-y-3 pt-4">
                <Link to="/" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Início</Link>
                <Link to="/sobre" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Sobre Nós</Link>
                <Link to="/cursos" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Cursos</Link>
                <Link to="/admissoes" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Admissões</Link>
                <Link to="/noticias" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Notícias</Link>
                <Link to="/eventos" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Eventos</Link>
                <Link to="/galeria" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Galeria</Link>
                <Link to="/testemunhos" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Testemunhos</Link>
                <Link to="/boletim" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Boletim</Link>
                <Link to="/contacto" className="hover:text-blue-200 transition-colors py-2 px-2 rounded hover:bg-white/10" onClick={() => setIsMenuOpen(false)}>Contactos</Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="w-full min-h-[54px] py-3 md:py-0 text-white bg-[#17674d]">
        <div className="max-w-[1120px] w-full h-full mx-auto px-3 sm:px-4 flex items-center justify-between text-[11px] gap-2 sm:gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center bg-[#17674d]">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <strong className="block text-[13px]">CIFAP Bissau</strong>
              <span>Centro de Instrução e Formação</span>
            </div>
          </div>
          <div className="hidden lg:block text-center font-semibold italic">Juntos por uma educação técnica e profissional de qualidade</div>
          <div className="hidden sm:flex items-center gap-3 shrink-0">
            <strong>Siga-nos:</strong>
            <a href="#" className="w-7 h-7 rounded-full bg-white text-[#17674d] flex items-center justify-center"><Facebook className="w-4 h-4" /></a>
            <a href="#" className="w-7 h-7 rounded-full bg-white text-[#17674d] flex items-center justify-center"><Youtube className="w-4 h-4" /></a>
            <a href="#" className="w-7 h-7 rounded-full bg-white text-[#17674d] flex items-center justify-center"><MessageCircle className="w-4 h-4" /></a>
          </div>
          <span className="hidden lg:block text-[9px]">&copy; 2026 CIFAP Bissau. Todos os direitos reservados.</span>
        </div>
      </footer>
    </div>
  );
};

export default Layout; 