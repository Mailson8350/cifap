import React, { useState, useEffect } from 'react';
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
  Wifi
} from 'lucide-react';

const ProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [profileData, setProfileData] = useState<UserProfile | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  // Carregar dados do usuário
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        
        // Buscar usuário atual
        const currentUser = await userService.getCurrentUser();
        if (!currentUser) {
          console.error('Usuário não encontrado');
          return;
        }

        // Buscar dados completos do perfil
        const profile = await userService.getUserProfile(currentUser.id);
        if (profile) {
          setProfileData(profile);
        }

        // Buscar estatísticas do usuário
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

    // Validações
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
        // Atualizar dados locais
        setProfileData(prev => prev ? { ...prev, ...updatedUser } : null);
        setIsEditing(false);
        setSuccessMessage('Perfil atualizado com sucesso!');
        
        // Recarregar estatísticas após atualização
        const stats = await userService.getUserStats(profileData.id);
        if (stats) {
          setUserStats(stats);
        }
        
        // Limpar mensagem de sucesso após 3 segundos
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error: any) {
      setErrors({ submit: error.response?.data?.error || 'Erro ao atualizar perfil' });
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
    const roleConfig = {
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
      <span className={`inline-flex items-center gap-2 px-3 py-1 text-sm font-semibold rounded-full border ${config.color}`}>
        <IconComponent className="w-4 h-4" />
        {config.text}
      </span>
    );
  };

  if (loading && !profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando perfil...</p>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-gray-600">Erro ao carregar dados do perfil</p>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-100">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Perfil do Administrador</h1>
                <p className="text-gray-600 mt-2">Gerencie suas informações pessoais</p>
              </div>
              <div className="flex space-x-3 mt-4 sm:mt-0">
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="px-4 py-2 bg-gray-200 text-gray-800 font-semibold rounded-lg hover:bg-gray-300 transition duration-300 flex items-center"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300 flex items-center"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sair
                </button>
              </div>
            </div>
          </div>

          {/* Mensagens de Feedback */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center">
              <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <div className="grid lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 sticky top-6">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-3xl text-white font-bold">
                      {profileData.nome.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">{profileData.nome}</h2>
                  <div className="mb-2">{getRoleBadge(profileData.cargo)}</div>
                  <p className="text-sm text-gray-500">{profileData.cargo}</p>
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex items-center text-gray-600 text-sm">
                    <Mail className="w-4 h-4 mr-3" />
                    <span className="truncate">{profileData.email}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <Phone className="w-4 h-4 mr-3" />
                    <span>{profileData.phone}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <MapPin className="w-4 h-4 mr-3" />
                    <span>{profileData.location}</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <Globe className="w-4 h-4 mr-3" />
                    <span className="truncate">{profileData.website}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <div className="text-xs text-gray-500 space-y-1">
                    <p>Último login: {profileData.ultimo_acesso ? formatDate(profileData.ultimo_acesso) : 'Nunca'}</p>
                    <p>Membro desde: {profileData.data_criacao ? new Date(profileData.data_criacao).toLocaleDateString('pt-BR') : 'Data não disponível'}</p>
                    {userStats && (
                      <p>Idade da conta: {userStats.accountAge} dias</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-6">
              {/* Tabs */}
              <div className="bg-white rounded-xl shadow-md border border-gray-100">
                <div className="border-b border-gray-200">
                  <nav className="flex space-x-8 px-6">
                    <button
                      onClick={() => setActiveTab('overview')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'overview'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Visão Geral
                    </button>
                    <button
                      onClick={() => setActiveTab('profile')}
                      className={`py-4 px-1 border-b-2 font-medium text-sm ${
                        activeTab === 'profile'
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      Perfil
                    </button>
                  </nav>
                </div>

                <div className="p-6">
                  {/* Tab: Overview */}
                  {activeTab === 'overview' && (
                    <div className="space-y-6">
                      {/* Stats Cards */}
                      {userStats && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm opacity-90">Total de Logins</p>
                                <p className="text-2xl font-bold">{userStats.totalLogins}</p>
                              </div>
                              <TrendingUp className="w-8 h-8 opacity-80" />
                            </div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm opacity-90">Sessões Ativas</p>
                                <p className="text-2xl font-bold">{userStats.sessionsActive}</p>
                              </div>
                              <Wifi className="w-8 h-8 opacity-80" />
                            </div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm opacity-90">Atualizações</p>
                                <p className="text-2xl font-bold">{userStats.profileUpdates}</p>
                              </div>
                              <Edit className="w-8 h-8 opacity-80" />
                            </div>
                          </div>
                          
                          <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm opacity-90">Último Login</p>
                                <p className="text-sm font-semibold">{formatDate(userStats.lastLogin)}</p>
                              </div>
                              <Clock className="w-8 h-8 opacity-80" />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Quick Actions */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Ações Rápidas</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <button
                            onClick={() => setActiveTab('profile')}
                            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                          >
                            <Edit className="w-6 h-6 text-blue-600 mb-2" />
                            <h4 className="font-semibold text-gray-900">Editar Perfil</h4>
                            <p className="text-sm text-gray-600">Atualize suas informações pessoais</p>
                          </button>
                          
                          <button
                            onClick={() => navigate('/admin/dashboard')}
                            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                          >
                            <Activity className="w-6 h-6 text-green-600 mb-2" />
                            <h4 className="font-semibold text-gray-900">Ir para Dashboard</h4>
                            <p className="text-sm text-gray-600">Acesse o painel principal</p>
                          </button>
                        </div>
                      </div>

                      {/* Account Info */}
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações da Conta</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-gray-600">Nome</p>
                              <p className="font-medium text-gray-900">{profileData.nome}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Email</p>
                              <p className="font-medium text-gray-900">{profileData.email}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Cargo</p>
                              <p className="font-medium text-gray-900">{profileData.cargo || 'Não definido'}</p>
                            </div>
                            <div>
                              <p className="text-sm text-gray-600">Status</p>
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
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-gray-900">Informações Pessoais</h3>
                        <button
                          onClick={() => {
                            setIsEditing(!isEditing);
                            setErrors({});
                            setSuccessMessage('');
                          }}
                          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300 flex items-center"
                        >
                          {isEditing ? <X className="w-4 h-4 mr-2" /> : <Edit className="w-4 h-4 mr-2" />}
                          {isEditing ? 'Cancelar' : 'Editar'}
                        </button>
                      </div>

                      {errors.submit && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 flex items-center">
                          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
                          <span>{errors.submit}</span>
                        </div>
                      )}

                      <form onSubmit={handleProfileUpdate}>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Nome Completo</label>
                            <input
                              type="text"
                              value={profileData.nome}
                              onChange={(e) => setProfileData({...profileData, nome: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              } ${
                                errors.nome ? 'border-red-300' : 'border-gray-300'
                              }`}
                              required
                            />
                            {errors.nome && (
                              <p className="text-red-500 text-sm mt-1">{errors.nome}</p>
                            )}
                          </div>
                          
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Email</label>
                            <input
                              type="email"
                              value={profileData.email}
                              onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              } ${
                                errors.email ? 'border-red-300' : 'border-gray-300'
                              }`}
                              required
                            />
                            {errors.email && (
                              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                            )}
                          </div>
                          
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Telefone</label>
                            <input
                              type="tel"
                              value={profileData.phone || ''}
                              onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>
                          
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Cargo</label>
                            <input
                              type="text"
                              value={profileData.cargo || ''}
                              onChange={(e) => setProfileData({...profileData, cargo: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Localização</label>
                            <input
                              type="text"
                              value={profileData.location || ''}
                              onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>

                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Website</label>
                            <input
                              type="url"
                              value={profileData.website || ''}
                              onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                              disabled={!isEditing}
                              className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                                !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                              }`}
                            />
                          </div>
                        </div>

                        <div className="mt-6">
                          <label className="block text-gray-700 font-medium mb-2">Biografia</label>
                          <textarea
                            value={profileData.bio || ''}
                            onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                            disabled={!isEditing}
                            rows={4}
                            className={`w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                              !isEditing ? 'bg-gray-50 cursor-not-allowed' : ''
                            }`}
                          />
                        </div>

                        {isEditing && (
                          <div className="mt-6 flex justify-end">
                            <button
                              type="submit"
                              disabled={loading}
                              className={`px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition duration-300 flex items-center ${
                                loading ? 'opacity-70 cursor-not-allowed' : ''
                              }`}
                            >
                              {loading ? (
                                <>
                                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                  Salvando...
                                </>
                              ) : (
                                <>
                                  <Save className="w-4 h-4 mr-2" />
                                  Salvar Alterações
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage; 