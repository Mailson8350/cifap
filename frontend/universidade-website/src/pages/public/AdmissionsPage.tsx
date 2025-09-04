import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';
import { courseService, Course } from '../../lib/api/courseService';
import { 
  Calendar, 
  FileText, 
  GraduationCap, 
  Users, 
  Clock, 
  CheckCircle,
  ArrowRight,
  Download,
  Mail,
  Phone
} from 'lucide-react';

const AdmissionsPage = () => {
  const [activeTab, setActiveTab] = useState('inscricoes');
  const [institutionalInfo, setInstitutionalInfo] = useState<any>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const admissionSteps = [
    {
      step: 1,
      title: "Informação e Orientação",
      description: "Conheça nossos cursos e participe das sessões de orientação",
      icon: Users
    },
    {
      step: 2,
      title: "Inscrição",
      description: "Preencha o formulário de inscrição online",
      icon: FileText
    },
    {
      step: 3,
      title: "Documentação",
      description: "Entregue os documentos necessários",
      icon: FileText
    },
    {
      step: 4,
      title: "Entrevista",
      description: "Participe da entrevista de seleção",
      icon: Users
    },
    {
      step: 5,
      title: "Matrícula",
      description: "Efetive sua matrícula e comece sua formação",
      icon: CheckCircle
    }
  ];

  const requiredDocuments = [
    "Cédula de identidade (cópia)",
    "Certificado de conclusão do ensino básico",
    "Histórico escolar",
    "2 fotografias tipo passe",
    "Comprovativo de residência",
    "Certificado médico (se aplicável)"
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Carregar informações institucionais
        const infoData = await institutionalInfoService.getPublicInstitutionalInfo();
        setInstitutionalInfo(infoData);
        
        // Carregar cursos ativos
        const coursesData = await courseService.getActiveCourses();
        setCourses(coursesData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
        // Em caso de erro, usar dados padrão
        setCourses([
          {
            id: 1,
            nome: "Ensino Geral",
            descricao: "Formação geral do 7º ao 9º ano",
            area: "Ensino Geral",
            duracao: "3 anos",
            status: "ativo"
          },
          {
            id: 2,
            nome: "Técnico de Informática",
            descricao: "Formação técnica em informática",
            area: "Tecnologia",
            duracao: "3 anos",
            status: "ativo"
          },
          {
            id: 3,
            nome: "Técnico de Construção Civil",
            descricao: "Formação técnica em construção civil",
            area: "Construção",
            duracao: "3 anos",
            status: "ativo"
          },
          {
            id: 4,
            nome: "Técnico de Administração",
            descricao: "Formação técnica em administração",
            area: "Administração",
            duracao: "3 anos",
            status: "ativo"
          },
          {
            id: 5,
            nome: "Técnico de Saúde Pública",
            descricao: "Formação técnica em saúde pública",
            area: "Saúde",
            duracao: "3 anos",
            status: "ativo"
          }
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white py-20" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 text-center z-10">
          <h1 className="text-5xl font-bold mb-6">Admissões 2024/2025</h1>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Bem-vindo ao processo de admissão do {institutionalInfo?.institution_name || 'nosso instituto'}.
            Inscrições abertas para os cursos técnicos do Liceu Politécnico SOS. 
            Transforme seu futuro com uma formação técnica de qualidade.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/candidatura" 
              className="px-8 py-4 font-bold rounded-lg transition duration-300 flex items-center gap-2"
              style={{ backgroundColor: 'var(--brand-accent, #10B981)', color: 'var(--text-primary, #111827)' }}
            >
              Candidatar-se Agora
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="#calendario" 
              className="px-8 py-4 bg-transparent border-2 text-white font-semibold rounded-lg transition duration-300"
              style={{ borderColor: 'color-mix(in srgb, white 80%, transparent)' }}
            >
              Ver Calendário
            </a>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <section className="bg-white py-8 border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setActiveTab('inscricoes')}
              className={`px-6 py-3 rounded-lg font-semibold transition duration-300 ${
                activeTab === 'inscricoes' 
                  ? '' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              style={activeTab === 'inscricoes' ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
            >
              Inscrições
            </button>
            <button
              onClick={() => setActiveTab('calendario')}
              className={`px-6 py-3 rounded-lg font-semibold transition duration-300 ${
                activeTab === 'calendario' 
                  ? '' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              style={activeTab === 'calendario' ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
            >
              Calendário
            </button>
            <button
              onClick={() => setActiveTab('documentos')}
              className={`px-6 py-3 rounded-lg font-semibold transition duration-300 ${
                activeTab === 'documentos' 
                  ? '' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              style={activeTab === 'documentos' ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
            >
              Documentos
            </button>
            <button
              onClick={() => setActiveTab('cursos')}
              className={`px-6 py-3 rounded-lg font-semibold transition duration-300 ${
                activeTab === 'cursos' 
                  ? '' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
              style={activeTab === 'cursos' ? { backgroundColor: 'var(--brand-secondary, #7c3aed)', color: '#fff' } : {}}
            >
              Cursos Disponíveis
            </button>
          </div>
        </div>
      </section>

      {/* Tab Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {/* Inscrições Tab */}
          {activeTab === 'inscricoes' && (
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Processo de Inscrição</h2>
              
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-2xl font-semibold mb-6">Requisitos de Admissão</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                      <span>Idade mínima: 15 anos</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                      <span>Conclusão do ensino básico (9º ano)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                      <span>Interesse pela área técnica escolhida</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-6 h-6 text-green-600 mt-1 flex-shrink-0" />
                      <span>Disponibilidade para formação em tempo integral</span>
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-2xl font-semibold mb-6">Critérios de Seleção</h3>
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, white)' }}>
                      <h4 className="font-semibold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Média do Ensino Básico (40%)</h4>
                      <p className="text-sm text-gray-600">Nota média das disciplinas do 7º ao 9º ano</p>
                    </div>
                    <div className="p-4 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, white)' }}>
                      <h4 className="font-semibold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Entrevista (30%)</h4>
                      <p className="text-sm text-gray-600">Motivação e interesse pela área técnica</p>
                    </div>
                    <div className="p-4 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, white)' }}>
                      <h4 className="font-semibold mb-2" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Teste de Aptidão (30%)</h4>
                      <p className="text-sm text-gray-600">Avaliação de conhecimentos básicos</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 text-center">
                <Link 
                  to="/candidatura"
                  className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition duration-300"
                >
                  Iniciar Inscrição
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          )}

          {/* Calendário Tab */}
          {activeTab === 'calendario' && (
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Calendário de Admissões</h2>
              
              <div className="space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Período de Inscrições</h3>
                      <p className="text-gray-600">15 de Janeiro - 30 de Março de 2024</p>
                    </div>
                  </div>
                  <p className="text-gray-700">Inscrições online e presenciais para todos os cursos técnicos.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                      <FileText className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Entrega de Documentos</h3>
                      <p className="text-gray-600">1 de Fevereiro - 15 de Abril de 2024</p>
                    </div>
                  </div>
                  <p className="text-gray-700">Prazo para entrega de toda a documentação necessária.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Users className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Entrevistas e Testes</h3>
                      <p className="text-gray-600">20 de Abril - 10 de Maio de 2024</p>
                    </div>
                  </div>
                  <p className="text-gray-700">Realização das entrevistas e testes de aptidão.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Resultados</h3>
                      <p className="text-gray-600">20 de Maio de 2024</p>
                    </div>
                  </div>
                  <p className="text-gray-700">Divulgação da lista de candidatos admitidos.</p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold">Matrículas</h3>
                      <p className="text-gray-600">25 de Maio - 15 de Junho de 2024</p>
                    </div>
                  </div>
                  <p className="text-gray-700">Período para efetivação das matrículas dos candidatos admitidos.</p>
                </div>
              </div>
            </div>
          )}

          {/* Documentos Tab */}
          {activeTab === 'documentos' && (
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Documentação Necessária</h2>
              
              <div className="grid md:grid-cols-2 gap-12">
                <div>
                  <h3 className="text-2xl font-semibold mb-6">Documentos Obrigatórios</h3>
                  <ul className="space-y-4">
                    {requiredDocuments.map((doc, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <FileText className="w-5 h-5 mt-1 flex-shrink-0" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h3 className="text-2xl font-semibold mb-6">Informações Importantes</h3>
                  <div className="space-y-4">
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-yellow-800 mb-2">Documentos Originais</h4>
                      <p className="text-sm text-yellow-700">Todos os documentos devem ser apresentados em original para verificação.</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">Cópias Autenticadas</h4>
                      <p className="text-sm text-blue-700">As cópias devem ser autenticadas por notário ou funcionário autorizado.</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-800 mb-2">Prazo de Entrega</h4>
                      <p className="text-sm text-green-700">Documentos devem ser entregues até 15 de Abril de 2024.</p>
                    </div>
                  </div>
                  
                  <div className="mt-6">
                    <a 
                      href="#" 
                      className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
                    >
                      <Download className="w-5 h-5" />
                      Download da Lista Completa
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Cursos Tab */}
          {activeTab === 'cursos' && (
            <div className="max-w-6xl mx-auto">
              <h2 className="text-3xl font-bold text-center mb-12">Cursos Técnicos Disponíveis</h2>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                  <p className="text-center py-12">Carregando cursos...</p>
                ) : courses.length === 0 ? (
                  <p className="text-center py-12">Nenhum curso disponível no momento.</p>
                ) : (
                  courses.map((course, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition duration-300">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold text-gray-900">{course.nome}</h3>
                                                 <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                           {course.status === 'ativo' ? 'Disponível' : 'Indisponível'}
                         </span>
                       </div>
                       
                       <div className="space-y-3 mb-6">
                         <div className="flex items-center gap-2 text-gray-600">
                           <Clock className="w-4 h-4" />
                           <span>Duração: {course.duracao || '3 anos'}</span>
                         </div>
                         <div className="flex items-center gap-2 text-gray-600">
                           <Calendar className="w-4 h-4" />
                           <span>Área: {course.area || 'Geral'}</span>
                         </div>
                      </div>
                      
                      <Link 
                        to={`/cursos/${course.nome.toLowerCase().replace(/\s+/g, '-')}`}
                        className="block w-full text-center px-4 py-2 text-white font-semibold rounded-lg transition duration-300"
                        style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                      >
                        Saber Mais
                      </Link>
                    </div>
                  ))
                )}
              </div>
              
              <div className="mt-12 text-center">
                <Link 
                  to="/cursos"
                  className="inline-flex items-center gap-2 px-8 py-4 text-white font-bold rounded-lg transition duration-300"
                  style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                >
                  Ver Todos os Cursos
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-8">Precisa de Ajuda?</h2>
            <p className="text-xl text-gray-600 mb-8">
              Nossa equipa está disponível para esclarecer todas as suas dúvidas sobre o processo de admissão.
            </p>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center gap-3 mb-4">
                  <Mail className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-semibold">Email</h3>
                </div>
                <p className="text-gray-600">admissoes@liceupolitesos.edu.gw</p>
                <p className="text-sm text-gray-500 mt-2">Resposta em 24 horas</p>
              </div>
              
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center gap-3 mb-4">
                  <Phone className="w-6 h-6 text-blue-600" />
                  <h3 className="text-xl font-semibold">Telefone</h3>
                </div>
                <p className="text-gray-600">+245 123 456 789</p>
                <p className="text-sm text-gray-500 mt-2">Seg-Sex: 8h-17h</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AdmissionsPage; 