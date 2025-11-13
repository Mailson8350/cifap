import React, { useState, useEffect } from 'react';
import { testimonialService, Testimonial } from '../lib/api/testimonialService';
import { Star, Quote } from 'lucide-react';
import { resolveMediaUrl } from '../lib/utils';
import FallbackImage from './FallbackImage';

const TestimonialsSection: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        setLoading(true);
        const data = await testimonialService.getPublishedTestimonials();
        
        // Verificar se data é um array válido
        if (Array.isArray(data)) {
          // Limitar a 6 testemunhas para a seção da homepage
          setTestimonials(data.slice(0, 6));
        } else {
          console.error('Dados de testemunhas inválidos:', data);
          setTestimonials([]);
        }
      } catch (error) {
        console.error('Erro ao carregar testemunhas:', error);
        setTestimonials([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTestimonials();
  }, []);

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">O que nossos alunos dizem</h2>
            <p className="text-lg text-gray-600">Carregando testemunhas...</p>
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null; // Não exibir seção se não houver testemunhas
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">O que nossos alunos dizem</h2>
          <p className="text-lg text-gray-600">
            Conheça a experiência de quem já passou pelo Liceu Politécnico SOS
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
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
              </div>

              {/* Conteúdo da testemunha */}
              <div className="mb-6">
                <Quote className="w-8 h-8 text-blue-600 mb-3" />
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
                            <span class="text-white font-bold text-lg">
                              ${testimonial.nome.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        `;
                      }
                    }}
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center mr-4">
                    <span className="text-white font-bold text-lg">
                      {testimonial.nome.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.nome}</h4>
                  <p className="text-sm text-gray-600">{testimonial.cargo}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Botão para ver mais testemunhas */}
        {testimonials.length >= 6 && (
          <div className="text-center mt-12">
            <a 
              href="/testemunhos"
              className="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
            >
              Ver mais testemunhas
            </a>
          </div>
        )}
      </div>
    </section>
  );
};

export default TestimonialsSection; 