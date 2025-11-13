import React, { useState, useEffect } from 'react';
import { galleryService, GalleryItem } from '../../lib/api/galleryService';
import FallbackImage from '../../components/FallbackImage';
import { resolveMediaUrl } from '../../lib/utils';

const GalleryPage = () => {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  useEffect(() => {
    fetchGalleryData();
  }, []);

  const fetchGalleryData = async () => {
    try {
      setLoading(true);
      const [items, cats] = await Promise.all([
        galleryService.getPublishedGalleryItems(),
        galleryService.getCategories()
      ]);
      setGalleryItems(items);
      setCategories(cats);
    } catch (error) {
      console.error('Erro ao carregar galeria:', error);
      setGalleryItems([]);
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = async (category: string) => {
    setSelectedCategory(category);
    try {
      setLoading(true);
      if (category === '') {
        const items = await galleryService.getPublishedGalleryItems();
        setGalleryItems(items);
      } else {
        const items = await galleryService.getGalleryItemsByCategory(category);
        setGalleryItems(items);
      }
    } catch (error) {
      console.error('Erro ao filtrar por categoria:', error);
    } finally {
      setLoading(false);
    }
  };

  const openImageModal = (item: GalleryItem) => {
    setSelectedImage(item);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <section className="relative text-white py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
          <div className="relative container mx-auto px-4 text-center z-10">
            <h1 className="text-4xl font-bold mb-4">Galeria de Fotos</h1>
            <p className="text-xl max-w-3xl mx-auto">
              Conheça o nosso dia a dia através das imagens que capturam momentos especiais, 
              instalações modernas e a formação de qualidade que oferecemos.
            </p>
          </div>
        </section>
        
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 text-center z-10">
          <h1 className="text-4xl font-bold mb-4">Galeria de Fotos</h1>
          <p className="text-xl max-w-3xl mx-auto">
            Conheça o nosso dia a dia através das imagens que capturam momentos especiais, 
            instalações modernas e a formação de qualidade que oferecemos.
          </p>
        </div>
      </section>

      {/* Filtros */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={() => handleCategoryChange('')}
              className={`px-6 py-2 rounded-full transition-colors ${
                selectedCategory === ''
                  ? ''
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
              style={selectedCategory === '' ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
            >
              Todas
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`px-6 py-2 rounded-full transition-colors ${
                  selectedCategory === category
                    ? ''
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
                style={selectedCategory === category ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Galeria */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {galleryItems.length === 0 ? (
            <div className="text-center py-16">
              <h2 className="text-2xl font-bold mb-4 text-gray-800">
                {selectedCategory ? `Nenhuma foto encontrada na categoria "${selectedCategory}"` : 'Nenhuma foto disponível'}
              </h2>
              <p className="text-gray-600">
                {selectedCategory 
                  ? 'Tente selecionar outra categoria ou volte para ver todas as fotos.'
                  : 'Nossa galeria está sendo atualizada. Em breve teremos fotos dos eventos, instalações e atividades.'
                }
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="group cursor-pointer bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
                  onClick={() => openImageModal(item)}
                >
                  <div className="relative overflow-hidden">
                    {item.imagem_url ? (
                      <img
                        src={resolveMediaUrl(item.imagem_url) || item.imagem_url}
                        alt={item.titulo}
                        className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={(e) => {
                          // Substituir a imagem por um fallback local
                          const imgElement = e.target as HTMLImageElement;
                          const parent = imgElement.parentElement;
                          if (parent) {
                            parent.innerHTML = '';
                            const fallback = document.createElement('div');
                            fallback.className = 'w-full h-64 bg-gray-100 flex items-center justify-center rounded-lg';
                            fallback.innerHTML = `
                              <div class="text-center">
                                <svg class="w-12 h-12 text-gray-400 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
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
                      <FallbackImage size="large" alt="Imagem não disponível" />
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">{item.titulo}</h3>
                    {item.descricao && (
                      <p className="text-gray-600 text-sm line-clamp-2">{item.descricao}</p>
                    )}
                    {item.categoria && (
                      <span className="inline-block text-xs px-2 py-1 rounded mt-2" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 15%, white)', color: 'var(--brand-primary, #1e3a8a)' }}>
                        {item.categoria}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Modal de Visualização */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="relative">
              <button
                onClick={closeImageModal}
                className="absolute top-4 right-4 z-10 bg-white bg-opacity-75 hover:bg-opacity-100 rounded-full p-2 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              
              {selectedImage.imagem_url ? (
                <img
                  src={resolveMediaUrl(selectedImage.imagem_url) || selectedImage.imagem_url}
                  alt={selectedImage.titulo}
                  className="w-full h-auto max-h-[70vh] object-contain"
                  onError={(e) => {
                    // Substituir a imagem por um fallback local
                    const imgElement = e.target as HTMLImageElement;
                    const parent = imgElement.parentElement;
                    if (parent) {
                      parent.innerHTML = '';
                      const fallback = document.createElement('div');
                      fallback.className = 'w-full h-96 bg-gray-100 flex items-center justify-center rounded-lg';
                      fallback.innerHTML = `
                        <div class="text-center">
                          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
                          </svg>
                          <p class="text-sm text-gray-500 text-center px-4">Imagem não disponível</p>
                        </div>
                      `;
                      parent.appendChild(fallback);
                    }
                  }}
                />
              ) : (
                <div className="w-full h-96 bg-gray-100 flex items-center justify-center rounded-lg">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                    </svg>
                    <p className="text-sm text-gray-500 text-center px-4">Imagem não disponível</p>
                  </div>
                </div>
              )}
              
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedImage.titulo}</h2>
                {selectedImage.descricao && (
                  <p className="text-gray-600 mb-4">{selectedImage.descricao}</p>
                )}
                {selectedImage.categoria && (
                  <span className="inline-block px-3 py-1 rounded-full text-sm" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 15%, white)', color: 'var(--brand-primary, #1e3a8a)' }}>
                    {selectedImage.categoria}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryPage; 