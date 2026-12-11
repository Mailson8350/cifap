import React, { useState, useEffect } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle, AlertCircle, Users, Building, GraduationCap, UserCircle2, PhoneCall } from 'lucide-react';
import { contactService } from '../../lib/api';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';
import dsImage from '../../assets/ds.jpg';
import sdfsImage from '../../assets/sdfs.jpg';

interface ContactForm {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const ContactPage = () => {
  const [formData, setFormData] = useState<ContactForm>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [institutionalInfo, setInstitutionalInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    const fetchInstitutionalInfo = async () => {
      try {
        const data = await institutionalInfoService.getPublicInstitutionalInfo();
        setInstitutionalInfo(data);
        console.log('✅ Informações institucionais carregadas:', {
          supportContacts: data?.support_contacts?.length || 0,
          contacts: data?.support_contacts
        });
      } catch (error) {
        console.error('❌ Erro ao carregar informações institucionais:', error);
        // Manter dados anteriores em caso de erro para não quebrar a UI
      }
    };

    fetchInstitutionalInfo();
    
    // Recarregar dados a cada 30 segundos para manter sincronizado (opcional)
    // Pode ser removido se preferir que o usuário recarregue manualmente
    const interval = setInterval(fetchInstitutionalInfo, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitStatus('idle');

    try {
      await contactService.sendContactMessage(formData);
      setSubmitStatus('success');
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      setSubmitStatus('error');
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: <MapPin className="w-full h-full" />,
      title: 'Endereço',
      content: institutionalInfo?.contact?.address || 'Rua da Universidade, nº 123, Bairro de Ajuda, Bissau, Guiné-Bissau',
      color: 'text-blue-600'
    },
    {
      icon: <Phone className="w-full h-full" />,
      title: 'Telefone',
      content: institutionalInfo?.contact?.phone || '+245 123 456 789',
      color: 'text-green-600'
    },
    {
      icon: <Mail className="w-full h-full" />,
      title: 'Email',
      content: institutionalInfo?.contact?.email || 'info@liceupolitesos.gw',
      color: 'text-purple-600'
    },
    {
      icon: <Clock className="w-full h-full" />,
      title: 'Horário de Funcionamento',
      content: institutionalInfo?.contact?.working_hours || 'Segunda a Sexta: 8h00-17h00\nSábado: 8h00-12h00',
      color: 'text-orange-600'
    }
  ];

  const supportContacts = institutionalInfo?.support_contacts || [];

  const subjects = [
    'Informações sobre Cursos',
    'Candidaturas',
    'Agendamento de Visita',
    'Parcerias',
    'Outros'
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative text-white py-12 sm:py-16 lg:py-20" style={{ backgroundImage: 'linear-gradient(to right, var(--brand-primary, #1e3a8a), var(--brand-secondary, #7c3aed))' }}>
        <div className="absolute inset-0">
          <img 
            src={dsImage} 
            alt={`Campus do ${institutionalInfo?.institution_name || 'Liceu Politécnico SOS'}`}
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(to right, color-mix(in srgb, var(--brand-primary) 80%, transparent), color-mix(in srgb, var(--brand-secondary) 80%, transparent))' }}></div>
        </div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">Contacte-nos</h1>
          <p className="text-base sm:text-lg lg:text-xl max-w-3xl mx-auto leading-relaxed px-4">
            Estamos aqui para ajudar! Entre em contacto connosco para esclarecer dúvidas, 
            obter informações sobre candidaturas ou agendar uma visita às nossas instalações.
          </p>
        </div>
      </section>

      {/* Informações de Contacto */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center mb-8 sm:mb-12">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Informações de Contacto</h2>
              <p className="text-gray-600 text-base sm:text-lg mb-6 sm:mb-8">
                Estamos sempre disponíveis para atender às suas necessidades. 
                Entre em contacto connosco através dos canais abaixo ou visite-nos pessoalmente.
              </p>
              <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                {contactInfo.map((info, index) => (
                  <div key={index} className="bg-white p-5 sm:p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow border-l-4" style={{ borderColor: 'var(--brand-primary, #1e3a8a)' }}>
                    <div className={`mb-3 flex items-center`} style={{ color: 'var(--brand-primary, #1e3a8a)' }}>
                      <div className="w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0">{info.icon}</div>
                      <h3 className="text-base sm:text-lg font-semibold ml-2 sm:ml-3">{info.title}</h3>
                    </div>
                    <p className="text-gray-600 whitespace-pre-line text-sm sm:text-base">{info.content}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative h-64 sm:h-80 lg:h-96 rounded-lg overflow-hidden shadow-lg mt-6 lg:mt-0">
              <img 
                src={sdfsImage} 
                alt={`Instalações do ${institutionalInfo?.institution_name || 'Liceu Politécnico SOS'}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 30%, transparent)' }}></div>
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <div className="text-center text-white">
                  <Building className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4" />
                  <h3 className="text-xl sm:text-2xl font-bold">Visite-nos</h3>
                  <p className="text-base sm:text-lg">Conheça nossas instalações</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        {supportContacts.length > 0 && (
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-12">
            <div className="bg-white rounded-lg shadow-md p-6 sm:p-8">
              <div className="flex items-center justify-between flex-wrap gap-4 mb-6 sm:mb-8">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Equipa de Apoio</h2>
                  <p className="text-gray-600 mt-2 max-w-2xl text-sm sm:text-base">
                    Entre em contacto diretamente com os responsáveis pedagógicos, diretores de turma e equipa de suporte para esclarecer dúvidas específicas.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {supportContacts.map((member: any, index: number) => (
                  <div key={`contact-${member.name}-${member.role}-${index}`} className="border border-gray-200 rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-lg transition-shadow bg-white">
                    <div className="flex items-center gap-3 mb-3 sm:mb-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                        <UserCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base sm:text-lg font-semibold text-gray-900 truncate">{member.name}</h3>
                        <p className="text-xs sm:text-sm text-blue-600 font-medium truncate">{member.role}</p>
                      </div>
                    </div>
                    <div className="space-y-2 sm:space-y-3 text-xs sm:text-sm text-gray-600">
                      {member.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <a href={`mailto:${member.email}`} className="text-blue-600 hover:underline">
                            {member.email}
                          </a>
                        </div>
                      )}
                      {member.phone && (
                        <div className="flex items-center gap-2">
                          <PhoneCall className="w-4 h-4 text-gray-400" />
                          <a href={`tel:${member.phone}`} className="text-blue-600 hover:underline">
                            {member.phone}
                          </a>
                        </div>
                      )}
                      {member.availability && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-gray-400" />
                          <span>{member.availability}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Formulário de Contacto */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
              {/* Formulário */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Envie-nos uma Mensagem</h2>
                <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">
                  Preencha o formulário abaixo e entraremos em contacto consigo o mais rapidamente possível.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:border-transparent text-sm sm:text-base"
                        style={{ outline: 'none', boxShadow: '0 0 0 2px transparent' }}
                        placeholder="Seu nome completo"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:border-transparent text-sm sm:text-base"
                        style={{ outline: 'none', boxShadow: '0 0 0 2px transparent' }}
                        placeholder="seu@email.com"
                      />
                    </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      Telefone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:border-transparent text-sm sm:text-base"
                      style={{ outline: 'none', boxShadow: '0 0 0 2px transparent' }}
                      placeholder="+245 9X XXX XXXX"
                    />
                  </div>
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                      Assunto *
                    </label>
                    <select
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:border-transparent text-sm sm:text-base"
                      style={{ outline: 'none', boxShadow: '0 0 0 2px transparent' }}
                    >
                      <option value="">Selecione um assunto</option>
                      {subjects.map((subject, index) => (
                        <option key={index} value={subject}>{subject}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Mensagem *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={6}
                      className="w-full px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:border-transparent text-sm sm:text-base resize-y"
                      style={{ outline: 'none', boxShadow: '0 0 0 2px transparent' }}
                      placeholder="Escreva sua mensagem aqui..."
                    />
                  </div>

                  {/* Status Messages */}
                  {submitStatus === 'success' && (
                    <div className="flex items-start sm:items-center p-3 sm:p-4 bg-green-50 border border-green-200 rounded-md">
                      <CheckCircle className="w-5 h-5 text-green-600 mr-2 flex-shrink-0 mt-0.5 sm:mt-0" />
                      <span className="text-sm sm:text-base text-green-800">Mensagem enviada com sucesso! Entraremos em contacto em breve.</span>
                    </div>
                  )}

                  {submitStatus === 'error' && (
                    <div className="flex items-start sm:items-center p-3 sm:p-4 bg-red-50 border border-red-200 rounded-md">
                      <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5 sm:mt-0" />
                      <span className="text-sm sm:text-base text-red-800">Erro ao enviar mensagem. Tente novamente.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full text-white py-3 sm:py-3.5 px-6 rounded-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm sm:text-base font-semibold"
                    style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                        Enviando...
                      </div>
                    ) : (
                      <>
                        <Send className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                        Enviar Mensagem
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Informações Adicionais */}
              <div className="mt-8 lg:mt-0">
                <h3 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Por que nos contactar?</h3>
                <div className="space-y-4 sm:space-y-6">
                  <div className="p-5 sm:p-6 rounded-lg border-l-4" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 8%, white)', borderLeftColor: 'var(--brand-primary, #1e3a8a)' }}>
                    <div className="flex items-start">
                      <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8 mr-3 sm:mr-4 mt-1 flex-shrink-0" style={{ color: 'var(--brand-primary, #1e3a8a)' }} />
                      <div>
                        <h4 className="text-base sm:text-lg font-semibold mb-2 text-blue-800">Informações sobre Cursos</h4>
                        <p className="text-sm sm:text-base text-gray-700">
                          Obtenha informações detalhadas sobre nossos cursos técnicos, 
                          requisitos de admissão e oportunidades de carreira.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-green-50 p-5 sm:p-6 rounded-lg border-l-4 border-green-500">
                    <div className="flex items-start">
                      <Users className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="text-base sm:text-lg font-semibold mb-2 text-green-800">Processo de Candidatura</h4>
                        <p className="text-sm sm:text-base text-gray-700">
                          Tire suas dúvidas sobre o processo de candidatura, 
                          documentação necessária e prazos importantes.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-purple-50 p-5 sm:p-6 rounded-lg border-l-4 border-purple-500">
                    <div className="flex items-start">
                      <Building className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="text-base sm:text-lg font-semibold mb-2 text-purple-800">Agendamento de Visita</h4>
                        <p className="text-sm sm:text-base text-gray-700">
                          Agende uma visita às nossas instalações e conheça 
                          de perto nossa infraestrutura e metodologia de ensino.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 p-5 sm:p-6 rounded-lg border-l-4 border-orange-500">
                    <div className="flex items-start">
                      <Mail className="w-6 h-6 sm:w-8 sm:h-8 text-orange-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                      <div>
                        <h4 className="text-base sm:text-lg font-semibold mb-2 text-orange-800">Parcerias e Colaborações</h4>
                        <p className="text-sm sm:text-base text-gray-700">
                          Interessado em estabelecer parcerias? 
                          Entre em contacto para discutir possíveis colaborações.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mapa e Localização */}
      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">Nossa Localização</h2>
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="relative h-64 sm:h-80 lg:h-96">
                <img 
                  src={dsImage} 
                  alt="Localização do Liceu Politécnico SOS" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 40%, transparent)' }}></div>
                <div className="absolute inset-0 flex items-center justify-center p-4">
                  <div className="text-center text-white bg-black bg-opacity-50 p-6 sm:p-8 rounded-lg">
                    <MapPin className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4" />
                    <h3 className="text-xl sm:text-2xl font-bold mb-2">Liceu Politécnico SOS</h3>
                    <p className="text-base sm:text-lg mb-2">Rua da Universidade, nº 123</p>
                    <p className="text-base sm:text-lg mb-2">Bairro de Ajuda, Bissau</p>
                    <p className="text-base sm:text-lg">Guiné-Bissau</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Rápido */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">Perguntas Frequentes</h2>
          <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-md border-l-4 border-blue-500">
              <div className="flex items-start">
                <GraduationCap className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Como posso candidatar-me a um curso?</h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    Pode candidatar-se através do nosso site, preenchendo o formulário de candidatura 
                    online ou contactando-nos diretamente para obter mais informações.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-md border-l-4 border-green-500">
              <div className="flex items-start">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Quais são os requisitos de admissão?</h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    Os requisitos variam conforme o curso. Geralmente incluem conclusão do ensino básico 
                    e aprovação em testes de admissão específicos.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-lg shadow-md border-l-4 border-purple-500">
              <div className="flex items-start">
                <Building className="w-6 h-6 sm:w-8 sm:h-8 text-purple-600 mr-3 sm:mr-4 mt-1 flex-shrink-0" />
                <div>
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Posso agendar uma visita às instalações?</h3>
                  <p className="text-sm sm:text-base text-gray-600">
                    Sim! Pode agendar uma visita através do nosso formulário de contacto 
                    ou ligando diretamente para o nosso número de telefone.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
