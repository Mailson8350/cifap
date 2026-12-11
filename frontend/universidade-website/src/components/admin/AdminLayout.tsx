import { useEffect, useState, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { ReactNode } from 'react';
import { institutionService } from '../../lib/api/institutionService';
import { contactService, type ContactMessage } from '../../lib/api/contactService';
import type { LucideIcon } from 'lucide-react';
import {
  LayoutDashboard,
  Newspaper,
  Calendar,
  GraduationCap,
  FileText,
  Mail,
  BookOpen,
  MessageSquare,
  Image,
  User,
  Settings,
  Menu,
  X,
  ChevronRight,
  LogOut,
  Bell,
  Home,
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

type AdminNotification = {
  id: number;
  title: string;
  description: string;
  type: 'info' | 'success' | 'warning';
  time: string;
  read: boolean;
};

const AdminLayout = ({ children }: { children: ReactNode }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [featureFlags, setFeatureFlags] = useState<any | null>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  // Swipe gesture detection for mobile
  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = useCallback(() => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && isSidebarOpen && window.innerWidth < 1024) {
      setIsSidebarOpen(false);
    }
    if (isRightSwipe && !isSidebarOpen && window.innerWidth < 1024) {
      setIsSidebarOpen(true);
    }
  }, [touchStart, touchEnd, isSidebarOpen]);

  // Fechar sidebar no mobile ao mudar de rota
  useEffect(() => {
    const handleRouteChange = () => {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
    };
    handleRouteChange();
  }, [location.pathname]);

  // Fechar sidebar ao clicar fora no mobile
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (isSidebarOpen && window.innerWidth < 1024) {
        if (!target.closest('.sidebar-container') && !target.closest('.sidebar-toggle')) {
          setIsSidebarOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isSidebarOpen]);

  // Prevenir scroll do body quando sidebar está aberto no mobile
  useEffect(() => {
    if (isSidebarOpen && window.innerWidth < 1024) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isSidebarOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ESC para fechar sidebar
      if (e.key === 'Escape' && isSidebarOpen && window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
      // Ctrl/Cmd + B para toggle sidebar
      if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        setIsSidebarOpen(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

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

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        setNotificationsLoading(true);
        const messages: ContactMessage[] = await contactService.getContactMessages();

        const mapped: AdminNotification[] = messages.map(msg => {
          const isNew = msg.status === 'novo';
          const type: AdminNotification['type'] = isNew ? 'warning' : 'info';

          const description = `${msg.name} • ${msg.email}${msg.phone ? ` • ${msg.phone}` : ''}`;

          return {
            id: msg.id,
            title: msg.subject || 'Nova mensagem de contacto',
            description,
            type,
            time: msg.created_at,
            read: !isNew
          };
        });

        setNotifications(mapped);
      } catch {
        setNotifications([]);
      } finally {
        setNotificationsLoading(false);
      }
    };

    loadNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isNotificationsOpen &&
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target as Node)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotificationsOpen]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/admin/dashboard',
      alwaysVisible: true
    },
    {
      icon: Newspaper,
      label: 'Notícias',
      path: '/admin/noticias',
      flag: 'enable_news'
    },
    {
      icon: Calendar,
      label: 'Eventos',
      path: '/admin/eventos',
      flag: 'enable_events'
    },
    {
      icon: GraduationCap,
      label: 'Cursos',
      path: '/admin/cursos',
      flag: 'enable_courses'
    },
    {
      icon: FileText,
      label: 'Candidaturas',
      path: '/admin/candidaturas',
      flag: 'enable_applications'
    },
    {
      icon: Mail,
      label: 'Contatos',
      path: '/admin/contacto',
      flag: 'enable_contacts'
    },
    {
      icon: BookOpen,
      label: 'Boletins',
      path: '/admin/boletins',
      alwaysVisible: true
    },
    {
      icon: Settings,
      label: 'Informações Institucionais',
      path: '/admin/informacoes-institucionais',
      alwaysVisible: true
    },
    {
      icon: MessageSquare,
      label: 'Testemunhos',
      path: '/admin/testemunhos',
      flag: 'enable_testimonials'
    },
    {
      icon: Image,
      label: 'Galeria',
      path: '/admin/galeria',
      flag: 'enable_gallery'
    }
  ].filter(item => 
    item.alwaysVisible || (item.flag && featureFlags?.[item.flag] !== false)
  );

  const unreadCount = notifications.filter(notification => !notification.read).length;

  const toggleNotifications = () => {
    setIsNotificationsOpen(prev => !prev);
  };

  const markNotificationAsRead = async (id: number) => {
    try {
      await contactService.markAsRead(id);
    } catch {
      // Mesmo em caso de erro, seguimos com o update local para não travar a UX
    } finally {
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    }
  };

  const markAllNotificationsAsRead = async () => {
    const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
    try {
      await Promise.all(unreadIds.map(id => contactService.markAsRead(id)));
    } catch {
      // Ignorar erros individuais e ainda assim atualizar localmente
    } finally {
      setNotifications(prev => prev.map(notification => ({ ...notification, read: true })));
    }
  };

  const formatNotificationTime = (time: string) => {
    return new Date(time).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getNotificationConfig = (type: AdminNotification['type']): { bg: string; icon: LucideIcon } => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-green-100 text-green-700',
          icon: CheckCircle2
        };
      case 'warning':
        return {
          bg: 'bg-amber-100 text-amber-700',
          icon: AlertTriangle
        };
      default:
        return {
          bg: 'bg-blue-100 text-blue-700',
          icon: Info
        };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Top Navigation Bar - Mobile */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 shadow-sm safe-area-top backdrop-blur-sm bg-white/95">
        <div className="flex items-center justify-between h-14 sm:h-16 px-3 sm:px-4">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="sidebar-toggle p-2 -ml-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 touch-manipulation transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isSidebarOpen}
          >
            {isSidebarOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
          
          <Link 
            to="/admin/dashboard" 
            className="flex-1 text-center min-w-0"
            onClick={() => setIsSidebarOpen(false)}
          >
            <span className="text-base sm:text-lg font-bold text-blue-600 truncate block">Admin Panel</span>
          </Link>
          
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/admin/perfil"
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 touch-manipulation transition-colors"
              aria-label="Perfil"
              onClick={() => setIsSidebarOpen(false)}
            >
              <User className="w-5 h-5" />
            </Link>
            <Link
              to="/"
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 touch-manipulation transition-colors hidden sm:block"
              aria-label="Ir para site público"
            >
              <Home className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Overlay - Mobile */}
      <div
        ref={overlayRef}
        className={`
          lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm
          transition-opacity duration-300 ease-in-out
          ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}
        `}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      />

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`
          sidebar-container
          fixed lg:sticky top-0 left-0 z-40
          w-72 sm:w-80 h-screen
          bg-white border-r border-gray-200
          flex flex-col
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          shadow-xl lg:shadow-none
          safe-area-left
        `}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Sidebar Header - Desktop */}
        <div className="hidden lg:flex items-center justify-between h-16 px-4 sm:px-6 border-b border-gray-200 bg-gradient-to-r from-blue-50/50 to-purple-50/50">
          <Link to="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow-md">
              <LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="text-base sm:text-lg font-bold text-gray-900 truncate">Admin Panel</span>
          </Link>
        </div>

        {/* User Info - Desktop */}
        <div className="hidden lg:block px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50/30 to-purple-50/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
              <span className="text-white font-semibold text-sm sm:text-base">
                {user?.username?.charAt(0).toUpperCase() || 'A'}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm sm:text-base font-semibold text-gray-900 truncate">
                {user?.username || 'Administrador'}
              </p>
              <p className="text-xs sm:text-sm text-gray-500 truncate">Admin</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 sm:py-4 px-2 sm:px-3 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent hover:scrollbar-thumb-gray-400">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      setIsSidebarOpen(false);
                    }
                  }}
                  className={`
                    group flex items-center gap-3 px-3 py-2.5 sm:py-3 rounded-lg
                    text-sm sm:text-base font-medium
                    transition-all duration-200 ease-in-out
                    touch-manipulation
                    relative
                    ${active
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md scale-[1.02]'
                      : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200 active:scale-[0.98]'
                    }
                  `}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon className={`w-5 h-5 flex-shrink-0 transition-colors ${
                    active 
                      ? 'text-white' 
                      : 'text-gray-500 group-hover:text-gray-700'
                  }`} />
                  <span className="flex-1 truncate">{item.label}</span>
                  {active && (
                    <ChevronRight className="w-4 h-4 text-white/80 flex-shrink-0 animate-pulse" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Profile & Settings Section */}
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
            <div className="space-y-1">
              <Link
                to="/admin/perfil"
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={`
                  group flex items-center gap-3 px-3 py-2.5 sm:py-3 rounded-lg
                  text-sm sm:text-base font-medium
                  transition-all duration-200 ease-in-out
                  touch-manipulation
                  ${isActive('/admin/perfil')
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md scale-[1.02]'
                    : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200 active:scale-[0.98]'
                  }
                `}
                aria-current={isActive('/admin/perfil') ? 'page' : undefined}
              >
                <User className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isActive('/admin/perfil') 
                    ? 'text-white' 
                    : 'text-gray-500 group-hover:text-gray-700'
                }`} />
                <span className="flex-1 truncate">Perfil</span>
                {isActive('/admin/perfil') && (
                  <ChevronRight className="w-4 h-4 text-white/80 flex-shrink-0 animate-pulse" />
                )}
              </Link>

              <Link
                to="/admin/configuracoes"
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={`
                  group flex items-center gap-3 px-3 py-2.5 sm:py-3 rounded-lg
                  text-sm sm:text-base font-medium
                  transition-all duration-200 ease-in-out
                  touch-manipulation
                  ${isActive('/admin/configuracoes')
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md scale-[1.02]'
                    : 'text-gray-700 hover:bg-gray-100 active:bg-gray-200 active:scale-[0.98]'
                  }
                `}
                aria-current={isActive('/admin/configuracoes') ? 'page' : undefined}
              >
                <Settings className={`w-5 h-5 flex-shrink-0 transition-colors ${
                  isActive('/admin/configuracoes') 
                    ? 'text-white' 
                    : 'text-gray-500 group-hover:text-gray-700'
                }`} />
                <span className="flex-1 truncate">Configurações</span>
                {isActive('/admin/configuracoes') && (
                  <ChevronRight className="w-4 h-4 text-white/80 flex-shrink-0 animate-pulse" />
                )}
              </Link>
            </div>
          </div>
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-gray-200 p-3 sm:p-4 bg-gray-50/50">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-3 py-2.5 sm:py-3 rounded-lg text-sm sm:text-base font-medium text-red-600 hover:bg-red-50 active:bg-red-100 transition-all duration-200 touch-manipulation active:scale-[0.98]"
            aria-label="Sair do sistema"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 lg:ml-0">
        {/* Top Bar - Desktop */}
        <header className="hidden lg:flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-gray-200 shadow-sm sticky top-0 z-30 backdrop-blur-sm bg-white/95">
          <div className="flex items-center gap-4 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">
              {menuItems.find(item => isActive(item.path))?.label || 'Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
            <Link
              to="/"
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation"
              aria-label="Ir para site público"
              title="Site Público"
            >
              <Home className="w-5 h-5" />
            </Link>
            
            <div className="relative" ref={notificationsRef}>
              <button 
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors relative touch-manipulation"
                aria-label="Notificações"
                aria-expanded={isNotificationsOpen}
                onClick={toggleNotifications}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-0.5 bg-red-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center shadow-md">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 max-w-xs sm:max-w-sm bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Notificações</p>
                      <p className="text-xs text-gray-500">
                        {unreadCount > 0 ? `${unreadCount} pendente(s)` : 'Tudo em dia'}
                      </p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsAsRead}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        Marcar todas
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto">
                    {notificationsLoading ? (
                      <div className="p-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span>Carregando...</span>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="p-4 text-sm text-gray-500 text-center">
                        Sem notificações no momento.
                      </div>
                    ) : (
                      notifications.map(notification => {
                        const config = getNotificationConfig(notification.type);
                        const Icon = config.icon;
                        return (
                          <button
                            key={notification.id}
                            type="button"
                            onClick={() => {
                              // Atualiza backend e estado local, mas não bloqueia navegação
                              markNotificationAsRead(notification.id);
                              navigate('/admin/contacto');
                              setIsNotificationsOpen(false);
                            }}
                            className={`w-full flex items-start gap-3 px-4 py-3 transition-colors text-left ${
                              notification.read
                                ? 'bg-white hover:bg-gray-50'
                                : 'bg-blue-50/70 hover:bg-blue-50'
                            }`}
                          >
                            <span className={`w-10 h-10 rounded-full flex items-center justify-center ${config.bg}`}>
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-gray-900">{notification.title}</p>
                                {!notification.read && (
                                  <span className="text-[11px] font-semibold text-blue-600">Novo</span>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 mt-0.5">{notification.description}</p>
                              <span className="text-[11px] text-gray-400 mt-2 block">
                                {formatNotificationTime(notification.time)}
                              </span>
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="px-4 py-2 border-t border-gray-100 bg-gray-50/60 text-right">
                    <button
                      type="button"
                      onClick={() => setIsNotificationsOpen(false)}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <Link
              to="/admin/perfil"
              className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-2 rounded-lg hover:bg-gray-100 active:bg-gray-200 transition-colors touch-manipulation min-w-0"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                <span className="text-white text-xs sm:text-sm font-semibold">
                  {user?.username?.charAt(0).toUpperCase() || 'A'}
                </span>
              </div>
              <div className="hidden xl:block text-left min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.username || 'Admin'}</p>
                <p className="text-xs text-gray-500 truncate">Administrador</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden">
          <div className="p-3 sm:p-4 md:p-6 lg:p-8 pt-14 sm:pt-16 lg:pt-6">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
