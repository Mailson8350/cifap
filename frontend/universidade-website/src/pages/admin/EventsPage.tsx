import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { eventService, Event as BackendEvent } from '../../lib/api/eventService';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye, 
  Calendar, 
  MapPin, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  BarChart3,
  CalendarDays,
  TrendingUp
} from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'finished'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [deletingEvent, setDeletingEvent] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, events, statusFilter]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      console.log('🔄 Carregando eventos...');
      const data = await eventService.getAllEvents();
      console.log('📅 Eventos carregados:', data);
      const mapped = data.map(mapBackendEvent);
      setEvents(mapped);
      setFilteredEvents(mapped);
    } catch (error) {
      console.error('❌ Erro ao carregar eventos:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterEvents = () => {
    let filtered = events;
    if (searchQuery) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (event.location && event.location.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (statusFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(event => {
        const startDate = new Date(event.startDate);
        const endDate = event.endDate ? new Date(event.endDate) : null;
        switch (statusFilter) {
          case 'upcoming':
            return startDate > now;
          case 'ongoing':
            return startDate <= now && endDate && endDate >= now;
          case 'finished':
            return endDate && endDate < now;
          default:
            return true;
        }
      });
    }
    setFilteredEvents(filtered);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.')) {
      try {
        setDeletingEvent(id);
        const success = await eventService.deleteEvent(id);
        if (success) {
          setEvents(events.filter(event => event.id !== id));
          alert('Evento excluído com sucesso!');
        }
      } catch (error) {
        console.error('Erro ao excluir evento:', error);
        alert('Ocorreu um erro ao excluir o evento. Por favor, tente novamente.');
      } finally {
        setDeletingEvent(null);
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const getStatusBadgeClass = (event: Event) => {
    const now = new Date();
    const startDate = new Date(event.startDate);
    const endDate = event.endDate ? new Date(event.endDate) : null;
    if (startDate > now) {
      return 'bg-blue-100 text-blue-800';
    } else if (endDate && endDate > now) {
      return 'bg-green-100 text-green-800';
    } else {
      return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (event: Event) => {
    const now = new Date();
    const startDate = new Date(event.startDate);
    const endDate = event.endDate ? new Date(event.endDate) : null;
    if (startDate > now) {
      return 'Próximo';
    } else if (endDate && endDate > now) {
      return 'Em Andamento';
    } else {
      return 'Finalizado';
    }
  };

  const getStats = () => {
    const total = events.length;
    const now = new Date();
    const upcoming = events.filter(event => new Date(event.startDate) > now).length;
    const ongoing = events.filter(event => {
      const startDate = new Date(event.startDate);
      const endDate = event.endDate ? new Date(event.endDate) : null;
      return startDate <= now && endDate && endDate >= now;
    }).length;
    const finished = events.filter(event => {
      const endDate = event.endDate ? new Date(event.endDate) : null;
      return endDate && endDate < now;
    }).length;

    return { total, upcoming, ongoing, finished };
  };

  const stats = getStats();

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 overflow-x-hidden">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestão de Eventos</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Gerencie todos os eventos da instituição</p>
        </div>
        <Link
          to="/admin/eventos/novo"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300 flex items-center justify-center gap-2 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          Novo Evento
        </Link>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Total de Eventos</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Próximos</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.upcoming}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Em Andamento</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.ongoing}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            </div>
            <div className="ml-3 sm:ml-4">
              <p className="text-xs sm:text-sm font-medium text-gray-600">Finalizados</p>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{stats.finished}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 overflow-x-hidden">
        <div className="flex flex-col gap-4">
          {/* Search Bar */}
          <div className="w-full">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Pesquisar eventos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`px-4 py-2 rounded-lg border transition duration-300 flex items-center justify-center gap-2 ${
                  showFilters 
                    ? 'bg-blue-50 border-blue-200 text-blue-700' 
                    : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Filter className="w-4 h-4" />
                Filtros
              </button>

              {(searchQuery || statusFilter !== 'all') && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition duration-300 flex items-center justify-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Limpar
                </button>
              )}
            </div>

            {/* Active Filters Summary */}
            {(searchQuery || statusFilter !== 'all') && (
              <div className="text-sm text-gray-500 text-center sm:text-left">
                {searchQuery && <span className="mr-2">Busca: "{searchQuery}"</span>}
                {statusFilter !== 'all' && <span>Status: {statusFilter}</span>}
              </div>
            )}
          </div>

          {/* Filtros Expandidos */}
          {showFilters && (
            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'upcoming' | 'ongoing' | 'finished')}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">Todos os Status</option>
                    <option value="upcoming">Próximos</option>
                    <option value="ongoing">Em Andamento</option>
                    <option value="finished">Finalizados</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Lista de Eventos */}
      <div className="bg-white rounded-lg shadow-md overflow-x-hidden">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhum evento encontrado</p>
            <p className="text-gray-400 mt-2">Tente ajustar os filtros ou adicionar um novo evento</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto max-w-full">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Evento
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Data
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Local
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
                  {filteredEvents.map((event) => (
                    <tr key={event.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          {event.imageUrl ? (
                            <div className="flex-shrink-0 h-12 w-12 mr-4">
                              <img
                                className="h-12 w-12 rounded-lg object-cover"
                                src={event.imageUrl}
                                alt={event.title}
                              />
                            </div>
                          ) : (
                            <div className="flex-shrink-0 h-12 w-12 mr-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                              <Calendar className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {event.title}
                            </div>
                            <div className="text-sm text-gray-500 line-clamp-2">
                              {event.description.substring(0, 80)}...
                            </div>
                            {event.organizerName && (
                              <div className="text-xs text-gray-400 flex items-center mt-1">
                                <Users className="w-3 h-3 mr-1" />
                                {event.organizerName}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <CalendarDays className="w-4 h-4 mr-2 text-gray-400" />
                          <div>
                            <div>Início: {formatDate(event.startDate)}</div>
                            {event.endDate && (
                              <div>Fim: {formatDate(event.endDate)}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {event.location ? (
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                            {event.location}
                          </div>
                        ) : (
                          <span className="text-gray-400">Não especificado</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(event)}`}>
                          {getStatusText(event)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/admin/eventos/view/${event.id}`)}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 transition duration-150"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/admin/eventos/edit/${event.id}`)}
                            className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-indigo-50 transition duration-150"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(event.id)}
                            disabled={deletingEvent === event.id}
                            className={`text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 transition duration-150 ${
                              deletingEvent === event.id ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title="Excluir"
                          >
                            {deletingEvent === event.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden">
              <div className="divide-y divide-gray-200">
                {filteredEvents.map((event) => (
                  <div key={event.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start space-x-3">
                      {/* Event Image/Icon */}
                      {event.imageUrl ? (
                        <div className="flex-shrink-0 h-16 w-16">
                          <img
                            className="h-16 w-16 rounded-lg object-cover"
                            src={event.imageUrl}
                            alt={event.title}
                          />
                        </div>
                      ) : (
                        <div className="flex-shrink-0 h-16 w-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                          <Calendar className="w-8 h-8 text-white" />
                        </div>
                      )}

                      {/* Event Details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-semibold text-gray-900 truncate">
                              {event.title}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                              {event.description}
                            </p>
                          </div>
                          <div className="ml-2 flex-shrink-0">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(event)}`}>
                              {getStatusText(event)}
                            </span>
                          </div>
                        </div>

                        {/* Event Info */}
                        <div className="mt-3 space-y-2">
                          {/* Date */}
                          <div className="flex items-center text-sm text-gray-500">
                            <CalendarDays className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                            <div className="min-w-0 flex-1">
                              <div>Início: {formatDate(event.startDate)}</div>
                              {event.endDate && (
                                <div>Fim: {formatDate(event.endDate)}</div>
                              )}
                            </div>
                          </div>

                          {/* Location */}
                          {event.location && (
                            <div className="flex items-center text-sm text-gray-500">
                              <MapPin className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                              <span className="truncate">{event.location}</span>
                            </div>
                          )}

                          {/* Organizer */}
                          {event.organizerName && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Users className="w-4 h-4 mr-2 text-gray-400 flex-shrink-0" />
                              <span className="truncate">{event.organizerName}</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="mt-4 flex items-center justify-end space-x-2">
                          <button
                            onClick={() => navigate(`/admin/eventos/view/${event.id}`)}
                            className="text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition duration-150"
                            title="Visualizar"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => navigate(`/admin/eventos/edit/${event.id}`)}
                            className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition duration-150"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(event.id)}
                            disabled={deletingEvent === event.id}
                            className={`text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition duration-150 ${
                              deletingEvent === event.id ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                            title="Excluir"
                          >
                            {deletingEvent === event.id ? (
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600"></div>
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Resumo dos Filtros */}
      {filteredEvents.length > 0 && (
        <div className="text-sm text-gray-500 text-center">
          Mostrando {filteredEvents.length} de {events.length} eventos
          {(searchQuery || statusFilter !== 'all') && (
            <span className="ml-2">(filtrados)</span>
          )}
        </div>
      )}
    </div>
  );
};

export default EventsPage;
