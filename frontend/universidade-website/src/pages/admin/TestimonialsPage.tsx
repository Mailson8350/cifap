import React, { useState, useEffect } from 'react';
import { testimonialService, Testimonial } from '../../lib/api/testimonialService';
import { Plus, Edit, Trash2, Eye, EyeOff, Star, UploadCloud } from 'lucide-react';
import { uploadAnyImage } from '../../lib/api/galleryService';
import { resolveMediaUrl } from '../../lib/utils';

const TestimonialsPage: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [formData, setFormData] = useState({
    nome: '',
    cargo: '',
    conteudo: '',
    imagem_url: '',
    avaliacao: 5,
    publicado: false
  });
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const data = await testimonialService.getAllTestimonials();
      setTestimonials(data);
    } catch (error) {
      console.error('Erro ao carregar testemunhas:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingTestimonial) {
        await testimonialService.updateTestimonial(editingTestimonial.id, formData);
      } else {
        await testimonialService.createTestimonial(formData);
      }
      
      setShowModal(false);
      setEditingTestimonial(null);
      resetForm();
      fetchTestimonials();
    } catch (error) {
      console.error('Erro ao salvar testemunha:', error);
    }
  };

  const handleEdit = (testimonial: Testimonial) => {
    setEditingTestimonial(testimonial);
    setFormData({
      nome: testimonial.nome,
      cargo: testimonial.cargo,
      conteudo: testimonial.conteudo,
      imagem_url: testimonial.imagem_url || '',
      avaliacao: testimonial.avaliacao,
      publicado: testimonial.publicado
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Tem certeza que deseja excluir esta testemunha?')) {
      try {
        await testimonialService.deleteTestimonial(id);
        fetchTestimonials();
      } catch (error) {
        console.error('Erro ao excluir testemunha:', error);
      }
    }
  };

  const handleTogglePublish = async (id: number) => {
    try {
      await testimonialService.togglePublish(id);
      fetchTestimonials();
    } catch (error) {
      console.error('Erro ao alternar publicação:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      nome: '',
      cargo: '',
      conteudo: '',
      imagem_url: '',
      avaliacao: 5,
      publicado: false
    });
  };

  const openModal = () => {
    setEditingTestimonial(null);
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTestimonial(null);
    resetForm();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white p-6 rounded-lg shadow">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Testemunhas</h1>
            <p className="text-gray-600 mt-2">
              Gerencie as testemunhas dos alunos e ex-alunos
            </p>
          </div>
          <button
            onClick={openModal}
            className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300 flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Nova Testemunha
          </button>
        </div>

        {/* Lista de testemunhas */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Autor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cargo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avaliação
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Data
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {testimonials.map((testimonial) => (
                  <tr key={testimonial.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {testimonial.imagem_url ? (
                          <img
                            src={resolveMediaUrl(testimonial.imagem_url) || testimonial.imagem_url}
                            alt={testimonial.nome}
                            className="w-10 h-10 rounded-full object-cover mr-3"
                            onError={(e) => {
                              const imgElement = e.target as HTMLImageElement;
                              const parent = imgElement.parentElement;
                              if (parent) {
                                parent.innerHTML = `
                                  <div class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center mr-3">
                                    <span class="text-white font-bold text-sm">
                                      ${testimonial.nome.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                `;
                              }
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center mr-3">
                            <span className="text-white font-bold text-sm">
                              {testimonial.nome.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {testimonial.nome}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {testimonial.cargo}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, index) => (
                          <Star
                            key={index}
                            className={`w-4 h-4 ${
                              index < testimonial.avaliacao
                                ? 'text-yellow-400 fill-current'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          testimonial.publicado
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {testimonial.publicado ? 'Publicado' : 'Rascunho'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(testimonial.data_criacao).toLocaleDateString('pt-PT')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleTogglePublish(testimonial.id)}
                          className="text-gray-400 hover:text-gray-600"
                          title={testimonial.publicado ? 'Despublicar' : 'Publicar'}
                        >
                          {testimonial.publicado ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleEdit(testimonial)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Editar"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(testimonial.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingTestimonial ? 'Editar Testemunha' : 'Nova Testemunha'}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cargo *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.cargo}
                    onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Conteúdo *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.conteudo}
                  onChange={(e) => setFormData({ ...formData, conteudo: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Escreva a testemunha aqui..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto do autor (opcional)
                </label>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Enviar ficheiro</label>
                    <div className="flex items-center gap-3">
                      <label className={`inline-flex items-center px-4 py-2 border rounded-md cursor-pointer ${uploadingImage ? 'opacity-60 cursor-not-allowed' : 'hover:bg-gray-50'}`}>
                        <UploadCloud className="w-4 h-4 mr-2" />
                        {uploadingImage ? 'Enviando...' : 'Escolher imagem'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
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
                          }}
                          disabled={uploadingImage}
                        />
                      </label>
                      {formData.imagem_url && (
                        <button type="button" onClick={() => setFormData({ ...formData, imagem_url: '' })} className="text-sm text-gray-600 hover:text-gray-800">
                          Limpar
                        </button>
                      )}
                    </div>
                    {formData.imagem_url && (
                      <div className="mt-3">
                        <img
                          src={resolveMediaUrl(formData.imagem_url) || formData.imagem_url}
                          alt="Pré-visualização"
                          className="h-20 rounded border object-cover"
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Ou informar URL</label>
                    <input
                      type="url"
                      value={formData.imagem_url}
                      onChange={(e) => setFormData({ ...formData, imagem_url: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://exemplo.com/imagem.jpg"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Avaliação
                  </label>
                  <select
                    value={formData.avaliacao}
                    onChange={(e) => setFormData({ ...formData, avaliacao: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <option key={rating} value={rating}>
                        {rating} {rating === 1 ? 'estrela' : 'estrelas'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="publicado"
                    checked={formData.publicado}
                    onChange={(e) => setFormData({ ...formData, publicado: e.target.checked })}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label htmlFor="publicado" className="ml-2 block text-sm text-gray-900">
                    Publicar imediatamente
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-4 pt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition duration-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
                >
                  {editingTestimonial ? 'Atualizar' : 'Criar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestimonialsPage; 