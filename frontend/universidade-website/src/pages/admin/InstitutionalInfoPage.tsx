import { useState, useEffect, useRef } from 'react';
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
  Settings,
  UserCircle2,
  Edit2,
  Trash2
} from 'lucide-react';
import { institutionalInfoService, SupportContact } from '../../lib/api/institutionalInfoService';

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
  support_contacts?: SupportContact[];
}

const InstitutionalInfoPage = () => {
  const [institutionalInfo, setInstitutionalInfo] = useState<InstitutionalInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [newValue, setNewValue] = useState('');
  const [editingContactIndex, setEditingContactIndex] = useState<number | null>(null);
  const [contactsSaving, setContactsSaving] = useState(false);
  const [newContact, setNewContact] = useState<SupportContact>({
    name: '',
    role: '',
    email: '',
    phone: '',
    availability: ''
  });
  const messageTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    fetchInstitutionalInfo();
  }, []);

  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        window.clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    if (messageTimeoutRef.current) {
      window.clearTimeout(messageTimeoutRef.current);
    }
    messageTimeoutRef.current = window.setTimeout(() => {
      setMessage(null);
      messageTimeoutRef.current = null;
    }, 3000);
  };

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
        showMessage('success', 'Informações institucionais criadas com valores padrão.');
      } catch (createErr) {
        showMessage('error', 'Erro ao carregar/criar informações institucionais');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!institutionalInfo) return;

    try {
      setSaving(true);
      const response = await institutionalInfoService.updateInstitutionalInfo(institutionalInfo);
      if (response?.data) {
        setInstitutionalInfo(response.data);
      }
      showMessage('success', 'Informações atualizadas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar:', error);
      showMessage('error', 'Erro ao salvar informações');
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
      showMessage('success', 'Informações resetadas para valores padrão!');
    } catch (error) {
      console.error('Erro ao resetar:', error);
      showMessage('error', 'Erro ao resetar informações');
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

  const persistSupportContacts = async (updatedContacts: SupportContact[], successText: string) => {
    try {
      setContactsSaving(true);
      
      // Validar dados antes de enviar
      const validContacts = updatedContacts.map(contact => ({
        name: contact.name?.trim() || '',
        role: contact.role?.trim() || '',
        email: contact.email?.trim() || '',
        phone: contact.phone?.trim() || '',
        availability: contact.availability?.trim() || ''
      })).filter(contact => contact.name && contact.role); // Remover contatos inválidos
      
      let response;
      try {
        response = await institutionalInfoService.updateInstitutionalInfo({ support_contacts: validContacts });
      } catch (updateError: any) {
        // Se der 404, tentar criar primeiro
        if (updateError?.response?.status === 404) {
          console.log('ℹ️ Registro não encontrado, criando informações padrão primeiro...');
          await institutionalInfoService.createInstitutionalInfo({});
          // Tentar atualizar novamente
          response = await institutionalInfoService.updateInstitutionalInfo({ support_contacts: validContacts });
        } else {
          throw updateError;
        }
      }
      
      if (response?.data) {
        // Atualizar com dados do servidor para garantir sincronização
        setInstitutionalInfo(response.data);
        console.log('✅ Contatos de apoio atualizados com sucesso:', response.data.support_contacts);
      } else if (institutionalInfo) {
        // Fallback: atualizar localmente se resposta não tiver data
        setInstitutionalInfo(prev => prev ? { ...prev, support_contacts: validContacts } : prev);
        console.warn('⚠️ Resposta do servidor não contém data, atualizando localmente');
      }
      
      showMessage('success', successText);
    } catch (error: any) {
      console.error('❌ Erro ao atualizar contatos de apoio:', error);
      const errorMessage = error?.response?.data?.message || error?.message || 'Erro desconhecido';
      showMessage('error', `Erro ao atualizar contatos: ${errorMessage}`);
    } finally {
      setContactsSaving(false);
    }
  };

  const addSupportContact = async () => {
    if (!institutionalInfo || !newContact.name.trim() || !newContact.role.trim()) return;
    
    const contacts = institutionalInfo.support_contacts || [];
    await persistSupportContacts([...contacts, { ...newContact }], 'Contato adicionado com sucesso!');
    
    setNewContact({
      name: '',
      role: '',
      email: '',
      phone: '',
      availability: ''
    });
  };

  const editSupportContact = (index: number) => {
    if (!institutionalInfo || !institutionalInfo.support_contacts) return;
    const contact = institutionalInfo.support_contacts[index];
    setNewContact({ ...contact });
    setEditingContactIndex(index);
  };

  const updateSupportContact = async () => {
    if (!institutionalInfo || editingContactIndex === null || !institutionalInfo.support_contacts) return;
    
    const contacts = [...institutionalInfo.support_contacts];
    contacts[editingContactIndex] = { ...newContact };
    await persistSupportContacts(contacts, 'Contato atualizado com sucesso!');
    
    setNewContact({
      name: '',
      role: '',
      email: '',
      phone: '',
      availability: ''
    });
    setEditingContactIndex(null);
  };

  const removeSupportContact = async (index: number) => {
    if (!institutionalInfo || !institutionalInfo.support_contacts) return;
    
    const contacts = institutionalInfo.support_contacts.filter((_, i) => i !== index);
    await persistSupportContacts(contacts, 'Contato removido com sucesso!');
  };

  const cancelEditContact = () => {
    setNewContact({
      name: '',
      role: '',
      email: '',
      phone: '',
      availability: ''
    });
    setEditingContactIndex(null);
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
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="container mx-auto px-3 sm:px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-4 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Informações Institucionais</h1>
              <p className="text-gray-600 mt-1 sm:mt-2 text-sm sm:text-base">Gerencie as informações da instituição que aparecem no site</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
              <button
                onClick={handleReset}
                disabled={saving}
                className="px-4 py-2.5 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base touch-manipulation"
              >
                <RotateCcw className="w-4 h-4" />
                Resetar
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base touch-manipulation"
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
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Informações Básicas */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Building className="w-5 h-5" />
              Informações Básicas
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Instituição *
                </label>
                <input
                  type="text"
                  value={institutionalInfo.institution_name}
                  onChange={(e) => handleInputChange('institution_name', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
                  placeholder="Descrição breve da instituição"
                />
              </div>
            </div>
          </div>

          {/* Contacto */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Informações de Contacto
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email Principal *
                </label>
                <input
                  type="email"
                  value={institutionalInfo.contact.email}
                  onChange={(e) => handleInputChange('contact.email', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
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
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                    className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                  placeholder="Seg-Sex: 8h-17h"
                />
              </div>
            </div>
          </div>

          {/* Missão e Visão */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Missão e Visão
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Missão
                </label>
                <textarea
                  value={institutionalInfo.mission}
                  onChange={(e) => handleInputChange('mission', e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
                  placeholder="História da instituição"
                />
              </div>
            </div>
          </div>

          {/* Valores */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Valores Institucionais
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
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
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Estatísticas
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Total de Alunos
                </label>
                <input
                  type="text"
                  value={institutionalInfo.statistics.total_students}
                  onChange={(e) => handleInputChange('statistics.total_students', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                  placeholder="98%"
                />
              </div>
            </div>
          </div>

          {/* Redes Sociais */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Redes Sociais
            </h2>
            
            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facebook
                </label>
                <input
                  type="url"
                  value={institutionalInfo.social_media.facebook}
                  onChange={(e) => handleInputChange('social_media.facebook', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                  placeholder="https://linkedin.com/company/instituto"
                />
              </div>
            </div>
          </div>

          {/* Emails Específicos */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Emails Específicos
            </h2>

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email de Contacto (Formulário)
                </label>
                <input
                  type="email"
                  value={institutionalInfo.emails.contact}
                  onChange={(e) => handleInputChange('emails.contact', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                  placeholder="admin@instituto.edu.gw"
                />
              </div>
            </div>
          </div>

          {/* Configurações do Site */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Configurações do Site
            </h2>

            <div className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título do Site
                </label>
                <input
                  type="text"
                  value={institutionalInfo.site_config.title}
                  onChange={(e) => handleInputChange('site_config.title', e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation resize-y"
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
                  className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                  placeholder="educação, liceu, cursos, admissão"
                />
              </div>
            </div>
          </div>

          {/* Equipa de Apoio */}
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 lg:col-span-2">
            <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 flex items-center gap-2">
              <UserCircle2 className="w-5 h-5" />
              Equipa de Apoio
            </h2>
            
            <div className="space-y-4 sm:space-y-6">
              {/* Formulário para adicionar/editar contato */}
              <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-200">
                <h3 className="text-base sm:text-lg font-medium mb-3 sm:mb-4">
                  {editingContactIndex !== null ? 'Editar Contato' : 'Adicionar Novo Contato'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={newContact.name}
                      onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                      placeholder="Ex: Maria Fernandes"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Cargo/Função *
                    </label>
                    <input
                      type="text"
                      value={newContact.role}
                      onChange={(e) => setNewContact({ ...newContact, role: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                      placeholder="Ex: Coordenadora Pedagógica"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={newContact.email || ''}
                      onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                      placeholder="pedagogia@instituto.edu.gw"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Telefone
                    </label>
                    <input
                      type="tel"
                      value={newContact.phone || ''}
                      onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                      placeholder="+245 912 345 678"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
                      Disponibilidade/Horário
                    </label>
                    <input
                      type="text"
                      value={newContact.availability || ''}
                      onChange={(e) => setNewContact({ ...newContact, availability: e.target.value })}
                      className="w-full px-3 py-2.5 sm:py-2 text-base sm:text-sm border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent touch-manipulation"
                      placeholder="Seg-Sex, 09h-16h"
                    />
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-2 mt-4">
                  {editingContactIndex !== null ? (
                    <>
                      <button
                        onClick={updateSupportContact}
                        disabled={
                          contactsSaving ||
                          !newContact.name.trim() ||
                          !newContact.role.trim()
                        }
                        className={`px-4 py-2.5 sm:py-2 rounded-md flex items-center justify-center gap-2 text-sm sm:text-base touch-manipulation text-white ${
                          contactsSaving
                            ? 'bg-blue-400 cursor-not-allowed opacity-70'
                            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                        }`}
                      >
                        <Save className="w-4 h-4" />
                        {contactsSaving ? 'A atualizar...' : 'Salvar Alterações'}
                      </button>
                      <button
                        onClick={cancelEditContact}
                        disabled={contactsSaving}
                        className={`px-4 py-2.5 sm:py-2 rounded-md text-white text-sm sm:text-base touch-manipulation ${
                          contactsSaving
                            ? 'bg-gray-400 cursor-not-allowed opacity-70'
                            : 'bg-gray-500 hover:bg-gray-600 active:bg-gray-700'
                        }`}
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={addSupportContact}
                      disabled={
                        contactsSaving ||
                        !newContact.name.trim() ||
                        !newContact.role.trim()
                      }
                      className="px-4 py-2.5 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 active:bg-green-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm sm:text-base touch-manipulation"
                    >
                      <Plus className="w-4 h-4" />
                      {contactsSaving ? 'A guardar...' : 'Adicionar Contato'}
                    </button>
                  )}
                </div>
              </div>

              {/* Lista de contatos existentes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Contatos Cadastrados ({institutionalInfo.support_contacts?.length || 0})
                </label>
                {institutionalInfo.support_contacts && institutionalInfo.support_contacts.length > 0 ? (
                  <div className="space-y-3">
                    {institutionalInfo.support_contacts.map((contact, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-3 sm:p-4 bg-white hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 sm:gap-3 mb-2">
                              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                <UserCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">{contact.name}</h4>
                                <p className="text-xs sm:text-sm text-blue-600 truncate">{contact.role}</p>
                              </div>
                            </div>
                            <div className="ml-0 sm:ml-12 space-y-1.5 sm:space-y-1 text-xs sm:text-sm text-gray-600">
                              {contact.email && (
                                <div className="flex items-center gap-2">
                                  <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <a href={`mailto:${contact.email}`} className="text-blue-600 hover:underline break-all">{contact.email}</a>
                                </div>
                              )}
                              {contact.phone && (
                                <div className="flex items-center gap-2">
                                  <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <a href={`tel:${contact.phone}`} className="text-blue-600 hover:underline">{contact.phone}</a>
                                </div>
                              )}
                              {contact.availability && (
                                <div className="flex items-center gap-2">
                                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                                  <span>{contact.availability}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col sm:flex-row gap-2 sm:gap-2 flex-shrink-0">
                            <button
                              onClick={() => editSupportContact(index)}
                              disabled={contactsSaving}
                              className={`p-2.5 sm:p-2 text-blue-600 rounded-md transition-colors touch-manipulation ${
                                contactsSaving
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-blue-50 active:bg-blue-100'
                              }`}
                              title="Editar"
                              aria-label="Editar contato"
                            >
                              <Edit2 className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            <button
                              onClick={async () => {
                                if (contactsSaving) return;
                                if (confirm(`Tem certeza que deseja remover ${contact.name}?`)) {
                                  await removeSupportContact(index);
                                }
                              }}
                              disabled={contactsSaving}
                              className={`p-2.5 sm:p-2 text-red-600 rounded-md transition-colors touch-manipulation ${
                                contactsSaving
                                  ? 'opacity-50 cursor-not-allowed'
                                  : 'hover:bg-red-50 active:bg-red-100'
                              }`}
                              title="Remover"
                              aria-label="Remover contato"
                            >
                              <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-xs sm:text-sm py-4 text-center bg-gray-50 rounded-lg border border-gray-200">
                    Nenhum contato cadastrado. Adicione contatos acima.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InstitutionalInfoPage; 