import React, { useState, useEffect } from 'react';
import { testimonialService, Testimonial } from '../../lib/api/testimonialService';
import { courseService, Course as BackendCourse } from '../../lib/api/courseService';
import { Star, Quote, Search, Filter, Users, Award, BookOpen, GraduationCap } from 'lucide-react';
import { resolveMediaUrl } from '../../lib/utils';

const TestimonialsPage = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [filteredTestimonials, setFilteredTestimonials] = useState<Testimonial[]>([]);
  const [courses, setCourses] = useState<BackendCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [testimonialsData, coursesData] = await Promise.all([
          testimonialService.getPublishedTestimonials(),
          courseService.getAllCourses()
        ]);
        setTestimonials(testimonialsData);
        setFilteredTestimonials(testimonialsData);
        setCourses(coursesData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    let filtered = testimonials;

    // Filtro por busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        testimonial =>
          testimonial.nome.toLowerCase().includes(query) ||
          testimonial.cargo.toLowerCase().includes(query) ||
          testimonial.conteudo.toLowerCase().includes(query)
      );
    }

    // Filtro por avaliação
    if (selectedRating !== null) {
      filtered = filtered.filter(testimonial => testimonial.avaliacao === selectedRating);
    }

    // Filtro por categoria (curso)
    if (selectedCategory !== 'todos') {
      filtered = filtered.filter(testimonial => 
        testimonial.cargo.toLowerCase().includes(selectedCategory.toLowerCase())
      );
    }

    setFilteredTestimonials(filtered);
  }, [testimonials, searchQuery, selectedRating, selectedCategory]);

  const ratings = [5, 4, 3, 2, 1];

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedRating(null);
    setSelectedCategory('todos');
  };

  const stats = [
    { number: testimonials.length, label: 'Testemunhas', icon: Users },
    { number: testimonials.filter(t => t.avaliacao === 5).length, label: '5 Estrelas', icon: Star },
    { number: Math.round(testimonials.reduce((acc, t) => acc + t.avaliacao, 0) / testimonials.length || 0), label: 'Avaliação Média', icon: Award },
    { number: courses.length, label: 'Cursos Disponíveis', icon: BookOpen }
  ];

  if (loading) {
    return (
      <div className="min-h-screen">
        {/* Hero Section */}
        <section className="relative text-white py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
          <div className="relative container mx-auto px-4 text-center z-10">
            <h1 className="text-4xl font-bold mb-4">Testemunhos</h1>
            <p className="text-xl max-w-3xl mx-auto">
              Conheça as histórias de sucesso dos nossos alunos, ex-alunos e parceiros.
            </p>
          </div>
        </section>

        {/* Loading */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="bg-white p-6 rounded-lg shadow">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 text-center z-10">
          <h1 className="text-4xl font-bold mb-4">Testemunhos</h1>
          <p className="text-xl max-w-3xl mx-auto">
            Conheça as histórias de sucesso dos nossos alunos, ex-alunos e parceiros. 
            Descubra como a formação técnica do Liceu Politécnico SOS transformou vidas e carreiras.
          </p>
        </div>
      </section>

      {/* Estatísticas */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-2">
                  <stat.icon className="w-8 h-8" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                </div>
                <div className="text-2xl font-bold text-gray-900">{stat.number}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filtros */}
      <section className="py-8 bg-white border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-6 items-center justify-between">
            {/* Busca */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar testemunhas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none"
                style={{ boxShadow: '0 0 0 2px transparent' }}
              />
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap gap-4 items-center">
              {/* Filtro por categoria */}
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  style={{ boxShadow: '0 0 0 2px transparent' }}
                >
                  <option value="todos">Todos os Cursos</option>
                  {courses.map((course) => (
                    <option key={course.id} value={course.nome?.toLowerCase() || ''}>
                      {course.nome || 'Curso sem nome'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro por avaliação */}
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-gray-500" />
                <select
                  value={selectedRating || ''}
                  onChange={(e) => setSelectedRating(e.target.value ? Number(e.target.value) : null)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none"
                  style={{ boxShadow: '0 0 0 2px transparent' }}
                >
                  <option value="">Todas as avaliações</option>
                  {ratings.map((rating) => (
                    <option key={rating} value={rating}>
                      {rating} {rating === 1 ? 'estrela' : 'estrelas'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Limpar filtros */}
              {(searchQuery || selectedRating !== null || selectedCategory !== 'todos') && (
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          </div>

          {/* Resultados */}
          <div className="mt-4 text-sm text-gray-600">
            {filteredTestimonials.length} de {testimonials.length} testemunhas encontradas
          </div>
        </div>
      </section>

      {/* Lista de Testemunhas */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {filteredTestimonials.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma testemunha encontrada</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery || selectedRating !== null || selectedCategory !== 'todos'
                  ? 'Tente ajustar os filtros de busca.'
                  : 'Ainda não há testemunhas publicadas.'}
              </p>
              {(searchQuery || selectedRating !== null || selectedCategory !== 'todos') && (
                <button
                  onClick={clearFilters}
                  className="px-6 py-2 text-white rounded-lg transition duration-300"
                  style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredTestimonials.map((testimonial) => (
                <div
                  key={testimonial.id}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
                >
                  {/* Avaliação com estrelas */}
                  <div className="flex items-center mb-4">
                    {[...Array(5)].map((_, index) => (
                      <Star
                        key={index}
                        className={`w-5 h-5 ${
                          index < testimonial.avaliacao
                            ? 'text-yellow-400 fill-current'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm text-gray-500">
                      ({testimonial.avaliacao}/5)
                    </span>
                  </div>

                  {/* Conteúdo da testemunha */}
                  <div className="mb-6">
                    <Quote className="w-8 h-8 mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                    <p className="text-gray-700 leading-relaxed italic">
                      "{testimonial.conteudo}"
                    </p>
                  </div>

                  {/* Informações do autor */}
                  <div className="flex items-center">
                    {testimonial.imagem_url ? (
                      <img
                        src={resolveMediaUrl(testimonial.imagem_url) || testimonial.imagem_url}
                        alt={testimonial.nome}
                        className="w-12 h-12 rounded-full object-cover mr-4"
                        onError={(e) => {
                          const imgElement = e.target as HTMLImageElement;
                          const parent = imgElement.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center mr-4">
                                <span class="text-white font-bold text-sm">
                                  ${testimonial.nome.charAt(0).toUpperCase()}
                                </span>
                              </div>
                            `;
                          }
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}>
                        <span className="text-white font-bold text-sm">
                          {testimonial.nome.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div>
                      <h4 className="font-semibold text-gray-900">{testimonial.nome}</h4>
                      <p className="text-sm text-gray-600">{testimonial.cargo}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(testimonial.data_criacao).toLocaleDateString('pt-PT')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative py-16 text-white" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 text-center z-10">
          <h2 className="text-3xl font-bold mb-4">Faça parte da nossa história</h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Se você é um aluno ou ex-aluno do Liceu Politécnico SOS, compartilhe sua experiência 
            e inspire outros jovens a seguir o caminho da formação técnica.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a 
              href="/candidatura" 
              className="px-8 py-4 font-bold rounded-lg transition duration-300"
              style={{ backgroundColor: 'var(--brand-accent, #10B981)', color: 'var(--text-primary, #111827)' }}
            >
              Candidatar-se Agora
            </a>
            <a 
              href="/contacto" 
              className="px-8 py-4 bg-transparent border-2 text-white font-semibold rounded-lg transition duration-300"
              style={{ borderColor: 'color-mix(in srgb, white 80%, transparent)' }}
            >
              Fale Connosco
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TestimonialsPage; 