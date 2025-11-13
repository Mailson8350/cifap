import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { newsService, News as BackendNews } from '../../lib/api/newsService';
import FallbackImage from '../../components/FallbackImage';
import { resolveMediaUrl } from '../../lib/utils';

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
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredNews, setFilteredNews] = useState<News[]>([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        const data = await newsService.getPublishedNews();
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

  return (
    <div className="min-h-screen">
      {/* Banner da página */}
      <section className="relative text-white py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold mb-4">Notícias</h1>
          <p className="text-xl max-w-3xl">
            Fique por dentro das últimas novidades e acontecimentos da nossa universidade.
          </p>
        </div>
      </section>

      {/* Filtros */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Pesquisar notícias..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none"
                style={{ boxShadow: '0 0 0 2px transparent' }}
              />
            </div>
            <Link 
              to="/eventos"
              className="px-4 py-3 text-white rounded-lg transition duration-300"
              style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
            >
              Ver Eventos
            </Link>
          </div>
        </div>
      </section>

      {/* Lista de Notícias */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Nenhuma notícia encontrada</h3>
              <p className="text-gray-600">
                {searchQuery ? 'Nenhuma notícia corresponde à sua pesquisa.' : 'No momento não há notícias publicadas.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredNews.map((item) => (
                <article key={item.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {item.imagem_url ? (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={resolveMediaUrl(item.imagem_url) || item.imagem_url}
                        alt={item.titulo}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Substituir a imagem por um fallback local
                          const imgElement = e.target as HTMLImageElement;
                          const parent = imgElement.parentElement;
                          if (parent) {
                            parent.innerHTML = '';
                            const fallback = document.createElement('div');
                            fallback.className = 'h-48 bg-gray-100 flex items-center justify-center';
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
                    </div>
                  ) : (
                    <div className="h-48 bg-gray-100 flex items-center justify-center">
                      <div className="text-center">
                        <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                        <p className="text-xs text-gray-500 text-center px-2">Imagem não disponível</p>
                      </div>
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <span>{item.data_publicacao ? new Date(item.data_publicacao).toLocaleDateString('pt-PT') : ''}</span>
                      {item.autor_nome && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{item.autor_nome}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                      {item.titulo}
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {item.conteudo.replace(/<[^>]*>/g, '').substring(0, 150)}...
                    </p>
                    <Link
                      to={`/noticias/${item.id}`}
                      className="inline-flex items-center font-semibold"
                      style={{ color: 'var(--brand-secondary, #7c3aed)' }}
                    >
                      Ler mais
                      <svg className="ml-1 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

const NewsDetailPage = () => {
  const { id } = useParams();
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewsDetails = async () => {
      try {
        setLoading(true);
        if (id) {
          const data = await newsService.getNewsById(Number(id));
          setNews(data);
        }
      } catch (error) {
        console.error('Erro ao carregar detalhes da notícia:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
      </div>
    );
  }

  if (!news) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Notícia não encontrada</h1>
          <p className="text-gray-600 mb-6">A notícia que você está procurando não existe ou foi removida.</p>
          <Link
            to="/noticias"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
          >
            Voltar às Notícias
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Banner da notícia */}
      {news.imagem_url ? (
        <section className="relative h-96">
          <img
            src={resolveMediaUrl(news.imagem_url) || news.imagem_url}
            alt={news.titulo}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Substituir a imagem por um fallback local
              const imgElement = e.target as HTMLImageElement;
              const parent = imgElement.parentElement;
              if (parent) {
                parent.innerHTML = '';
                const fallback = document.createElement('div');
                fallback.className = 'w-full h-96 bg-gray-100 flex items-center justify-center';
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
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}></div>
          <div className="absolute inset-0 flex items-center">
            <div className="container mx-auto px-4">
              <div className="max-w-4xl">
                <div className="flex items-center text-white text-sm mb-4">
                  <span>{news.data_publicacao ? new Date(news.data_publicacao).toLocaleDateString('pt-PT') : ''}</span>
                  {news.autor_nome && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{news.autor_nome}</span>
                    </>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-white mb-4">{news.titulo}</h1>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Conteúdo da notícia */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {!news.imagem_url && (
              <div className="mb-8">
                <div className="flex items-center text-gray-500 text-sm mb-4">
                  <span>{news.data_publicacao ? new Date(news.data_publicacao).toLocaleDateString('pt-PT') : ''}</span>
                  {news.autor_nome && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{news.autor_nome}</span>
                    </>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-6">{news.titulo}</h1>
              </div>
            )}

            <div className="prose max-w-none">
              <div dangerouslySetInnerHTML={{ __html: news.conteudo }} />
            </div>

            <div className="mt-12 pt-8 border-t border-gray-200">
              <Link
                to="/noticias"
                className="inline-flex items-center font-semibold"
                style={{ color: 'var(--brand-secondary, #7c3aed)' }}
              >
                <svg className="mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Voltar às Notícias
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const NewsPage = () => {
  const { id } = useParams();
  return id ? <NewsDetailPage /> : <NewsListPage />;
};

export default NewsPage; 