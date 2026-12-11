import { ReactNode, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronDown } from 'lucide-react';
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
      <header className="text-white shadow-lg sticky top-0 z-50" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        {/* Main Navigation */}
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex justify-between items-center gap-4">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                {resolveLogoUrl(theme?.logo) ? (
                  <img src={resolveLogoUrl(theme?.logo) ?? ''} alt="Logo" className="max-w-full max-h-full object-contain" />
                ) : (
                  <span className="font-bold text-lg sm:text-xl" style={{ color: 'var(--text-primary, #111827)' }}>
                    {institutionalInfo?.institution_acronym || 'SOS'}
                  </span>
                )}
              </div>
              <div className="min-w-0 hidden sm:block">
                <h1 className="text-base sm:text-lg lg:text-xl font-bold truncate">
                  {institutionalInfo?.institution_name || 'Liceu Politécnico SOS'}
                </h1>
                <p className="text-xs hidden lg:block" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  {institutionalInfo?.institution_subtitle || 'Sistema de Orientação e Suporte'}
                </p>
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6 flex-1 justify-end">
              <Link to="/" className="transition-colors font-medium whitespace-nowrap hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                Início
              </Link>
              <Link to="/sobre" className="transition-colors font-medium whitespace-nowrap hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                Sobre Nós
              </Link>
              
              {/* Cursos Dropdown */}
              <div className="relative group">
                <button className="flex items-center space-x-1 transition-colors font-medium whitespace-nowrap hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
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

              <Link to="/admissoes" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Admissões
              </Link>
              <Link to="/noticias" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Notícias
              </Link>
              <Link to="/eventos" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Eventos
              </Link>
              <Link to="/galeria" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Galeria
              </Link>
              <Link to="/testemunhos" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Testemunhos
              </Link>
              <Link to="/boletim" className="transition-colors font-medium whitespace-nowrap hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                Boletim
              </Link>
              <Link to="/contacto" className="transition-colors font-medium whitespace-nowrap" style={{ color: 'rgba(255,255,255,0.85)' }}>
                Contactos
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
            <div className="lg:hidden mt-4 pb-4 border-t animate-in slide-in-from-top-2" style={{ borderColor: 'rgba(255,255,255,0.2)' }}>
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

      <footer className="text-white" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}>
        {/* Main Footer */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Institucional */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'color-mix(in srgb, var(--brand-secondary) 75%, white)' }}>Institucional</h3>
              <ul className="space-y-2">
                <li><Link to="/sobre" className="hover:text-blue-200 transition-colors">Sobre Nós</Link></li>
                <li><Link to="/sobre#missao" className="hover:text-blue-200 transition-colors">Missão e Visão</Link></li>
                <li><Link to="/sobre#valores" className="hover:text-blue-200 transition-colors">Valores</Link></li>
                <li><Link to="/sobre#estrutura" className="hover:text-blue-200 transition-colors">Estrutura</Link></li>
                <li><Link to="/galeria" className="hover:text-blue-200 transition-colors">Galeria</Link></li>
              </ul>
            </div>

            {/* Académico */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'color-mix(in srgb, var(--brand-secondary) 75%, white)' }}>Académico</h3>
              <ul className="space-y-2">
                <li><Link to="/cursos" className="hover:text-blue-200 transition-colors">Cursos</Link></li>
                <li><Link to="/admissoes" className="hover:text-blue-200 transition-colors">Admissões</Link></li>
              </ul>
            </div>

            {/* Comunicação */}
            <div>
              <h3 className="text-lg font-semibold mb-4" style={{ color: 'color-mix(in srgb, var(--brand-secondary) 75%, white)' }}>Comunicação</h3>
              <ul className="space-y-2">
                <li><Link to="/noticias" className="hover:text-blue-200 transition-colors">Notícias</Link></li>
                <li><Link to="/eventos" className="hover:text-blue-200 transition-colors">Eventos</Link></li>
                <li><Link to="/testemunhos" className="hover:text-blue-200 transition-colors">Testemunhos</Link></li>
                <li><Link to="/boletim" className="hover:text-blue-200 transition-colors">Boletim</Link></li>
                <li><Link to="/contacto" className="hover:text-blue-200 transition-colors">Contactos</Link></li>
              </ul>
            </div>

            {/* Contactos */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-blue-300">Contactos</h3>
              <div className="space-y-2">
                <p className="flex items-center">
                  <span className="mr-2">📍</span>
                  {institutionalInfo?.contact?.address || 'Rua Principal, Bairro Central'}<br />
                  {institutionalInfo?.contact?.city || 'Bissau'}, {institutionalInfo?.contact?.country || 'Guiné-Bissau'}
                </p>
                <p className="flex items-center">
                  <span className="mr-2">📧</span>
                  {institutionalInfo?.contact?.email || 'info@instituto.edu.gw'}
                </p>
                <p className="flex items-center">
                  <span className="mr-2">📞</span>
                  {institutionalInfo?.contact?.phone || '+245 123 456 789'}
                </p>
                <p className="flex items-center">
                  <span className="mr-2">🕒</span>
                  {institutionalInfo?.contact?.working_hours || 'Seg-Sex: 8h-17h'}
                </p>
              </div>
              
              {/* Social Media */}
              <div className="mt-4">
                <h4 className="font-semibold mb-2">Redes Sociais</h4>
                <div className="flex space-x-3">
                  <a href="#" className="w-8 h-8 rounded-full flex items-center justify-center transition-colors bg-[var(--brand-secondary)] hover:bg-[color-mix(in_srgb,var(--brand-secondary)_85%,white)]">
                    <span className="text-xs">f</span>
                  </a>
                  <a href="#" className="w-8 h-8 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-500 transition-colors">
                    <span className="text-xs">📷</span>
                  </a>
                  <a href="#" className="w-8 h-8 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-300 transition-colors">
                    <span className="text-xs">in</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="bg-gray-950 py-4">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <p className="text-sm text-gray-400">
                &copy; {new Date().getFullYear()} {institutionalInfo?.institution_name || 'Liceu Politécnico SOS'}. Todos os direitos reservados.
              </p>
              <div className="flex space-x-4 mt-2 md:mt-0">
                <Link to="/privacidade" className="text-sm text-gray-400 transition-colors hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                  Política de Privacidade
                </Link>
                <Link to="/termos" className="text-sm text-gray-400 transition-colors hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                  Termos de Uso
                </Link>
                <Link to="/acessibilidade" className="text-sm text-gray-400 transition-colors hover:text-[color-mix(in_srgb,var(--brand-primary)_85%,white)]">
                  Acessibilidade
                </Link>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout; 