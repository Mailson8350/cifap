import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { userService, UserProfile, UserStats } from '../../lib/api/userService';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  Building, 
  Calendar, 
  Shield, 
  Settings, 
  LogOut, 
  Edit, 
  Save, 
  X, 
  AlertCircle,
  CheckCircle,
  Clock,
  MapPin,
  Globe,
  Bell,
  Key,
  Activity,
  TrendingUp,
  Users,
  FileText,
  Database,
  Wifi,
  ArrowLeft,
  Camera,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  // Carregar dados do usuário
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        const currentUser = await userService.getCurrentUser();
        if (!currentUser) {
          console.error('Usuário não encontrado');
          return;
        }

        const profile = await userService.getUserProfile(currentUser.id);
        if (profile) {
          setProfileData(profile);
        }

        const stats = await userService.getUserStats(currentUser.id);
        if (stats) {
          setUserStats(stats);
        }

      } catch (error) {
        console.error('Erro ao carregar dados do usuário:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;

    const newErrors: Record<string, string> = {};
    
    if (!profileData.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    
    if (!profileData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    setSuccessMessage('');
    
    try {
      const updateData = {
        nome: profileData.nome.trim(),
        email: profileData.email.trim(),
        cargo: profileData.cargo?.trim() || ''
      };

      const updatedUser = await userService.updateUser(profileData.id, updateData);
      
      if (updatedUser) {
        setProfileData(prev => prev ? { ...prev, ...updatedUser } : null);
        setIsEditing(false);
        setSuccessMessage('Perfil atualizado com sucesso!');
        
        const stats = await userService.getUserStats(profileData.id);
        if (stats) {
          setUserStats(stats);
        }
        
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error: any) {
      setErrors({ submit: error.response?.data?.error || 'Erro ao atualizar perfil' });
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;

    const newErrors: Record<string, string> = {};

    if (!passwordData.currentPassword) {
      newErrors.currentPassword = 'Senha atual é obrigatória';
    }

    if (!passwordData.newPassword) {
      newErrors.newPassword = 'Nova senha é obrigatória';
    } else if (passwordData.newPassword.length < 8) {
      newErrors.newPassword = 'Senha deve ter no mínimo 8 caracteres';
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});
    setSuccessMessage('');

    try {
      const success = await userService.changePassword(profileData.id, {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      if (success) {
        setSuccessMessage('Senha alterada com sucesso!');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error: any) {
      setErrors({ submit: error.response?.data?.error || 'Erro ao alterar senha' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRoleBadge = (cargo: string) => {
    const roleConfig: Record<string, { color: string; text: string; icon: any }> = {
      'administrador': { color: 'bg-red-100 text-red-800 border-red-200', text: 'Administrador', icon: Shield },
      'coordenador': { color: 'bg-blue-100 text-blue-800 border-blue-200', text: 'Coordenador', icon: Users },
      'professor': { color: 'bg-green-100 text-green-800 border-green-200', text: 'Professor', icon: FileText },
      'secretario': { color: 'bg-purple-100 text-purple-800 border-purple-200', text: 'Secretário', icon: Database }
    };
    
    const config = roleConfig[cargo?.toLowerCase()] || { 
      color: 'bg-gray-100 text-gray-800 border-gray-200', 
      text: cargo || 'Usuário', 
      icon: UserIcon 
    };
    
    const IconComponent = config.icon;
    
    return (
      <span className={`inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-semibold rounded-full border ${config.color}`}>
        <IconComponent className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        <span>{config.text}</span>
      </span>
    );
  };

  if (loading && !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm sm:text-base">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600 text-sm sm:text-base mb-4">Erro ao carregar dados do perfil</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2.5 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors touch-manipulation text-sm sm:text-base"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 sticky top-14 sm:top-16 z-30 backdrop-blur-sm bg-white/95 shadow-sm">
          <div className="flex items-center gap-3 px-4 py-3">
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="p-2 -ml-2 rounded-lg text-gray-600 hover:bg-gray-100 active:bg-gray-200 touch-manipulation transition-colors"
              aria-label="Voltar"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold text-gray-900 truncate">Meu Perfil</h1>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 active:bg-blue-100 touch-manipulation transition-colors"
              aria-label={isEditing ? 'Cancelar edição' : 'Editar perfil'}
            >
              {isEditing ? <X className="w-5 h-5" /> : <Edit className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:block bg-white/95 rounded-xl shadow-md p-4 sm:p-6 mb-4 sm:mb-6 border border-gray-100 lg:sticky lg:top-6 lg:z-20 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Perfil do Administrador</h1>
              <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Gerencie suas informações pessoais</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              <button
                onClick={() => navigate('/admin/dashboard')}
                className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 active:bg-gray-400 transition-colors touch-manipulation flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <Settings className="w-4 h-4" />
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 active:bg-red-800 transition-colors touch-manipulation flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                <LogOut className="w-4 h-4" />
                Sair
              </button>
            </div>
          </div>
        </div>

        {/* Mensagens de Feedback */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 sm:mb-6 flex items-center animate-in slide-in-from-top-2">
            <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
            <span className="text-sm sm:text-base">{successMessage}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Sidebar Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 border border-gray-100 sticky top-20 sm:top-24 lg:top-6">
              <div className="text-center mb-4 sm:mb-6">
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-3 sm:mb-4">
                  <div className="w-full h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-2xl sm:text-3xl text-white font-bold">
                      {profileData.nome.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <button
                    className="absolute bottom-0 right-0 w-7 h-7 sm:w-8 sm:h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-md hover:bg-blue-700 active:bg-blue-800 transition-colors touch-manipulation"
                    aria-label="Alterar foto"
                    title="Alterar foto"
                  >
                    <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  </button>
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2 truncate px-2">{profileData.nome}</h2>
                <div className="mb-2 flex justify-center">{getRoleBadge(profileData.cargo)}</div>
                <p className="text-xs sm:text-sm text-gray-500 truncate px-2">{profileData.cargo}</p>
              </div>
              
              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                {profileData.email && (
                  <div className="flex items-center text-gray-600 text-xs sm:text-sm gap-2">
                    <Mail className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <a href={`mailto:${profileData.email}`} className="truncate hover:text-blue-600 transition-colors">{profileData.email}</a>
                  </div>
                )}
                {profileData.phone && (
                  <div className="flex items-center text-gray-600 text-xs sm:text-sm gap-2">
                    <Phone className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <a href={`tel:${profileData.phone}`} className="hover:text-blue-600 transition-colors">{profileData.phone}</a>
                  </div>
                )}
                {profileData.location && (
                  <div className="flex items-center text-gray-600 text-xs sm:text-sm gap-2">
                    <MapPin className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <span className="truncate">{profileData.location}</span>
                  </div>
                )}
                {profileData.website && (
                  <div className="flex items-center text-gray-600 text-xs sm:text-sm gap-2">
                    <Globe className="w-4 h-4 flex-shrink-0 text-gray-400" />
                    <a href={profileData.website} target="_blank" rel="noopener noreferrer" className="truncate hover:text-blue-600 transition-colors">{profileData.website}</a>
                  </div>
                )}
              </div>

              <div className="pt-3 sm:pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500 space-y-1.5">
                  {profileData.ultimo_acesso && (
                    <p className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Último login: {formatDate(profileData.ultimo_acesso)}</span>
                    </p>
                  )}
                  {profileData.data_criacao && (
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Membro desde: {new Date(profileData.data_criacao).toLocaleDateString('pt-BR')}</span>
                    </p>
                  )}
                  {userStats && (
                    <p className="flex items-center gap-2">
                      <Activity className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Idade da conta: {userStats.accountAge} dias</span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-4 sm:space-y-6">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
              <div className="border-b border-gray-200 bg-gray-50/50">
                <nav className="flex overflow-x-auto scrollbar-hide -mb-px">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`
                      flex-shrink-0 py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-xs sm:text-sm transition-colors touch-manipulation
                      ${activeTab === 'overview'
                        ? 'border-blue-500 text-blue-600 bg-white'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    Visão Geral
                  </button>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`
                      flex-shrink-0 py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-xs sm:text-sm transition-colors touch-manipulation
                      ${activeTab === 'profile'
                        ? 'border-blue-500 text-blue-600 bg-white'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    Perfil
                  </button>
                  <button
                    onClick={() => setActiveTab('security')}
                    className={`
                      flex-shrink-0 py-3 sm:py-4 px-4 sm:px-6 border-b-2 font-medium text-xs sm:text-sm transition-colors touch-manipulation
                      ${activeTab === 'security'
                        ? 'border-blue-500 text-blue-600 bg-white'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    Segurança
                  </button>
                </nav>
              </div>

              <div className="p-4 sm:p-6">
                {/* Tab: Overview */}
                {activeTab === 'overview' && (
                  <div className="space-y-4 sm:space-y-6">
                    {/* Stats Cards */}
                    {userStats && (
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-3 sm:p-4 text-white shadow-md">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs sm:text-sm opacity-90">Total de Logins</p>
                            <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 opacity-80 flex-shrink-0" />
                          </div>
                          <p className="text-xl sm:text-2xl font-bold">{userStats.totalLogins}</p>
                        </div>
                        
                        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-3 sm:p-4 text-white shadow-md">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs sm:text-sm opacity-90">Sessões Ativas</p>
                            <Wifi className="w-5 h-5 sm:w-6 sm:h-6 opacity-80 flex-shrink-0" />
                          </div>
                          <p className="text-xl sm:text-2xl font-bold">{userStats.sessionsActive}</p>
                        </div>
                        
                        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-3 sm:p-4 text-white shadow-md">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs sm:text-sm opacity-90">Atualizações</p>
                            <Edit className="w-5 h-5 sm:w-6 sm:h-6 opacity-80 flex-shrink-0" />
                          </div>
                          <p className="text-xl sm:text-2xl font-bold">{userStats.profileUpdates}</p>
                        </div>
                        
                        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-3 sm:p-4 text-white shadow-md">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs sm:text-sm opacity-90">Último Login</p>
                            <Clock className="w-5 h-5 sm:w-6 sm:h-6 opacity-80 flex-shrink-0" />
                          </div>
                          <p className="text-xs sm:text-sm font-semibold truncate">{formatDate(userStats.lastLogin)}</p>
                        </div>
                      </div>
                    )}

                    {/* Quick Actions */}
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Ações Rápidas</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        <button
                          onClick={() => setActiveTab('profile')}
                          className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors text-left touch-manipulation"
                        >
                          <Edit className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 mb-2" />
                          <h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">Editar Perfil</h4>
                          <p className="text-xs sm:text-sm text-gray-600">Atualize suas informações pessoais</p>
                        </button>
                        
                        <button
                          onClick={() => setActiveTab('security')}
                          className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 active:bg-gray-100 transition-colors text-left touch-manipulation"
                        >
                          <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 mb-2" />
                          <h4 className="font-semibold text-gray-900 text-sm sm:text-base mb-1">Alterar Senha</h4>
                          <p className="text-xs sm:text-sm text-gray-600">Gerencie a segurança da conta</p>
                        </button>
                      </div>
                    </div>

                    {/* Account Info */}
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Informações da Conta</h3>
                      <div className="bg-gray-50 rounded-lg p-4 sm:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs sm:text-sm text-gray-600 mb-1">Nome</p>
                            <p className="font-medium text-gray-900 text-sm sm:text-base">{profileData.nome}</p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-gray-600 mb-1">Email</p>
                            <p className="font-medium text-gray-900 text-sm sm:text-base truncate">{profileData.email}</p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-gray-600 mb-1">Cargo</p>
                            <p className="font-medium text-gray-900 text-sm sm:text-base">{profileData.cargo || 'Não definido'}</p>
                          </div>
                          <div>
                            <p className="text-xs sm:text-sm text-gray-600 mb-1">Status</p>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Ativo
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab: Profile */}
                {activeTab === 'profile' && (
                  <div>
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Informações Pessoais</h3>
                      <button
                        onClick={() => {
                          setIsEditing(!isEditing);
                          setErrors({});
                          setSuccessMessage('');
                        }}
                        className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors touch-manipulation flex items-center gap-2 text-sm sm:text-base"
                      >
                        {isEditing ? <X className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
                        {isEditing ? 'Cancelar' : 'Editar'}
                      </button>
                    </div>

                    {errors.submit && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                        <span className="text-sm sm:text-base">{errors.submit}</span>
                      </div>
                    )}

                    <form onSubmit={handleProfileUpdate}>
                      <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Nome Completo *</label>
                          <input
                            type="text"
                            value={profileData.nome}
                            onChange={(e) => setProfileData({...profileData, nome: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            } ${
                              errors.nome ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          {errors.nome && (
                            <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.nome}</p>
                          )}
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Email *</label>
                          <input
                            type="email"
                            value={profileData.email}
                            onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            } ${
                              errors.email ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          {errors.email && (
                            <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email}</p>
                          )}
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Telefone</label>
                          <input
                            type="tel"
                            value={profileData.phone || ''}
                            onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            }`}
                          />
                        </div>
                        
                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Cargo</label>
                          <input
                            type="text"
                            value={profileData.cargo || ''}
                            onChange={(e) => setProfileData({...profileData, cargo: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Localização</label>
                          <input
                            type="text"
                            value={profileData.location || ''}
                            onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            }`}
                          />
                        </div>

                        <div>
                          <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Website</label>
                          <input
                            type="url"
                            value={profileData.website || ''}
                            onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                            disabled={!isEditing}
                            className={`w-full p-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                            }`}
                          />
                        </div>
                      </div>

                      <div className="mt-4 sm:mt-6">
                        <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Biografia</label>
                        <textarea
                          value={profileData.bio || ''}
                          onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                          disabled={!isEditing}
                          rows={4}
                          className={`w-full p-3 text-base sm:text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation resize-y ${
                            !isEditing ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'
                          }`}
                        />
                      </div>

                      {isEditing && (
                        <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => setIsEditing(false)}
                            className="px-6 py-2.5 sm:py-3 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 active:bg-gray-400 transition-colors touch-manipulation text-sm sm:text-base"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            disabled={loading}
                            className={`px-6 py-2.5 sm:py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 active:bg-green-800 transition-colors touch-manipulation flex items-center justify-center gap-2 text-sm sm:text-base ${
                              loading ? 'opacity-70 cursor-not-allowed' : ''
                            }`}
                          >
                            {loading ? (
                              <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                Salvando...
                              </>
                            ) : (
                              <>
                                <Save className="w-4 h-4" />
                                Salvar Alterações
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </form>
                  </div>
                )}

                {/* Tab: Security */}
                {activeTab === 'security' && (
                  <div>
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                      <div>
                        <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Alterar Senha</h3>
                        <p className="text-sm text-gray-600 mt-1">Mantenha sua conta segura com uma senha forte</p>
                      </div>
                    </div>

                    {errors.submit && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
                        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                        <span className="text-sm sm:text-base">{errors.submit}</span>
                      </div>
                    )}

                    <form onSubmit={handlePasswordChange} className="space-y-4 sm:space-y-6">
                      <div>
                        <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Senha Atual *</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordData.currentPassword}
                            onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                            className={`w-full p-3 pr-10 text-base sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              errors.currentPassword ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 touch-manipulation"
                            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        {errors.currentPassword && (
                          <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.currentPassword}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Nova Senha *</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordData.newPassword}
                            onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                            className={`w-full p-3 pr-10 text-base sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              errors.newPassword ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 touch-manipulation"
                            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        {errors.newPassword && (
                          <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.newPassword}</p>
                        )}
                        <p className="text-xs text-gray-500 mt-1">Mínimo de 8 caracteres</p>
                      </div>

                      <div>
                        <label className="block text-gray-700 font-medium mb-2 text-sm sm:text-base">Confirmar Nova Senha *</label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={passwordData.confirmPassword}
                            onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                            className={`w-full p-3 pr-10 text-base sm:text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 touch-manipulation ${
                              errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                            }`}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 touch-manipulation"
                            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                          >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                          </button>
                        </div>
                        {errors.confirmPassword && (
                          <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.confirmPassword}</p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4">
                        <button
                          type="submit"
                          disabled={loading}
                          className={`px-6 py-2.5 sm:py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors touch-manipulation flex items-center justify-center gap-2 text-sm sm:text-base ${
                            loading ? 'opacity-70 cursor-not-allowed' : ''
                          }`}
                        >
                          {loading ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                              Alterando...
                            </>
                          ) : (
                            <>
                              <Key className="w-4 h-4" />
                              Alterar Senha
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
