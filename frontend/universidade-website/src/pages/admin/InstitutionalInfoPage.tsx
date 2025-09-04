import { useState, useEffect } from 'react';
import { 
  Save, 
  RotateCcw, 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  Users, 
  Award, 
  BookOpen,
  Target,
  Eye,
  Heart,
  Globe,
  Clock,
  Plus,
  X,
  Settings
} from 'lucide-react';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';

interface InstitutionalInfo {
  id?: number;
  institution_name: string;
  institution_acronym: string;
  institution_subtitle: string;
  description: string;
  history: string;
  mission: string;
  vision: string;
  values: string[];
  contact: {
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    working_hours: string;
  };
  emails: {
    contact: string;
    admissions: string;
    admin: string;
  };
  social_media: {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
  };
  statistics: {
    total_students: string;
    total_teachers: string;
    total_courses: string;
    approval_rate: string;
  };
  site_config: {
    title: string;
    description: string;
    keywords: string;
  };
}

const InstitutionalInfoPage = () => {
  const [institutionalInfo, setInstitutionalInfo] = useState<InstitutionalInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newValue, setNewValue] = useState('');

  useEffect(() => {
    fetchInstitutionalInfo();
  }, []);

  const fetchInstitutionalInfo = async () => {
    try {
      setLoading(true);
      const data = await institutionalInfoService.getInstitutionalInfo();
      setInstitutionalInfo(data);
    } catch (error) {
      console.error('Erro ao carregar informações institucionais:', error);
      try {
        // Tentar criar informações padrão quando não existir
        const created = await institutionalInfoService.createInstitutionalInfo({});
        setInstitutionalInfo(created.data);
        setMessage({ type: 'success', text: 'Informações institucionais criadas com valores padrão.' });
        setTimeout(() => setMessage(null), 3000);
      } catch (createErr) {
        setMessage({ type: 'error', text: 'Erro ao carregar/criar informações institucionais' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!institutionalInfo) return;

    try {
      setSaving(true);
      await institutionalInfoService.updateInstitutionalInfo(institutionalInfo);
      setMessage({ type: 'success', text: 'Informações atualizadas com sucesso!' });
      
      // Limpar mensagem após 3 segundos
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setMessage({ type: 'error', text: 'Erro ao salvar informações' });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Tem certeza que deseja resetar para os valores padrão?')) return;

    try {
      setSaving(true);
      const data = await institutionalInfoService.resetInstitutionalInfo();
      setInstitutionalInfo(data.data);
      setMessage({ type: 'success', text: 'Informações resetadas para valores padrão!' });
      
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Erro ao resetar:', error);
      setMessage({ type: 'error', text: 'Erro ao resetar informações' });
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    if (!institutionalInfo) return;

    setInstitutionalInfo(prev => {
      if (!prev) return prev;

      const newInfo = { ...prev };
      
      // Navegar pelos campos aninhados
      const fieldParts = field.split('.');
      let current: any = newInfo;
      
      for (let i = 0; i < fieldParts.length - 1; i++) {
        current = current[fieldParts[i]];
      }
      
      current[fieldParts[fieldParts.length - 1]] = value;
      return newInfo;
    });
  };

  const addValue = () => {
    if (!newValue.trim() || !institutionalInfo) return;
    
    setInstitutionalInfo(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        values: [...prev.values, newValue.trim()]
      };
    });
    setNewValue('');
  };

  const removeValue = (index: number) => {
    if (!institutionalInfo) return;
    
    setInstitutionalInfo(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        values: prev.values.filter((_, i) => i !== index)
      };
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!institutionalInfo) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Erro ao carregar informações institucionais</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Informações Institucionais</h1>
              <p className="text-gray-600 mt-2">Gerencie as informações da instituição que aparecem no site</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleReset}
                disabled={saving}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Resetar
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Form */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Informações Básicas */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Building className="w-5 h-5" />
              Informações Básicas
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Instituição *
                </label>
                <input
                  type="text"
                  value={institutionalInfo.institution_name}
                  onChange={(e) => handleInputChange('institution_name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Liceu Politécnico SOS"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sigla/Acrónimo *
                </label>
                <input
                  type="text"
                  value={institutionalInfo.institution_acronym}
                  onChange={(e) => handleInputChange('institution_acronym', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: SOS"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subtítulo
                </label>
                <input
                  type="text"
                  value={institutionalInfo.institution_subtitle}
                  onChange={(e) => handleInputChange('institution_subtitle', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Sistema de Orientação e Suporte"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição
                </label>
                <textarea
                  value={institutionalInfo.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição breve da instituição"
                />
              </div>
            </div>
          </div>

          {/* Contacto */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Informações de Contacto
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Principal *
                </label>
                <input
                  type="email"
                  value={institutionalInfo.contact.email}
                  onChange={(e) => handleInputChange('contact.email', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="info@instituto.edu.gw"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone *
                </label>
                <input
                  type="text"
                  value={institutionalInfo.contact.phone}
                  onChange={(e) => handleInputChange('contact.phone', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="+245 123 456 789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Endereço *
                </label>
                <textarea
                  value={institutionalInfo.contact.address}
                  onChange={(e) => handleInputChange('contact.address', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Rua Principal, Bairro Central, Bissau, Guiné-Bissau"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    value={institutionalInfo.contact.city}
                    onChange={(e) => handleInputChange('contact.city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Bissau"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    País *
                  </label>
                  <input
                    type="text"
                    value={institutionalInfo.contact.country}
                    onChange={(e) => handleInputChange('contact.country', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Guiné-Bissau"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horário de Funcionamento *
                </label>
                <input
                  type="text"
                  value={institutionalInfo.contact.working_hours}
                  onChange={(e) => handleInputChange('contact.working_hours', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Seg-Sex: 8h-17h"
                />
              </div>
            </div>
          </div>

          {/* Missão e Visão */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Missão e Visão
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Missão
                </label>
                <textarea
                  value={institutionalInfo.mission}
                  onChange={(e) => handleInputChange('mission', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição da missão da instituição"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Visão
                </label>
                <textarea
                  value={institutionalInfo.vision}
                  onChange={(e) => handleInputChange('vision', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição da visão da instituição"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  História
                </label>
                <textarea
                  value={institutionalInfo.history}
                  onChange={(e) => handleInputChange('history', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="História da instituição"
                />
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Valores Institucionais
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Adicionar Valor
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addValue()}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Excelência"
                  />
                  <button
                    onClick={addValue}
                    className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Valores Atuais
                </label>
                <div className="space-y-2">
                  {institutionalInfo.values.map((value, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                      <span className="flex-1">{value}</span>
                      <button
                        onClick={() => removeValue(index)}
                        className="p-1 text-red-600 hover:bg-red-100 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {institutionalInfo.values.length === 0 && (
                    <p className="text-gray-500 text-sm">Nenhum valor adicionado</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Estatísticas
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total de Alunos
                </label>
                <input
                  type="text"
                  value={institutionalInfo.statistics.total_students}
                  onChange={(e) => handleInputChange('statistics.total_students', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="800+"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total de Professores
                </label>
                <input
                  type="text"
                  value={institutionalInfo.statistics.total_teachers}
                  onChange={(e) => handleInputChange('statistics.total_teachers', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="45+"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total de Cursos
                </label>
                <input
                  type="text"
                  value={institutionalInfo.statistics.total_courses}
                  onChange={(e) => handleInputChange('statistics.total_courses', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="4+"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Taxa de Aprovação
                </label>
                <input
                  type="text"
                  value={institutionalInfo.statistics.approval_rate}
                  onChange={(e) => handleInputChange('statistics.approval_rate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="98%"
                />
              </div>
            </div>
          </div>

          {/* Redes Sociais */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Redes Sociais
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="url"
                  value={institutionalInfo.social_media.facebook}
                  onChange={(e) => handleInputChange('social_media.facebook', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://facebook.com/instituto"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Instagram
                </label>
                <input
                  type="url"
                  value={institutionalInfo.social_media.instagram}
                  onChange={(e) => handleInputChange('social_media.instagram', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://instagram.com/instituto"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Twitter
                </label>
                <input
                  type="url"
                  value={institutionalInfo.social_media.twitter}
                  onChange={(e) => handleInputChange('social_media.twitter', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://twitter.com/instituto"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  LinkedIn
                </label>
                <input
                  type="url"
                  value={institutionalInfo.social_media.linkedin}
                  onChange={(e) => handleInputChange('social_media.linkedin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="https://linkedin.com/company/instituto"
                />
              </div>
            </div>
          </div>

          {/* Emails Específicos */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Emails Específicos
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de Contacto (Formulário)
                </label>
                <input
                  type="email"
                  value={institutionalInfo.emails.contact}
                  onChange={(e) => handleInputChange('emails.contact', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="contacto@instituto.edu.gw"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de Admissões
                </label>
                <input
                  type="email"
                  value={institutionalInfo.emails.admissions || ''}
                  onChange={(e) => handleInputChange('emails.admissions', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="admissoes@instituto.edu.gw"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email do Administrador
                </label>
                <input
                  type="email"
                  value={institutionalInfo.emails.admin || ''}
                  onChange={(e) => handleInputChange('emails.admin', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="admin@instituto.edu.gw"
                />
              </div>
            </div>
          </div>

          {/* Configurações do Site */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configurações do Site
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título do Site
                </label>
                <input
                  type="text"
                  value={institutionalInfo.site_config.title}
                  onChange={(e) => handleInputChange('site_config.title', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Liceu Politécnico SOS"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição (SEO)
                </label>
                <textarea
                  value={institutionalInfo.site_config.description || ''}
                  onChange={(e) => handleInputChange('site_config.description', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição do site para motores de busca"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Palavras-chave (SEO)
                </label>
                <input
                  type="text"
                  value={institutionalInfo.site_config.keywords || ''}
                  onChange={(e) => handleInputChange('site_config.keywords', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="educação, liceu, cursos, admissão"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstitutionalInfoPage; 