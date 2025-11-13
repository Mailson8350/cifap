import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
import FallbackImage from '../../components/FallbackImage';
import { resolveMediaUrl } from '../../lib/utils';

interface Event {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  location?: string;
  imageUrl?: string;
  organizerName?: string;
  status?: string;
}

const mapBackendEvent = (e: BackendEvent): Event => ({
  id: e.id,
  title: e.titulo,
  description: e.descricao,
  startDate: e.data_inicio,
  endDate: e.data_fim,
  location: e.local,
  imageUrl: resolveMediaUrl(e.imagem_url),
  organizerName: e.organizador_nome,
  status: e.status,
});

const EventsListPage = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const data = await eventService.getAllEvents();
        setEvents(data.map(mapBackendEvent));
      } catch (error) {
        console.error('Erro ao carregar eventos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Separar eventos em passados e futuros
  const now = new Date();
  const upcomingEvents = events.filter(event => new Date(event.startDate) >= now);
  const pastEvents = events.filter(event => new Date(event.startDate) < now);

  return (
    <div className="min-h-screen">
      {/* Banner da página */}
      <section className="relative text-white py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold mb-4">Eventos</h1>
          <p className="text-xl max-w-3xl">
            Confira os próximos eventos da nossa universidade e participe das atividades acadêmicas e culturais.
          </p>
        </div>
      </section>

      {/* Navegação */}
      <section className="py-8 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <a href="#upcoming" className="px-4 py-2 text-white rounded-md" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}>
                Próximos Eventos
              </a>
              <a href="#past" className="px-4 py-2 bg-white text-gray-700 hover:bg-gray-100 rounded-md">
                Eventos Passados
              </a>
            </div>
            <Link 
              to="/noticias"
              className="px-4 py-2 rounded-md transition duration-300"
              style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 12%, white)', color: 'var(--brand-primary, #1e3a8a)' }}
            >
              Ver Notícias
            </Link>
          </div>
        </div>
      </section>

      {/* Próximos Eventos */}
      <section id="upcoming" className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Próximos Eventos</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <p>Carregando eventos...</p>
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Nenhum evento programado</h3>
              <p className="text-gray-600">
                No momento não há eventos futuros agendados. Volte em breve para novidades.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((event) => (
                <article key={event.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {event.imageUrl ? (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={resolveMediaUrl(event.imageUrl) || event.imageUrl}
                        alt={event.title}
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
                      <span>{new Date(event.startDate).toLocaleDateString('pt-PT')}</span>
                      {event.location && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{event.location}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                      {event.title}
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {event.description}
                    </p>
                    <Link
                      to={`/eventos/${event.id}`}
                      className="inline-flex items-center font-semibold"
                      style={{ color: 'var(--brand-secondary, #7c3aed)' }}
                    >
                      Ver Detalhes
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

      {/* Eventos Passados */}
      <section id="past" className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Eventos Passados</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <p>Carregando eventos...</p>
            </div>
          ) : pastEvents.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg">
              <h3 className="text-xl font-semibold mb-2">Nenhum evento passado</h3>
              <p className="text-gray-600">
                Ainda não há eventos passados registrados.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {pastEvents.map((event) => (
                <article key={event.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                  {event.imageUrl ? (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={event.imageUrl}
                        alt={event.title}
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
                      <span>{new Date(event.startDate).toLocaleDateString('pt-PT')}</span>
                      {event.location && (
                        <>
                          <span className="mx-2">•</span>
                          <span>{event.location}</span>
                        </>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                      {event.title}
                    </h2>
                    <p className="text-gray-600 mb-4 line-clamp-3">
                      {event.description}
                    </p>
                    <Link
                      to={`/eventos/${event.id}`}
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      Ver Detalhes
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

const EventDetailPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        if (id) {
          const data = await eventService.getEventById(Number(id));
          if (data) {
            setEvent(mapBackendEvent(data));
          }
        }
      } catch (error) {
        console.error('Erro ao carregar detalhes do evento:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEventDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2" style={{ borderBottomColor: 'var(--brand-secondary, #7c3aed)' }}></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Evento não encontrado</h1>
          <p className="text-gray-600 mb-6">O evento que você está procurando não existe ou foi removido.</p>
          <Link
            to="/eventos"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300"
          >
            Voltar aos Eventos
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-PT', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-PT', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const startDate = new Date(event.startDate);
  const endDate = event.endDate ? new Date(event.endDate) : null;

  return (
    <div className="min-h-screen">
      {/* Banner do evento */}
      {event.imageUrl ? (
        <section className="relative h-96">
          <img
            src={resolveMediaUrl(event.imageUrl) || event.imageUrl}
            alt={event.title}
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
                  <span>{formatDate(startDate)}</span>
                  {event.location && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{event.location}</span>
                    </>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-white mb-4">{event.title}</h1>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {/* Detalhes do evento */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {!event.imageUrl && (
              <div className="mb-8">
                <div className="flex items-center text-gray-500 text-sm mb-4">
                  <span>{formatDate(startDate)}</span>
                  {event.location && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{event.location}</span>
                    </>
                  )}
                </div>
                <h1 className="text-4xl font-bold text-gray-900 mb-6">{event.title}</h1>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Informações do evento */}
              <div className="lg:col-span-2">
                <div className="prose max-w-none">
                  <p className="text-lg text-gray-700 leading-relaxed">{event.description}</p>
                </div>
              </div>

              {/* Sidebar com detalhes */}
              <div className="lg:col-span-1">
                <div className="bg-gray-50 rounded-lg p-6 sticky top-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalhes do Evento</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Data e Hora</h4>
                      <p className="text-gray-900">
                        {formatDate(startDate)}<br />
                        {formatTime(startDate)}
                        {endDate && (
                          <>
                            <br />
                            até {formatTime(endDate)}
                          </>
                        )}
                      </p>
                    </div>

                    {event.location && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Local</h4>
                        <p className="text-gray-900">{event.location}</p>
                      </div>
                    )}

                    {event.organizerName && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Organizador</h4>
                        <p className="text-gray-900">{event.organizerName}</p>
                      </div>
                    )}

                    <div>
                      <h4 className="text-sm font-medium text-gray-500">Status</h4>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        new Date(event.startDate) > new Date() ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {new Date(event.startDate) > new Date() ? 'Próximo' : 'Passado'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-12 pt-8 border-t border-gray-200">
              <Link
                to="/eventos"
                className="inline-flex items-center font-semibold"
                style={{ color: 'var(--brand-secondary, #7c3aed)' }}
              >
                <svg className="mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                </svg>
                Voltar aos Eventos
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const EventsPage = () => {
  const { id } = useParams();
  return id ? <EventDetailPage /> : <EventsListPage />;
};

export default EventsPage; 