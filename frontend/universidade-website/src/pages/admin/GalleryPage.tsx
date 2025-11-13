import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { galleryService, GalleryItem as BackendGalleryItem } from '../../lib/api/galleryService';
import FallbackImage from '../../components/FallbackImage';
import { resolveMediaUrl } from '../../lib/utils';

interface GalleryItem {
  id: number;
  titulo: string;
  descricao?: string;
  imagem_url: string;
  categoria?: string;
  publicado: boolean;
  data_criacao?: string;
}

const GalleryListPage = () => {
  const navigate = useNavigate();
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filteredItems, setFilteredItems] = useState<GalleryItem[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    fetchGalleryItems();
    fetchCategories();
  }, []);

  const fetchGalleryItems = async () => {
    try {
      setLoading(true);
      const data = await galleryService.getAllGalleryItems();
      // Garantir que data seja sempre um array
      const items = Array.isArray(data) ? data : [];
      setGalleryItems(items);
      setFilteredItems(items);
    } catch (error) {
      console.error('Erro ao carregar galeria:', error);
      // Em caso de erro, definir arrays vazios
      setGalleryItems([]);
      setFilteredItems([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const data = await galleryService.getCategories();
      // Garantir que data seja sempre um array
      const cats = Array.isArray(data) ? data : [];
      setCategories(cats);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      setCategories([]);
    }
  };

  useEffect(() => {
    let filtered = galleryItems;

    // Filtrar por pesquisa
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        item => 
          item.titulo.toLowerCase().includes(query) || 
          (item.descricao && item.descricao.toLowerCase().includes(query))
      );
    }

    // Filtrar por categoria
    if (selectedCategory !== '') {
      filtered = filtered.filter(item => item.categoria === selectedCategory);
    }

    setFilteredItems(filtered);
  }, [searchQuery, selectedCategory, galleryItems]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategory(e.target.value);
  };

  const handleAddItem = () => {
    navigate('/admin/galeria/nova');
  };

  const handleEditItem = (id: number) => {
    navigate(`/admin/galeria/edit/${id}`);
  };

  const handleDeleteItem = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este item da galeria?')) {
      try {
        await galleryService.deleteGalleryItem(id);
        setGalleryItems(galleryItems.filter(item => item.id !== id));
      } catch (error) {
        console.error('Erro ao excluir item da galeria:', error);
        alert('Erro ao excluir item da galeria');
      }
    }
  };

  const handleTogglePublish = async (id: number) => {
    try {
      const updatedItem = await galleryService.togglePublishStatus(id);
      if (updatedItem) {
        setGalleryItems(galleryItems.map(item =>
          item.id === id ? updatedItem : item
        ));
      }
    } catch (error) {
      console.error('Erro ao alterar status de publicação:', error);
      alert('Erro ao alterar status de publicação');
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Data não disponível';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestão da Galeria</h1>
        <button
          onClick={handleAddItem}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Adicionar Item
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <input
              type="text"
              placeholder="Buscar itens..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas as Categorias</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        {!Array.isArray(filteredItems) || filteredItems.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Nenhum item encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div key={item.id} className="bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
                <div className="relative">
                  {item.imagem_url ? (
                    <img
                      src={resolveMediaUrl(item.imagem_url) || item.imagem_url}
                      alt={item.titulo}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                        // Substituir a imagem por um fallback local
                        const imgElement = e.target as HTMLImageElement;
                        const parent = imgElement.parentElement;
                        if (parent) {
                          parent.innerHTML = '';
                          const fallback = document.createElement('div');
                          fallback.className = 'w-full h-48 bg-gray-100 flex items-center justify-center rounded-lg';
                          fallback.innerHTML = `
                            <div class="text-center">
                              <svg class="w-8 h-8 text-gray-400 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                              </svg>
                              <p class="text-xs text-gray-500 text-center px-2">Imagem não disponível</p>
                            </div>
                          `;
                          parent.appendChild(fallback);
                        }
                      }}
                    />
                  ) : (
                    <FallbackImage size="medium" alt="Imagem não disponível" />
                  )}
                  <div className="absolute top-2 right-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      item.publicado 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {item.publicado ? 'Publicado' : 'Rascunho'}
                    </span>
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{item.titulo}</h3>
                  {item.descricao && (
                    <p className="text-gray-600 text-sm mb-2 line-clamp-2">{item.descricao}</p>
                  )}
                  {item.categoria && (
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mb-2">
                      {item.categoria}
                    </span>
                  )}
                  <div className="text-xs text-gray-500 mb-3">
                    Criado em: {formatDate(item.data_criacao)}
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditItem(item.id)}
                      className="flex-1 bg-blue-600 text-white px-3 py-2 rounded text-sm hover:bg-blue-700 transition-colors"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleTogglePublish(item.id)}
                      className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
                        item.publicado
                          ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                          : 'bg-green-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {item.publicado ? 'Despublicar' : 'Publicar'}
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item.id)}
                      className="flex-1 bg-red-600 text-white px-3 py-2 rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const GalleryFormPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Extrair ID da URL se estiver editando
  const pathParts = location.pathname.split('/');
  const itemId = pathParts.includes('edit') ? pathParts[pathParts.length - 1] : null;
  const isEditing = !!itemId;

  const [formData, setFormData] = useState({
    titulo: '',
    descricao: '',
    imagem_url: '',
    categoria: '',
    publicado: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

  useEffect(() => {
    // Verificar status da conexão
    const checkConnection = async () => {
      try {
        setConnectionStatus('checking');
        await galleryService.getCategories(); // Teste simples de conexão
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Erro de conexão:', error);
        setConnectionStatus('disconnected');
      }
    };

    checkConnection();

    if (isEditing && itemId) {
      const fetchItem = async () => {
        try {
          setLoading(true);
          const item = await galleryService.getGalleryItemById(parseInt(itemId));
          if (item) {
            setFormData({
              titulo: item.titulo,
              descricao: item.descricao || '',
              imagem_url: item.imagem_url,
              categoria: item.categoria || '',
              publicado: item.publicado
            });
            setPreviewUrl(item.imagem_url);
          }
        } catch (error) {
          console.error('Erro ao carregar item:', error);
          alert('Erro ao carregar dados do item');
        } finally {
          setLoading(false);
        }
      };

      fetchItem();
    }
  }, [isEditing, itemId]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar tipo de arquivo
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        alert('Por favor, selecione apenas arquivos de imagem (JPG, PNG, GIF, WEBP)');
        return;
      }

      // Validar tamanho (16MB)
      const maxSize = 16 * 1024 * 1024; // 16MB
      if (file.size > maxSize) {
        alert('O arquivo é muito grande. Tamanho máximo: 16MB');
        return;
      }

      setSelectedFile(file);
      
      // Criar preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Limpar erro de imagem
      if (errors.imagem_url) {
        setErrors(prev => ({ ...prev, imagem_url: '' }));
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Por favor, selecione uma imagem primeiro');
      return;
    }

    try {
      setUploading(true);
      const result = await galleryService.uploadImage(selectedFile);
      if (result && result.success) {
        setFormData(prev => ({ ...prev, imagem_url: result.url }));
        setSelectedFile(null);
        setPreviewUrl(result.url); // Atualizar preview com a URL do servidor
        alert('Imagem enviada com sucesso!');
      } else {
        throw new Error('Resposta inválida do servidor');
      }
    } catch (error: any) {
      console.error('Erro ao fazer upload:', error);
      
      let errorMessage = 'Erro ao fazer upload da imagem';
      if (error.response?.status === 413) {
        errorMessage = 'Arquivo muito grande. Tamanho máximo: 16MB';
      } else if (error.response?.status === 400) {
        errorMessage = 'Tipo de arquivo não permitido';
      } else if (error.code === 'ERR_NETWORK' || error.message?.includes('CONNECTION_REFUSED')) {
        errorMessage = 'Erro de conexão. Verifique se o servidor está rodando.';
      }
      
      alert(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Limpar erro do campo quando o usuário começar a digitar
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.titulo.trim()) {
      newErrors.titulo = 'Título é obrigatório';
    }

    if (!formData.imagem_url.trim()) {
      newErrors.imagem_url = 'É necessário fazer upload de uma imagem';
    } else if (!formData.imagem_url.startsWith('/uploads/') && !formData.imagem_url.startsWith('http')) {
      newErrors.imagem_url = 'URL da imagem inválida';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      if (isEditing && itemId) {
        await galleryService.updateGalleryItem(parseInt(itemId), formData);
        alert('Item da galeria atualizado com sucesso!');
      } else {
        await galleryService.createGalleryItem(formData);
        alert('Item da galeria criado com sucesso!');
      }
      navigate('/admin/galeria');
    } catch (error) {
      console.error('Erro ao salvar item da galeria:', error);
      alert('Ocorreu um erro ao salvar o item da galeria. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">
          {isEditing ? 'Editar Item da Galeria' : 'Adicionar Item da Galeria'}
        </h1>
        <button
          onClick={() => navigate('/admin/galeria')}
          className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-300"
        >
          Voltar
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Status da conexão */}
        {connectionStatus === 'checking' && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
              <span className="text-yellow-800">Verificando conexão com o servidor...</span>
            </div>
          </div>
        )}
        
        {connectionStatus === 'disconnected' && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-600 rounded-full"></div>
              <span className="text-red-800">Erro de conexão. Verifique se o servidor está rodando.</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Título *
              </label>
              <input
                type="text"
                name="titulo"
                value={formData.titulo}
                onChange={handleInputChange}
                className={`w-full p-3 border ${errors.titulo ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                placeholder="Título do item"
              />
              {errors.titulo && (
                <p className="text-red-500 text-sm mt-1">{errors.titulo}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Categoria
              </label>
              <input
                type="text"
                name="categoria"
                value={formData.categoria}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Ex: Eventos, Infraestrutura, Aulas"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-gray-700 font-medium mb-2">
              Imagem *
            </label>
            
            {/* Preview da imagem */}
            {previewUrl && (
              <div className="mb-4">
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full max-w-md h-48 object-cover rounded-lg border border-gray-300"
                />
              </div>
            )}

                         {/* Upload de arquivo */}
             <div className="space-y-4">
               <div className="flex items-center space-x-4">
                 <input
                   ref={fileInputRef}
                   type="file"
                   accept="image/*"
                   onChange={handleFileSelect}
                   className="hidden"
                 />
                 <button
                   type="button"
                   onClick={() => fileInputRef.current?.click()}
                   disabled={connectionStatus === 'disconnected'}
                   className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                 >
                   Escolher Imagem
                 </button>
                 {selectedFile && (
                   <div className="flex items-center space-x-2">
                     <span className="text-sm text-gray-600">
                       {selectedFile.name}
                     </span>
                     <span className="text-xs text-gray-500">
                       ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                     </span>
                   </div>
                 )}
               </div>

               {selectedFile && (
                 <div className="flex items-center space-x-4">
                   <button
                     type="button"
                     onClick={handleUpload}
                     disabled={uploading}
                     className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
                   >
                     {uploading && (
                       <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                     )}
                     <span>{uploading ? 'Enviando...' : 'Enviar Imagem'}</span>
                   </button>
                   
                   <button
                     type="button"
                     onClick={() => {
                       setSelectedFile(null);
                       setPreviewUrl('');
                       fileInputRef.current!.value = '';
                     }}
                     className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                   >
                     Cancelar
                   </button>
                 </div>
               )}

               {formData.imagem_url && !selectedFile && (
                 <div className="flex items-center space-x-2">
                   <span className="text-sm text-green-600">✓ Imagem enviada com sucesso</span>
                   <button
                     type="button"
                     onClick={() => {
                       setFormData(prev => ({ ...prev, imagem_url: '' }));
                       setPreviewUrl('');
                     }}
                     className="text-sm text-red-600 hover:text-red-800"
                   >
                     Remover
                   </button>
                 </div>
               )}

               {errors.imagem_url && (
                 <p className="text-red-500 text-sm mt-1">{errors.imagem_url}</p>
               )}

             </div>
          </div>

          <div className="mt-6">
            <label className="block text-gray-700 font-medium mb-2">
              Descrição
            </label>
            <textarea
              name="descricao"
              value={formData.descricao}
              onChange={handleInputChange}
              rows={4}
              className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Descrição do item..."
            />
          </div>

          <div className="mt-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="publicado"
                checked={formData.publicado}
                onChange={handleInputChange}
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="text-gray-700">Publicar imediatamente</span>
            </label>
          </div>

          <div className="mt-8 flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/admin/galeria')}
              className="px-6 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition duration-300"
            >
              Cancelar
            </button>
                         <button
               type="submit"
               disabled={loading || connectionStatus === 'disconnected'}
               className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {loading ? 'Salvando...' : (isEditing ? 'Atualizar' : 'Criar')}
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const GalleryPage = () => {
  const location = useLocation();
  const isFormPage = location.pathname.includes('/nova') || location.pathname.includes('/edit/');

  return (
    <div>
      {isFormPage ? <GalleryFormPage /> : <GalleryListPage />}
    </div>
  );
};

export default GalleryPage; 