import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { eventService, Event as BackendEvent, CreateEventData, UpdateEventData } from '../../lib/api/eventService';
import { 
  Save, 
  X, 
  Calendar, 
  MapPin, 
  FileText, 
  Image, 
  UploadCloud,
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { uploadAnyImage } from '../../lib/api/galleryService';
import { resolveMediaUrl } from '../../lib/utils';

const EventFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  
  const [formData, setFormData] = useState<CreateEventData>({
    titulo: '',
    descricao: '',
    data_inicio: '',
    data_fim: '',
    local: '',
    imagem_url: '',
    organizador_id: undefined,
    status: 'agendado'
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchEventDetails(parseInt(id, 10));
    }
  }, [isEditing, id]);

  const fetchEventDetails = async (eventId: number) => {
    try {
      setLoading(true);
      const event = await eventService.getEventById(eventId);
      if (event) {
        setFormData({
          titulo: event.titulo,
          descricao: event.descricao,
          data_inicio: event.data_inicio,
          data_fim: event.data_fim || '',
          local: event.local || '',
          imagem_url: event.imagem_url || '',
          organizador_id: event.organizador_id,
          status: event.status
        });
      } else {
        alert('Evento não encontrado');
        navigate('/admin/eventos');
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes do evento:', error);
      alert('Ocorreu um erro ao carregar os detalhes do evento');
      navigate('/admin/eventos');
    } finally {
      setLoading(false);
    }
  };
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      setUploadingImage(true);
      const url = await uploadAnyImage(file);
      if (url) {
        setFormData(prev => ({ ...prev, imagem_url: url }));
      } else {
        alert('Falha ao enviar a imagem. Tente novamente.');
      }
    } catch (err: any) {
      alert(err?.message || 'Erro ao enviar a imagem');
    } finally {
      setUploadingImage(false);
      input.value = '';
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));

    // Limpar erro do campo quando o usuário começa a digitar
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.titulo.trim()) {
      newErrors.titulo = 'O título do evento é obrigatório';
    } else if (formData.titulo.trim().length < 3) {
      newErrors.titulo = 'O título deve ter pelo menos 3 caracteres';
    }
    
    if (!formData.descricao.trim()) {
      newErrors.descricao = 'A descrição do evento é obrigatória';
    } else if (formData.descricao.trim().length < 10) {
      newErrors.descricao = 'A descrição deve ter pelo menos 10 caracteres';
    }
    
    if (!formData.data_inicio) {
      newErrors.data_inicio = 'A data de início é obrigatória';
    } else {
      const startDate = new Date(formData.data_inicio);
      const now = new Date();
      if (startDate < now) {
        newErrors.data_inicio = 'A data de início não pode ser no passado';
      }
    }
    
    if (formData.data_fim) {
      const startDate = new Date(formData.data_inicio);
      const endDate = new Date(formData.data_fim);
      if (endDate <= startDate) {
        newErrors.data_fim = 'A data de fim deve ser posterior à data de início';
      }
    }
    
    if (formData.local && formData.local.trim().length < 3) {
      newErrors.local = 'O local deve ter pelo menos 3 caracteres';
    }
    
    if (formData.imagem_url) {
      const isUploadPath = formData.imagem_url.startsWith('/uploads/');
      if (!isUploadPath && !isValidUrl(formData.imagem_url)) {
        newErrors.imagem_url = 'URL da imagem inválida';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setSaving(true);
      setErrors({});
      setSuccessMessage('');
      
      // Garantir que as datas estão no formato correto
      const eventData = {
        ...formData,
        data_inicio: formData.data_inicio + ':00', // Adicionar segundos se necessário
        data_fim: formData.data_fim ? formData.data_fim + ':00' : undefined
      };

      if (isEditing && id) {
        const updateData: UpdateEventData = { ...eventData };
        console.log('🔄 Atualizando evento:', updateData);
        await eventService.updateEvent(parseInt(id, 10), updateData);
        setSuccessMessage('Evento atualizado com sucesso!');
      } else {
        console.log('🔄 Criando evento:', eventData);
        await eventService.createEvent(eventData);
        setSuccessMessage('Evento criado com sucesso!');
      }
      
      // Limpar mensagem de sucesso após 3 segundos e redirecionar
      setTimeout(() => {
        navigate('/admin/eventos');
      }, 2000);
      
    } catch (error: any) {
      console.error('Erro ao salvar evento:', error);
      setErrors({ submit: error.response?.data?.error || 'Erro ao salvar evento' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (formData.titulo || formData.descricao || formData.data_inicio) {
      if (window.confirm('Tem certeza que deseja cancelar? As alterações serão perdidas.')) {
        navigate('/admin/eventos');
      }
    } else {
      navigate('/admin/eventos');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Evento' : 'Novo Evento'}
          </h1>
          <p className="text-gray-600 mt-1">
            {isEditing ? 'Atualize as informações do evento' : 'Crie um novo evento para a instituição'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/admin/eventos')}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-300 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-2 bg-red-200 text-red-700 rounded-lg hover:bg-red-300 transition duration-300 flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Cancelar
          </button>
        </div>
      </div>

      {/* Mensagens de Feedback */}
      {successMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errors.submit && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
          <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0" />
          <span>{errors.submit}</span>
        </div>
      )}

      {/* Formulário */}
      <div className="bg-white rounded-lg shadow-md">
        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Título do Evento */}
            <div className="lg:col-span-2">
              <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-2">
                Título do Evento *
              </label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                placeholder="Ex: Workshop de Programação"
                className={`w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                  errors.titulo ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
              />
              {errors.titulo && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.titulo}
                </p>
              )}
            </div>

            {/* Data de Início */}
            <div>
              <label htmlFor="data_inicio" className="block text-sm font-medium text-gray-700 mb-2">
                Data e Hora de Início *
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="datetime-local"
                  id="data_inicio"
                  name="data_inicio"
                  value={formData.data_inicio}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                    errors.data_inicio ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.data_inicio && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.data_inicio}
                </p>
              )}
            </div>

            {/* Data de Fim */}
            <div>
              <label htmlFor="data_fim" className="block text-sm font-medium text-gray-700 mb-2">
                Data e Hora de Fim
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="datetime-local"
                  id="data_fim"
                  name="data_fim"
                  value={formData.data_fim}
                  onChange={handleInputChange}
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                    errors.data_fim ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.data_fim && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.data_fim}
                </p>
              )}
              <p className="mt-1 text-sm text-gray-500">Deixe em branco se o evento não tiver hora de fim específica</p>
            </div>

            {/* Local */}
            <div>
              <label htmlFor="local" className="block text-sm font-medium text-gray-700 mb-2">
                Local
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  id="local"
                  name="local"
                  value={formData.local}
                  onChange={handleInputChange}
                  placeholder="Ex: Auditório Principal"
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${
                    errors.local ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.local && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.local}
                </p>
              )}
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status *
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200"
              >
                <option value="agendado">Agendado</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluido">Concluído</option>
                <option value="cancelado">Cancelado</option>
              </select>
              <p className="mt-1 text-sm text-gray-500">
                {formData.status === 'agendado' && 'Evento programado para o futuro'}
                {formData.status === 'em_andamento' && 'Evento acontecendo agora'}
                {formData.status === 'concluido' && 'Evento já finalizado'}
                {formData.status === 'cancelado' && 'Evento cancelado'}
              </p>
            </div>

            {/* Imagem do Evento (Upload ou URL) */}
            <div className="lg:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Imagem do Evento
              </label>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Enviar ficheiro (recomendado)</label>
                  <div className="flex items-center gap-3">
                    <label className={`inline-flex items-center px-4 py-2 border rounded-md cursor-pointer ${uploadingImage ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50'}`}>
                      <UploadCloud className="w-4 h-4 mr-2" />
                      {uploadingImage ? 'Enviando...' : 'Escolher imagem'}
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} disabled={uploadingImage} />
                    </label>
                    {formData.imagem_url && (
                      <button type="button" onClick={() => setFormData(prev => ({ ...prev, imagem_url: '' }))} className="text-sm text-gray-600 hover:text-gray-800">
                        Limpar
                      </button>
                    )}
                  </div>
                  {formData.imagem_url && (
                    <div className="mt-3">
                      <img
                        src={resolveMediaUrl(formData.imagem_url) || formData.imagem_url}
                        alt="Pré-visualização"
                        className="h-24 rounded border object-cover"
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label htmlFor="imagem_url" className="block text-xs text-gray-500 mb-1">Ou informar URL</label>
                  <div className="relative">
                    <Image className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="url"
                      id="imagem_url"
                      name="imagem_url"
                      value={formData.imagem_url}
                      onChange={handleInputChange}
                      placeholder="https://exemplo.com/imagem.jpg"
                      className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 ${errors.imagem_url ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'}`}
                    />
                  </div>
                </div>
              </div>
              {errors.imagem_url && (
                <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  {errors.imagem_url}
                </p>
              )}
              <p className="mt-1 text-sm text-gray-500">Aceita ficheiros e imagens. Se preferir, informe uma URL externa.</p>
            </div>

            {/* Descrição */}
            <div className="lg:col-span-2">
              <label htmlFor="descricao" className="block text-sm font-medium text-gray-700 mb-2">
                Descrição *
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <textarea
                  id="descricao"
                  name="descricao"
                  value={formData.descricao}
                  onChange={handleInputChange}
                  rows={6}
                  placeholder="Descreva o evento, objetivos, público-alvo, programação..."
                  className={`w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-200 resize-none ${
                    errors.descricao ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                  }`}
                />
              </div>
              <div className="flex justify-between items-center mt-1">
                {errors.descricao && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.descricao}
                  </p>
                )}
                <p className="text-sm text-gray-500 ml-auto">
                  {(formData.descricao || '').length}/1000 caracteres
                </p>
              </div>
            </div>
          </div>

          {/* Botões */}
          <div className="mt-8 flex justify-end gap-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition duration-300 flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center gap-2 ${
                saving ? 'opacity-70 cursor-not-allowed' : ''
              }`}
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isEditing ? 'Atualizar Evento' : 'Criar Evento'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Informações Adicionais */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            <Calendar className="w-5 h-5 text-blue-600" />
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Dicas para um bom evento</h3>
            <div className="mt-2 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Use um título claro e atrativo</li>
                <li>Inclua informações sobre o público-alvo</li>
                <li>Mencione os benefícios de participar</li>
                <li>Especifique requisitos ou pré-requisitos</li>
                <li>Adicione uma imagem representativa</li>
                <li>Defina datas e horários precisos</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventFormPage; 