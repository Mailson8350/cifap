import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Palette, Upload, Trash2 } from 'lucide-react';
import { themeService } from '../../lib/api/themeService';
import { emailService } from '../../lib/api/emailService';
import { getBackendOrigin } from '../../lib/utils';

interface AppearanceConfig {
  theme: {
    primaryColor: string;
    secondaryColor: string;
    logo?: string;
    accentColor?: string;
    surfaceColor?: string;
    textPrimary?: string;
    textSecondary?: string;
  };
}

interface EmailConfigForm {
  smtp_server: string;
  smtp_port: number;
  sender_email: string;
  sender_password: string;
  sender_name: string;
}

const SettingsPage = () => {
  const navigate = useNavigate();
  const [config, setConfig] = useState<AppearanceConfig>({
    theme: {
      primaryColor: '#1e40af',
      secondaryColor: '#7c3aed',
      logo: '/logo.png',
      accentColor: '#f59e0b',
      surfaceColor: '#ffffff',
      textPrimary: '#111827',
      textSecondary: '#6b7280'
    }
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activeTab] = useState('appearance');
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoUploadStatus, setLogoUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [emailConfig, setEmailConfig] = useState<EmailConfigForm>({
    smtp_server: 'smtp.gmail.com',
    smtp_port: 587,
    sender_email: '',
    sender_password: '',
    sender_name: 'Instituição'
  });
  
  const applyThemeToDocument = (primary: string, secondary: string) => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', primary);
    root.style.setProperty('--brand-secondary', secondary);
    if (config.theme.accentColor && config.theme.accentColor !== '') root.style.setProperty('--brand-accent', config.theme.accentColor);
    if (config.theme.surfaceColor && config.theme.surfaceColor !== '') root.style.setProperty('--brand-surface', config.theme.surfaceColor);
    if (config.theme.textPrimary && config.theme.textPrimary !== '') root.style.setProperty('--text-primary', config.theme.textPrimary);
    if (config.theme.textSecondary && config.theme.textSecondary !== '') root.style.setProperty('--text-secondary', config.theme.textSecondary);
  };

  useEffect(() => {
    const loadTheme = async () => {
      try {
        setLoading(true);
        const data = await themeService.getTheme();
        if (data?.theme) {
          // Garantir que todos os campos tenham valores válidos
          const themeData = {
            primaryColor: data.theme.primaryColor || config.theme.primaryColor,
            secondaryColor: data.theme.secondaryColor || config.theme.secondaryColor,
            logo: data.theme.logo || config.theme.logo,
            accentColor: data.theme.accentColor || config.theme.accentColor,
            surfaceColor: data.theme.surfaceColor || config.theme.surfaceColor,
            textPrimary: data.theme.textPrimary || config.theme.textPrimary,
            textSecondary: data.theme.textSecondary || config.theme.textSecondary
          };
          setConfig({ theme: themeData });
          setLogoPreview(themeData.logo || null);
          applyThemeToDocument(themeData.primaryColor, themeData.secondaryColor);
        } else {
          applyThemeToDocument(config.theme.primaryColor, config.theme.secondaryColor);
          setLogoPreview(config.theme.logo || null);
        }
      } catch (e) {
        applyThemeToDocument(config.theme.primaryColor, config.theme.secondaryColor);
        setLogoPreview(config.theme.logo || null);
      } finally {
        setLoading(false);
      }
    };
    loadTheme();
    const loadEmail = async () => {
      try {
        const data = await emailService.getSettings();
        setEmailConfig(prev => ({
          ...prev,
          smtp_server: data.smtp_server || prev.smtp_server,
          smtp_port: data.smtp_port || prev.smtp_port,
          sender_email: data.sender_email || prev.sender_email,
          sender_name: data.sender_name || prev.sender_name
        }));
      } catch {}
    };
    loadEmail();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    if (name.startsWith('theme.')) {
      const themeProp = name.split('.')[1];
      setConfig(prev => ({
        ...prev,
        theme: {
          ...prev.theme,
          [themeProp]: value
        }
      }));
      // Aplicação imediata das cores
      const nextPrimary = themeProp === 'primaryColor' ? value : config.theme.primaryColor;
      const nextSecondary = themeProp === 'secondaryColor' ? value : config.theme.secondaryColor;
      applyThemeToDocument(nextPrimary, nextSecondary);
    } else {
      setConfig(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const resolveLogoUrl = (logo?: string | null) => {
    if (!logo) return null;
    if (/^https?:\/\//i.test(logo) || logo.startsWith('data:')) {
      return logo;
    }
    const normalized = logo.startsWith('/') ? logo : `/${logo}`;
    return `${getBackendOrigin()}${normalized}`;
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEmailConfig(prev => ({
      ...prev,
      [name]: name === 'smtp_port' ? Number(value) : value
    } as EmailConfigForm));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      // Persistir no backend
      await themeService.updateTheme({ theme: { ...config.theme } });
      await emailService.updateSettings(emailConfig);
      setSuccess('Configurações salvas com sucesso!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      setError('Não foi possível salvar as configurações. Por favor, tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let tempUrl: string | null = null;
    setLogoUploading(true);
    setLogoUploadStatus('idle');
    setError(null);

    try {
      tempUrl = URL.createObjectURL(file);
      setLogoPreview(tempUrl);

      const res = await themeService.uploadLogo(file);
      const uploadedLogo =
        res?.data?.theme?.logo ||
        (res as any)?.theme?.logo ||
        (res as any)?.logo ||
        null;

      if (!uploadedLogo) {
        throw new Error('Logo não retornado pelo servidor.');
      }

      setConfig(prev => ({
        ...prev,
        theme: { ...prev.theme, logo: uploadedLogo }
      }));
      setLogoPreview(uploadedLogo);
      setLogoUploadStatus('success');
      setTimeout(() => setLogoUploadStatus('idle'), 2500);
    } catch (err) {
      setLogoUploadStatus('error');
      setError('Falha ao enviar o logo. Tente novamente.');
      setLogoPreview(config.theme.logo || null);
    } finally {
      if (tempUrl) {
        URL.revokeObjectURL(tempUrl);
      }
      setLogoUploading(false);
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  if (loading || !config) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="space-y-6">
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Configurações do Sistema</h1>
              <p className="text-gray-600 mt-2">Gerencie as configurações gerais do site e sistema</p>
            </div>

            {/* Mensagens de Feedback */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <span>{error}</span>
              </div>
            )}
            
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
                <span>{success}</span>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-md border border-gray-100">
              <div className="border-b border-gray-200 px-6 py-3 flex items-center">
                <Palette className="w-4 h-4 inline mr-2 text-blue-600" />
                <span className="font-medium text-sm text-gray-700">Aparência</span>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="p-6">
                  {/* Tab: Appearance */}
                  {activeTab === 'appearance' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cores do Tema</h3>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Cor Primária</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.primaryColor"
                                value={config.theme.primaryColor}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.primaryColor"
                                value={config.theme.primaryColor}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Cor Secundária</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.secondaryColor"
                                value={config.theme.secondaryColor}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.secondaryColor"
                                value={config.theme.secondaryColor}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Logo</h3>
                        <div className="flex items-center space-x-6">
                          {(logoPreview || config.theme.logo) ? (
                            <div className="relative w-32 h-32 border-2 border-gray-300 rounded-lg flex items-center justify-center overflow-hidden bg-gray-50">
                              {logoUploading && (
                                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                </div>
                              )}
                              <img
                                src={resolveLogoUrl(logoPreview || config.theme.logo) || ''}
                                alt="Logo"
                                className="max-w-full max-h-full object-contain"
                              />
                            </div>
                          ) : (
                            <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-sm text-center px-3">
                              Pré-visualização do logo
                            </div>
                          )}
                          <div className="flex-1">
                            <label className="block text-gray-700 font-medium mb-2">Upload do Logo</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="hidden"
                                id="logo-upload"
                              />
                              <label
                                htmlFor="logo-upload"
                                className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300 cursor-pointer flex items-center"
                              >
                                <Upload className="w-4 h-4 mr-2" />
                                Escolher Arquivo
                              </label>
                              {(config.theme.logo || logoPreview) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConfig(prev => ({
                                      ...prev,
                                      theme: { ...prev.theme, logo: undefined }
                                    }));
                                    setLogoPreview(null);
                                  }}
                                  className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition duration-300 flex items-center"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Remover
                                </button>
                              )}
                            </div>
                            {logoUploadStatus === 'success' && (
                              <p className="text-sm text-green-600 mt-2">Logo atualizado com sucesso.</p>
                            )}
                            {logoUploadStatus === 'error' && (
                              <p className="text-sm text-red-600 mt-2">Falha ao carregar o logo.</p>
                            )}
                            <p className="text-sm text-gray-500 mt-2">
                              Formatos aceitos: PNG, JPG, SVG. Tamanho máximo: 2MB
                            </p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Cores Avançadas</h3>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Cor de Acento</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.accentColor"
                                value={config.theme.accentColor}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.accentColor"
                                value={config.theme.accentColor}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Cor de Superfície</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.surfaceColor"
                                value={config.theme.surfaceColor}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.surfaceColor"
                                value={config.theme.surfaceColor}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Texto Primário</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.textPrimary"
                                value={config.theme.textPrimary}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.textPrimary"
                                value={config.theme.textPrimary}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Texto Secundário</label>
                            <div className="flex items-center space-x-3">
                              <input
                                type="color"
                                name="theme.textSecondary"
                                value={config.theme.textSecondary}
                                onChange={handleInputChange}
                                className="w-16 h-10 border border-gray-300 rounded-lg cursor-pointer"
                              />
                              <input
                                type="text"
                                name="theme.textSecondary"
                                value={config.theme.textSecondary}
                                onChange={handleInputChange}
                                className="flex-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurações de Email (SMTP)</h3>
                        <div className="grid md:grid-cols-2 gap-6">
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Servidor SMTP</label>
                            <input
                              type="text"
                              name="smtp_server"
                              value={emailConfig.smtp_server}
                              onChange={handleEmailChange}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Porta</label>
                            <input
                              type="number"
                              name="smtp_port"
                              value={emailConfig.smtp_port}
                              onChange={handleEmailChange}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Email Remetente</label>
                            <input
                              type="email"
                              name="sender_email"
                              value={emailConfig.sender_email}
                              onChange={handleEmailChange}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-700 font-medium mb-2">Senha de Aplicativo</label>
                            <input
                              type="password"
                              name="sender_password"
                              value={emailConfig.sender_password}
                              onChange={handleEmailChange}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="• • • • • • • •"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-gray-700 font-medium mb-2">Nome do Remetente</label>
                            <input
                              type="text"
                              name="sender_name"
                              value={emailConfig.sender_name}
                              onChange={handleEmailChange}
                              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </div>
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={async () => {
                              setSaving(true);
                              try {
                                const result = await emailService.testConnection();
                                setSuccess(result.message || 'Conexão testada.');
                                setTimeout(() => setSuccess(null), 3000);
                              } catch (err: any) {
                                setError(err?.message || 'Falha ao testar conexão SMTP');
                              } finally {
                                setSaving(false);
                              }
                            }}
                            className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
                          >
                            Testar Conexão SMTP
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                </div>

                {/* Footer com botões */}
                <div className="border-t border-gray-200 px-6 py-4 bg-gray-50 rounded-b-xl">
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => navigate('/admin/dashboard')}
                      className="px-6 py-2 bg-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-400 transition duration-300"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className={`px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300 flex items-center ${
                        saving ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                    >
                      {saving ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Salvando...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-2" />
                          Salvar Configurações
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
