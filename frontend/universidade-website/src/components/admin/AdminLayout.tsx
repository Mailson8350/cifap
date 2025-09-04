import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ReactNode } from 'react';
import { institutionService } from '../../lib/api/institutionService';

const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [featureFlags, setFeatureFlags] = useState<any | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  useEffect(() => {
    const loadFlags = async () => {
      try {
        const stored = localStorage.getItem('activeInstitutionId');
        let instId: number | null = null;
        if (stored) {
          try { instId = JSON.parse(stored); } catch {}
        }
        if (instId) {
          const data = await institutionService.getSettings(instId);
          setFeatureFlags(data);
        } else {
          setFeatureFlags(null);
        }
      } catch {
        setFeatureFlags(null);
      }
    };
    loadFlags();
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'activeInstitutionId') loadFlags();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 overflow-x-hidden">
      {/* Barra superior fixa */}
      <nav className="bg-white shadow-sm fixed top-0 left-0 w-full z-40 h-16 sm:h-20 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 w-full">
          <div className="flex justify-between h-16 sm:h-20">
            <div className="flex">
              <button
                onClick={toggleSidebar}
                className="px-2 sm:px-4 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 lg:hidden"
              >
                <span className="sr-only">Abrir menu</span>
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <div className="flex-shrink-0 flex items-center">
                <Link to="/admin/dashboard" className="text-lg sm:text-xl font-bold text-blue-800">
                  <span className="hidden sm:inline">Painel Administrativo</span>
                  <span className="sm:hidden">Admin</span>
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <span className="text-gray-700 mr-2 sm:mr-4 hidden md:block text-sm sm:text-base">
                Olá, {user?.username || 'Administrador'}
              </span>
              <Link
                to="/admin/perfil"
                className="text-blue-600 hover:text-blue-800 font-medium text-sm sm:text-base px-2 sm:px-3 py-1 sm:py-2 rounded-md hover:bg-blue-50"
              >
                Perfil
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Overlay para mobile */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar fixa - independente do flex */}
      <div
        className={`${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-30 w-64 sm:w-72 lg:w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out h-screen pt-16 sm:pt-20`}
      >
        <div className="h-full flex flex-col">
          <div className="flex-1 flex flex-col pt-4 sm:pt-8 pb-6 overflow-y-auto">
            <nav className="mt-4 sm:mt-8 flex-1 px-2 sm:px-4 space-y-1 sm:space-y-2">
              <Link
                to="/admin/dashboard"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-gray-400 group-hover:text-gray-500 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                  />
                </svg>
                Dashboard
              </Link>

              {(featureFlags?.enable_news !== false) && (
              <Link
                to="/admin/noticias"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-gray-400 group-hover:text-gray-500 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                  />
                </svg>
                Notícias
              </Link>
              )}

              {(featureFlags?.enable_events !== false) && (
              <Link
                to="/admin/eventos"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-gray-400 group-hover:text-gray-500 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Eventos
              </Link>
              )}

              {(featureFlags?.enable_courses !== false) && (
              <Link
                to="/admin/cursos"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-gray-400 group-hover:text-gray-500 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                Cursos
              </Link>
              )}

              {(featureFlags?.enable_applications !== false) && (
              <Link
                to="/admin/candidaturas"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-2 sm:mr-3 h-5 w-5 sm:h-6 sm:w-6 text-gray-400 group-hover:text-gray-500 flex-shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                Candidaturas
              </Link>
              )}

              {(featureFlags?.enable_contacts !== false) && (
              <Link
                to="/admin/contacto"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                Contatos
              </Link>
              )}

              <Link
                to="/admin/informacoes-institucionais"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                Informações Institucionais
              </Link>

              {(featureFlags?.enable_testimonials !== false) && (
              <Link
                to="/admin/testemunhos"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
                Testemunhos
              </Link>
              )}

              {(featureFlags?.enable_gallery !== false) && (
              <Link
                to="/admin/galeria"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                Galeria
              </Link>
              )}

              <Link
                to="/admin/perfil"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Perfil
              </Link>

              <Link
                to="/admin/configuracoes"
                className="group flex items-center px-2 sm:px-4 py-2 sm:py-3 text-sm sm:text-base font-medium rounded-md text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              >
                <svg
                  className="mr-3 h-6 w-6 text-gray-400 group-hover:text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                Configurações
              </Link>
            </nav>
          </div>
        </div>
      </div>

      {/* Conteúdo principal - com margem para o sidebar fixo */}
      <main className="pt-64 sm:pt-72 pl-0 lg:pl-64 p-2 sm:p-4 lg:p-6 xl:p-8 min-h-screen bg-gray-100 overflow-x-hidden">
        <div className="max-w-7xl mx-auto pt-8 sm:pt-12 lg:pt-16">
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
