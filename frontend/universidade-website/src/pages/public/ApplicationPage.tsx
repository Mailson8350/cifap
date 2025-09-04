import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService } from '../../lib/api/courseService';
import { applicationService } from '../../lib/api/applicationService';

interface Course {
  id: number;
  nome: string;
  descricao: string;
  area?: string;
  duracao?: string;
  coordenador_id?: number;
  coordenador_nome?: string;
  status: 'ativo' | 'inativo';
  data_criacao?: string;
}

interface FormData {
  fullName: string;
  birthDate: string;
  email: string;
  phone: string;
  courseId: string;
  idDocument: File | null;
  schoolYear: string; // Novo campo
  generalLevel?: string; // Novo campo para Ensino Geral
}

interface FormErrors {
  fullName?: string;
  birthDate?: string;
  email?: string;
  phone?: string;
  courseId?: string;
  idDocument?: string;
  submit?: string;
  schoolYear?: string;
  generalLevel?: string;
}

const ApplicationPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [applicationCode, setApplicationCode] = useState('');
  
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    birthDate: '',
    email: '',
    phone: '',
    courseId: '',
    idDocument: null,
    schoolYear: '',
    generalLevel: '',
  });
  
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        // Buscar cursos ativos do backend
        const availableCourses = await courseService.getActiveCourses();
        setCourses(availableCourses);
      } catch (error) {
        console.error('Erro ao carregar cursos:', error);
        // Fallback para cursos básicos em caso de erro
        const fallbackCourses: Course[] = [
          {
            id: 1,
            nome: 'Informática',
            descricao: 'Formação técnica em informática',
            area: 'Tecnologia',
            duracao: '3 anos',
            status: 'ativo'
          },
          {
            id: 2,
            nome: 'Construção Civil',
            descricao: 'Formação técnica em construção civil',
            area: 'Construção',
            duracao: '3 anos',
            status: 'ativo'
          },
          {
            id: 3,
            nome: 'Administração',
            descricao: 'Formação técnica em administração',
            area: 'Gestão',
            duracao: '3 anos',
            status: 'ativo'
          }
        ];
        setCourses(fallbackCourses);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Limpar erro do campo quando o usuário digita
    if (errors[name as keyof FormErrors]) {
      setErrors({
        ...errors,
        [name]: undefined
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      setFormData({
        ...formData,
        [name]: files[0]
      });
      
      // Limpar erro do campo quando o usuário seleciona um arquivo
      if (errors[name as keyof FormErrors]) {
        setErrors({
          ...errors,
          [name]: undefined
        });
      }
    }
  };

  const validateForm = () => {
    const newErrors: FormErrors = {};
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Nome completo é obrigatório';
    }
    
    if (!formData.birthDate) {
      newErrors.birthDate = 'Data de nascimento é obrigatória';
    } else {
      const birthDate = new Date(formData.birthDate);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      
      if (age < 12) {
        newErrors.birthDate = 'Você deve ter pelo menos 12 anos para se inscrever';
      }
    }
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }
    
    if (!formData.phone.trim()) {
      newErrors.phone = 'Telefone é obrigatório';
    }
    
    if (!formData.courseId) {
      newErrors.courseId = 'Selecione um curso';
    }
    
    if (!formData.idDocument) {
      newErrors.idDocument = 'BI/Cartão de Cidadão é obrigatório';
    } else if (formData.idDocument.size > 5 * 1024 * 1024) {
      newErrors.idDocument = 'O arquivo deve ter no máximo 5MB';
    }

    if (!formData.schoolYear) {
      newErrors.schoolYear = 'Informe o ano escolar atual';
    } else {
             // Se for curso técnico, só pode 10º ano
       const selectedCourse = courses.find(c => c.id === parseInt(formData.courseId));
       if (selectedCourse && selectedCourse.nome.includes('Técnico')) {
         if (formData.schoolYear !== '10') {
           newErrors.schoolYear = 'Apenas alunos do 10º ano podem se inscrever em cursos técnicos';
         }
       }
       // Se for Ensino Geral, precisa escolher nível
       if (selectedCourse && selectedCourse.nome === 'Ensino Geral') {
         if (!formData.generalLevel) {
           newErrors.generalLevel = 'Selecione o nível pretendido (7º, 8º ou 9º ano)';
         }
       }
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
      setSubmitting(true);
      
      // Encontrar o curso selecionado para obter o nome
      const selectedCourse = courses.find(course => course.id === parseInt(formData.courseId));
      
      // Criar objeto de inscrição
      const applicationData = {
        nome_candidato: formData.fullName,
        email: formData.email,
        telefone: formData.phone,
        curso_id: parseInt(formData.courseId),
        documento_cpf: formData.idDocument ? formData.idDocument.name : 'documento.pdf', // Simulado
        observacoes: `Data de nascimento: ${formData.birthDate}${formData.generalLevel ? `, Nível: ${formData.generalLevel}º ano` : ''}`
      };
      
      // Simular envio da inscrição
      const response = await applicationService.createApplication(applicationData);
      
      // Usar o código gerado pelo backend
      setApplicationCode(response.codigo_candidatura);
      setSubmitted(true);
      
    } catch (error) {
      console.error('Erro ao enviar inscrição:', error);
      setErrors({
        ...errors,
        submit: 'Erro ao enviar inscrição. Por favor, tente novamente.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = () => {
    navigate('/candidatura/status');
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50">
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto text-center">
              <div className="bg-white rounded-lg shadow-md p-8">
                <div className="text-green-600 text-6xl mb-4">✅</div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Inscrição Enviada com Sucesso!
                </h1>
                <p className="text-lg text-gray-600 mb-6">
                  A sua inscrição para o teste de admissão foi recebida e está sendo processada.
                </p>
                
                <div className="rounded-lg p-6 mb-6" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, white)', border: '1px solid', borderColor: 'color-mix(in srgb, var(--brand-primary) 25%, white)' }}>
                  <h2 className="text-xl font-semibold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Código de Inscrição</h2>
                  <p className="text-2xl font-bold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>{applicationCode}</p>
                  <p className="text-sm" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>
                    Guarde este código para verificar o status da sua inscrição.
                  </p>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
                  <h3 className="text-lg font-semibold text-yellow-800 mb-2">Próximos Passos</h3>
                  <ul className="text-left text-yellow-700 space-y-2">
                    <li>• Receberá um email com a data e hora do teste de admissão</li>
                    <li>• Compareça no local indicado com o seu BI/Cartão de Cidadão</li>
                    <li>• O teste será realizado nas instalações da escola</li>
                    <li>• Os resultados serão comunicados por email e telefone</li>
                  </ul>
                </div>
                
                <div className="space-y-4">
                  <button
                    onClick={() => navigate('/candidatura/status')}
                    className="w-full px-6 py-3 text-white font-semibold rounded-md transition duration-300"
                    style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                  >
                    Verificar Status da Inscrição
                  </button>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        fullName: '',
                        birthDate: '',
                        email: '',
                        phone: '',
                        courseId: '',
                        idDocument: null,
                        schoolYear: '',
                        generalLevel: '',
                      });
                    }}
                    className="w-full px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-md hover:bg-gray-300 transition duration-300"
                  >
                    Nova Inscrição
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="relative text-white py-16" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold mb-4">Inscrição para Teste de Admissão</h1>
          <p className="text-xl max-w-3xl mx-auto">
            Preencha o formulário abaixo para se inscrever no teste de admissão do Liceu Politécnico SOS. 
            Após a inscrição, receberá informações sobre a data e local do teste.
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-6">Formulário de Inscrição</h2>
              
              {errors.submit && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <p className="text-red-700">{errors.submit}</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Informações Pessoais */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Informações Pessoais</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-gray-700 font-medium mb-2">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.fullName ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none`}
                        placeholder="Digite seu nome completo"
                      />
                      {errors.fullName && (
                        <p className="text-red-500 text-sm mt-1 error-message">{errors.fullName}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="birthDate" className="block text-gray-700 font-medium mb-2">
                        Data de Nascimento *
                      </label>
                      <input
                        type="date"
                        id="birthDate"
                        name="birthDate"
                        value={formData.birthDate}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.birthDate ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none`}
                      />
                      {errors.birthDate && (
                        <p className="text-red-500 text-sm mt-1 error-message">{errors.birthDate}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-gray-700 font-medium mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none`}
                        placeholder="seu@email.com"
                      />
                      {errors.email && (
                        <p className="text-red-500 text-sm mt-1 error-message">{errors.email}</p>
                      )}
                    </div>
                    
                    <div>
                      <label htmlFor="phone" className="block text-gray-700 font-medium mb-2">
                        Telefone *
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.phone ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none`}
                        placeholder="+351 123 456 789"
                      />
                      {errors.phone && (
                        <p className="text-red-500 text-sm mt-1 error-message">{errors.phone}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Seleção de Curso */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Curso de Interesse</h3>
                  <div>
                    <label htmlFor="courseId" className="block text-gray-700 font-medium mb-2">
                      Selecione o Curso *
                    </label>
                                         <select
                       id="courseId"
                       name="courseId"
                       value={formData.courseId}
                       onChange={handleInputChange}
                       className={`w-full p-3 border ${errors.courseId ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                     >
                       <option value="">Selecione um curso</option>
                       {courses.map((course) => (
                         <option key={course.id} value={course.id}>
                           {course.nome} - {course.area || 'Geral'} ({course.duracao || '3 anos'})
                         </option>
                       ))}
                     </select>
                    {errors.courseId && (
                      <p className="text-red-500 text-sm mt-1 error-message">{errors.courseId}</p>
                    )}
                  </div>
                                     {/* Se for Ensino Geral, mostrar seleção de nível */}
                   {courses.find(c => c.id === parseInt(formData.courseId))?.nome === 'Ensino Geral' && (
                    <div className="mt-4">
                      <label htmlFor="generalLevel" className="block text-gray-700 font-medium mb-2">
                        Nível Pretendido (Ensino Geral) *
                      </label>
                      <select
                        id="generalLevel"
                        name="generalLevel"
                        value={formData.generalLevel}
                        onChange={handleInputChange}
                        className={`w-full p-3 border ${errors.generalLevel ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      >
                        <option value="">Selecione o nível</option>
                        <option value="7">7º ano</option>
                        <option value="8">8º ano</option>
                        <option value="9">9º ano</option>
                      </select>
                      {errors.generalLevel && (
                        <p className="text-red-500 text-sm mt-1 error-message">{errors.generalLevel}</p>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Ano Escolar Atual */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Informações Escolares</h3>
                  <div>
                    <label htmlFor="schoolYear" className="block text-gray-700 font-medium mb-2">
                      Ano Escolar Atual *
                    </label>
                    <select
                      id="schoolYear"
                      name="schoolYear"
                      value={formData.schoolYear}
                      onChange={handleInputChange}
                      className={`w-full p-3 border ${errors.schoolYear ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    >
                      <option value="">Selecione o ano escolar</option>
                      <option value="7">7º ano</option>
                      <option value="8">8º ano</option>
                      <option value="9">9º ano</option>
                      <option value="10">10º ano</option>
                      <option value="11">11º ano</option>
                      <option value="12">12º ano</option>
                    </select>
                    {errors.schoolYear && (
                      <p className="text-red-500 text-sm mt-1 error-message">{errors.schoolYear}</p>
                    )}
                  </div>
                </div>
                
                {/* Documento */}
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">Documento de Identificação</h3>
                  <div>
                    <label htmlFor="idDocument" className="block text-gray-700 font-medium mb-2">
                      BI/Cartão de Cidadão (PDF/JPG/PNG) *
                    </label>
                    <input
                      type="file"
                      id="idDocument"
                      name="idDocument"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleFileChange}
                      className={`w-full p-3 border ${errors.idDocument ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    {errors.idDocument && (
                      <p className="text-red-500 text-sm mt-1 error-message">{errors.idDocument}</p>
                    )}
                    <p className="text-sm text-gray-600 mt-1">Máximo 5MB - Será necessário apresentar o original no dia do teste</p>
                  </div>
                </div>
                
                <div className="border-t pt-6">
                  <div className="flex flex-wrap justify-between items-center">
                    <p className="text-gray-600 mb-4 md:mb-0">
                      * Campos obrigatórios
                    </p>
                    <div className="flex flex-wrap gap-4">
                      <button
                        type="button"
                        onClick={() => navigate('/cursos')}
                        className="px-6 py-3 bg-gray-200 text-gray-800 font-semibold rounded-md hover:bg-gray-300 transition duration-300"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className={`px-6 py-3 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 transition duration-300 ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                      >
                        {submitting ? 'Enviando...' : 'Enviar Inscrição'}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
          
          {/* Verificar Status */}
          <div className="mt-8 bg-gray-50 rounded-lg p-6 text-center">
            <h3 className="text-xl font-bold mb-2">Já se inscreveu?</h3>
            <p className="text-gray-600 mb-4">
              Verifique o status da sua inscrição utilizando o código recebido.
            </p>
            <button
              onClick={handleCheckStatus}
              className="px-6 py-3 bg-blue-100 text-blue-800 font-semibold rounded-md hover:bg-blue-200 transition duration-300"
            >
              Verificar Status da Inscrição
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ApplicationPage; 