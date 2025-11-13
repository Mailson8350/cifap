import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { newsService } from '../../lib/api';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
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
  imageUrl: resolveMediaUrl(e.imagem_url) || e.imagem_url,
  organizerName: e.organizador_nome,
  status: e.status,
});

const EventsPage = () => {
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
      <section className="bg-blue-800 text-white py-16">
        <div className="container mx-auto px-4">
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
              <a href="#upcoming" className="px-4 py-2 bg-blue-600 text-white rounded-md">
                Próximos Eventos
              </a>
              <a href="#past" className="px-4 py-2 bg-white text-gray-700 hover:bg-gray-100 rounded-md">
                Eventos Passados
              </a>
            </div>
            <Link 
              to="/noticias"
              className="px-4 py-2 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 transition duration-300"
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
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="w-full h-48 bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-500 text-lg">Evento</span>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold">{event.title}</h3>
                      <div className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs whitespace-nowrap">
                        {new Date(event.startDate).toLocaleDateString('pt-PT')}
                      </div>
                    </div>
                    <p className="text-gray-600 mb-4 line-clamp-3">{event.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-sm">
                        Local: {event.location}
                      </span>
                      <Link 
                        to={`/eventos/${event.id}`}
                        className="text-blue-600 font-semibold hover:text-blue-800"
                      >
                        Detalhes →
                      </Link>
                    </div>
                  </div>
                </div>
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
                Não há registros de eventos anteriores.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {pastEvents.map((event) => (
                <div key={event.id} className="bg-white rounded-lg shadow-md overflow-hidden opacity-80 hover:opacity-100 transition-opacity">
                  <div className="w-full h-48 bg-gray-100 flex items-center justify-center">
                    <span className="text-gray-500 text-lg">Evento Passado</span>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold">{event.title}</h3>
                      <div className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs whitespace-nowrap">
                        {new Date(event.startDate).toLocaleDateString('pt-PT')}
                      </div>
                    </div>
                    <p className="text-gray-600 mb-4 line-clamp-3">{event.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-500 text-sm">
                        Local: {event.location}
                      </span>
                      <Link 
                        to={`/eventos/${event.id}`}
                        className="text-blue-600 font-semibold hover:text-blue-800"
                      >
                        Detalhes →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export { EventsPage };

export const EventDetailPage = () => {
  const { id } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        if (id) {
          const data = await eventService.getEventById(Number(id));
          setEvent(data ? mapBackendEvent(data) : null);
        }
      } catch (error) {
        setEvent(null);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <p>Carregando evento...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center">
        <h2 className="text-2xl font-bold mb-4">Evento não encontrado</h2>
        <p className="text-gray-600 mb-6">O evento que você está procurando não existe ou foi removido.</p>
        <Link 
          to="/eventos"
          className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-300"
        >
          Voltar para Eventos
        </Link>
      </div>
    );
  }

  const eventDate = new Date(event.startDate);
  const eventEndDate = event.endDate ? new Date(event.endDate) : null;
  const isPastEvent = eventDate < new Date();

  // Formatar data e hora
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-PT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('pt-PT', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen">
      {/* Banner do Evento */}
      <section className={`${isPastEvent ? 'bg-gray-700' : 'bg-blue-800'} text-white py-16`}>
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            {isPastEvent && (
              <span className="inline-block bg-gray-600 text-white px-3 py-1 rounded-md mb-4">
                Evento Passado
              </span>
            )}
            <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
            <div className="flex flex-wrap items-center text-blue-100 gap-y-2">
              <div className="flex items-center mr-6">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                <span>{formatDate(eventDate)}</span>
              </div>
              {eventEndDate && (
                <div className="flex items-center mr-6">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  <span>{formatTime(eventDate)} - {formatTime(eventEndDate)}</span>
                </div>
              )}
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
                <span>{event.location}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Conteúdo do Evento */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              {/* Coluna Principal */}
              <div className="md:col-span-2">
                <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                  <h2 className="text-2xl font-bold mb-4 border-b pb-2">Sobre o Evento</h2>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 whitespace-pre-line">
                      {event.description}
                    </p>
                  </div>
                </div>
              </div>
              {/* Barra Lateral */}
              <div>
                <div className="bg-white rounded-lg shadow-md p-6 mb-8 sticky top-4">
                  <h3 className="text-xl font-bold mb-4 border-b pb-2">Informações</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                      </svg>
                      <div>
                        <span className="font-semibold block">Data:</span>
                        <span>{formatDate(eventDate)}</span>
                      </div>
                    </li>
                    {eventEndDate && (
                      <li className="flex items-start">
                        <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <div>
                          <span className="font-semibold block">Horário:</span>
                          <span>{formatTime(eventDate)} - {formatTime(eventEndDate)}</span>
                        </div>
                      </li>
                    )}
                    <li className="flex items-start">
                      <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      </svg>
                      <div>
                        <span className="font-semibold block">Local:</span>
                        <span>{event.location}</span>
                      </div>
                    </li>
                    {event.organizerName && (
                      <li className="flex items-start">
                        <svg className="w-5 h-5 text-blue-600 mr-2 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                        </svg>
                        <div>
                          <span className="font-semibold block">Organizador:</span>
                          <span>{event.organizerName}</span>
                        </div>
                      </li>
                    )}
                  </ul>
                  <div className="mt-6">
                    <Link 
                      to="/eventos"
                      className="block w-full px-4 py-2 bg-gray-100 text-gray-800 text-center font-semibold rounded-md hover:bg-gray-200 transition duration-300"
                    >
                      Voltar para Eventos
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
