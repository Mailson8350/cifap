import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { newsService, News as BackendNews } from '../../lib/api/newsService';
import RichTextEditor from '../../components/RichTextEditor';
import { resolveMediaUrl } from '../../lib/utils';
import { uploadAnyImage } from '../../lib/api/galleryService';
import { UploadCloud, ImageOff } from 'lucide-react';

interface News {
  id: number;
  titulo: string;
  conteudo: string;
  imagem_url?: string;
  data_publicacao?: string;
  data_atualizacao?: string;
  autor_id?: number;
  autor_nome?: string;
  status: 'rascunho' | 'publicado' | 'arquivado';
}

const NewsListPage = () => {
  const navigate = useNavigate();
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNews, setFilteredNews] = useState<News[]>([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const data = await newsService.getAllNews();
        setNews(data);
        setFilteredNews(data);
      } catch (error) {
        console.error('Erro ao carregar notícias:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredNews(news);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = news.filter(
        item => 
          item.titulo.toLowerCase().includes(query) || 
          item.conteudo.toLowerCase().includes(query)
      );
      setFilteredNews(filtered);
    }
  }, [searchQuery, news]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleAddNews = () => {
    navigate('/admin/noticias/new');
  };

  const handleEditNews = (id: number) => {
    navigate(`/admin/noticias/edit/${id}`);
  };

  const handleDeleteNews = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir esta notícia?')) {
      try {
        await newsService.deleteNews(id);
        setNews(news.filter(item => item.id !== id));
        setFilteredNews(filteredNews.filter(item => item.id !== id));
        alert('Notícia excluída com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir notícia:', error);
        alert('Ocorreu um erro ao excluir a notícia. Por favor, tente novamente.');
      }
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Gestão de Notícias</h1>
        <button
          onClick={handleAddNews}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-300"
        >
          Adicionar Notícia
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Pesquisar notícias..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full p-3 pl-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="absolute left-3 top-3.5 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              ></path>
            </svg>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredNews.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">Nenhuma notícia encontrada</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Título
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conteúdo
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredNews.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          {item.imagem_url ? (
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={resolveMediaUrl(item.imagem_url) || item.imagem_url}
                              alt={item.titulo}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                              {item.titulo.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{item.titulo}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">
                        {item.conteudo.substring(0, 100) + '...'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {item.data_publicacao ? new Date(item.data_publicacao).toLocaleDateString('pt-PT') : '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        item.status === 'publicado' ? 'bg-green-100 text-green-800' : 
                        item.status === 'arquivado' ? 'bg-red-100 text-red-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {item.status === 'publicado' ? 'Publicada' : 
                         item.status === 'arquivado' ? 'Arquivada' : 'Rascunho'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleEditNews(item.id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteNews(item.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const NewsFormPage = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [newsId, setNewsId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState<Omit<News, 'id'>>({
    titulo: '',
    conteudo: '',
    imagem_url: '',
    status: 'rascunho' as 'rascunho' | 'publicado' | 'arquivado'
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const path = window.location.pathname;
    const editMatch = path.match(/\/admin\/noticias\/edit\/(\d+)/);
    
    if (editMatch) {
      const id = parseInt(editMatch[1], 10);
      setIsEditing(true);
      setNewsId(id);
      fetchNewsDetails(id);
    }
  }, []);

  const fetchNewsDetails = async (id: number) => {
    try {
      setLoading(true);
      const news = await newsService.getNewsById(id);
      if (news) {
        setFormData({
          titulo: news.titulo,
          conteudo: news.conteudo,
          imagem_url: news.imagem_url || '',
          status: news.status
        });
      }
    } catch (error) {
      console.error('Erro ao carregar detalhes da notícia:', error);
      alert('Ocorreu um erro ao carregar os detalhes da notícia. Por favor, tente novamente.');
      navigate('/admin/noticias');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const url = await uploadAnyImage(file);
      if (!url) {
        throw new Error('Não foi possível obter o caminho da imagem.');
      }
      setFormData(prev => ({
        ...prev,
        imagem_url: url
      }));
    } catch (error: any) {
      console.error('Erro ao enviar imagem da notícia:', error);
      alert(error?.message || 'Falha ao fazer upload da imagem. Tente novamente.');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({
      ...prev,
      imagem_url: ''
    }));
  };

  const previewImageUrl = formData.imagem_url
    ? resolveMediaUrl(formData.imagem_url) || formData.imagem_url
    : '';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentChange = (content: string) => {
    setFormData(prev => ({
      ...prev,
      conteudo: content
    }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.titulo.trim()) {
      newErrors.titulo = 'O título da notícia é obrigatório';
    }
    
    if (!formData.conteudo.trim()) {
      newErrors.conteudo = 'O conteúdo da notícia é obrigatório';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setSaving(true);
      
      const payload = {
        ...formData,
        autor_id: 1 // ID do admin (pode ser dinâmico no futuro)
      };
      
      if (isEditing && newsId) {
        await newsService.updateNews(newsId, payload);
        alert('Notícia atualizada com sucesso!');
      } else {
        await newsService.createNews(payload);
        alert('Notícia criada com sucesso!');
      }
      
      navigate('/admin/noticias');
    } catch (error) {
      console.error('Erro ao salvar notícia:', error);
      alert('Ocorreu um erro ao salvar a notícia. Por favor, tente novamente.');
    } finally {
      setSaving(false);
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
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          {isEditing ? 'Editar Notícia' : 'Nova Notícia'}
        </h1>
        <button
          onClick={() => navigate('/admin/noticias')}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition duration-300"
        >
          Voltar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label htmlFor="titulo" className="block text-sm font-medium text-gray-700 mb-1">
                Título da Notícia *
              </label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                className={`w-full p-2 border ${errors.titulo ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              {errors.titulo && <p className="mt-1 text-sm text-red-600">{errors.titulo}</p>}
            </div>

            <div>
              <label htmlFor="conteudo" className="block text-sm font-medium text-gray-700 mb-1">
                Conteúdo *
              </label>
              <RichTextEditor
                value={formData.conteudo}
                onChange={handleContentChange}
                className={`w-full ${errors.conteudo ? 'border-red-500' : 'border-gray-300'}`}
              />
              {errors.conteudo && <p className="mt-1 text-sm text-red-600">{errors.conteudo}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Imagem da Notícia
              </label>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="md:w-60 w-full">
                  <div className="aspect-video border border-dashed border-gray-300 rounded-md flex items-center justify-center overflow-hidden bg-gray-50">
                    {previewImageUrl ? (
                      <img
                        src={previewImageUrl}
                        alt="Pré-visualização da notícia"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-gray-400 text-sm p-4 text-center">
                        <ImageOff className="w-6 h-6 mb-2" />
                        <span>Nenhuma imagem selecionada</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <p className="text-sm text-gray-500">
                    Faça upload de uma imagem ou informe uma URL pública. Formatos suportados: JPG, PNG ou WebP.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <label
                      className={`inline-flex items-center px-4 py-2 border rounded-md cursor-pointer text-sm font-medium ${
                        uploadingImage ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50'
                      }`}
                    >
                      <UploadCloud className="w-4 h-4 mr-2" />
                      {uploadingImage ? 'Enviando...' : 'Carregar imagem'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={uploadingImage}
                      />
                    </label>
                    {formData.imagem_url && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="px-4 py-2 border rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50"
                      >
                        Remover imagem
                      </button>
                    )}
                  </div>
                  <div>
                    <label htmlFor="imagem_url" className="block text-sm font-medium text-gray-700 mb-1">
                      URL da Imagem
                    </label>
                    <input
                      type="text"
                      id="imagem_url"
                      name="imagem_url"
                      placeholder="https://exemplo.com/imagem.jpg"
                      value={formData.imagem_url}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="rascunho">Rascunho</option>
                <option value="publicado">Publicado</option>
                <option value="arquivado">Arquivado</option>
              </select>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/admin/noticias')}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition duration-300 mr-4"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-300 ${saving ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {saving ? 'Salvando...' : isEditing ? 'Atualizar Notícia' : 'Criar Notícia'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const NewsPage = () => {
  const location = useLocation();
  const isFormPage = location.pathname.includes('/admin/noticias/new') || location.pathname.includes('/admin/noticias/edit/');

  return (
    <div>
      {isFormPage ? <NewsFormPage /> : <NewsListPage />}
    </div>
  );
};

export default NewsPage;
