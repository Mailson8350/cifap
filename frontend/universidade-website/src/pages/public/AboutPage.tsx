import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { institutionalInfoService } from '../../lib/api/institutionalInfoService';
import dsImage from '../../assets/ds.jpg';
import sdfsImage from '../../assets/sdfs.jpg';

// Função para obter descrição dos valores
const getValueDescription = (value: string): string => {
  const descriptions: { [key: string]: string } = {
    'Excelência': 'Buscamos a excelência em todas as nossas atividades, promovendo a qualidade do ensino, da pesquisa e da extensão.',
    'Inovação': 'Estimulamos o pensamento criativo e a busca por soluções inovadoras para os desafios contemporâneos.',
    'Ética': 'Pautamos nossas ações em princípios éticos, promovendo a integridade, a transparência e o respeito à diversidade.',
    'Responsabilidade Social': 'Assumimos o compromisso com o desenvolvimento sustentável e o bem-estar da sociedade.',
    'Compromisso com o aluno': 'Valorizamos a diversidade e promovemos um ambiente inclusivo, acessível e acolhedor para todos.',
    'Qualidade': 'Fomentamos a cooperação internacional e a formação de cidadãos globais, preparados para atuar em um mundo interconectado.'
  };
  
  return descriptions[value] || 'Valor fundamental que guia nossas ações e decisões institucionais.';
};

const AboutPage = () => {
  const [institutionalInfo, setInstitutionalInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInstitutionalInfo = async () => {
      try {
        setLoading(true);
        const data = await institutionalInfoService.getPublicInstitutionalInfo();
        setInstitutionalInfo(data);
      } catch (error) {
        console.error('Erro ao carregar informações institucionais:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInstitutionalInfo();
  }, []);

  return (
    <div className="min-h-screen">
      {/* Banner da página */}
      <section className="relative text-white py-12 sm:py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">Sobre o {institutionalInfo?.institution_name || 'Liceu Politécnico SOS'}</h1>
          <p className="text-base sm:text-lg lg:text-xl max-w-3xl">
            Conheça nossa história, missão, visão e os valores que nos guiam na formação técnica de jovens no ensino secundário.
          </p>
        </div>
      </section>

      {/* Conteúdo principal */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center mb-12 sm:mb-16">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Nossa História</h2>
              {loading ? (
                <p>Carregando informações...</p>
              ) : (
                <div className="prose max-w-none">
                  <p className="text-gray-700 mb-4">
                    {institutionalInfo?.history || 'Começamos com o Ensino Geral (7º-9º ano) e hoje contamos com 5 opções de formação: Ensino Geral e 4 cursos técnicos de nível secundário (10º-12º ano). Nossa infraestrutura cresceu para acompanhar essa expansão, com laboratórios modernos, oficinas equipadas, biblioteca completa e espaços de convivência que proporcionam uma experiência educativa enriquecedora.'}
                  </p>
                  <p className="text-gray-700">
                    Ao longo dos anos, formamos {institutionalInfo?.statistics?.total_students || 'centenas de'} alunos que hoje atuam em diversas áreas profissionais ou continuam seus estudos no ensino superior, contribuindo para o desenvolvimento económico e social da nossa comunidade.
                  </p>
                </div>
              )}
            </div>
            <div className="relative h-64 sm:h-80 lg:h-96 rounded-lg overflow-hidden shadow-lg mt-6 md:mt-0">
              <img 
                src={dsImage} 
                alt={`${institutionalInfo?.institution_name || 'Liceu Politécnico SOS'} - Campus Principal`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 items-center mb-12 sm:mb-16">
            <div className="order-2 md:order-1 relative h-64 sm:h-80 lg:h-96 rounded-lg overflow-hidden shadow-lg mt-6 md:mt-0">
              <img 
                src={sdfsImage} 
                alt={`${institutionalInfo?.institution_name || 'Liceu Politécnico SOS'} - Infraestrutura`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Missão e Visão</h2>
              <div className="mb-6 sm:mb-8">
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Nossa Missão</h3>
                <p className="text-gray-700">
                  {institutionalInfo?.mission || 'Formar jovens competentes, éticos e preparados para o futuro, através do Ensino Geral (7º-9º ano) e Cursos Técnicos (10º-12º ano), combinando teoria e prática para preparar os alunos tanto para o mercado de trabalho quanto para o ensino superior.'}
                </p>
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Nossa Visão</h3>
                <p className="text-gray-700">
                  {institutionalInfo?.vision || 'Ser reconhecido como uma instituição de referência na educação, destacando-se pela qualidade do Ensino Geral e dos Cursos Técnicos, inovação pedagógica e sucesso dos nossos alunos.'}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-12 sm:mb-16">
            <div className="relative mb-8 sm:mb-12">
              <div className="absolute inset-0 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 10%, transparent)' }}></div>
              <div className="relative p-6 sm:p-8 rounded-lg" style={{ backgroundImage: 'linear-gradient(to right, color-mix(in srgb, var(--brand-primary) 6%, white), color-mix(in srgb, var(--brand-secondary) 6%, white))' }}>
                <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Nossos Valores</h2>
                <div className="grid md:grid-cols-2 gap-6 sm:gap-8 items-center">
                  <div className="relative h-48 sm:h-56 lg:h-64 rounded-lg overflow-hidden shadow-lg">
                    <img 
                      src={dsImage} 
                      alt={`Valores da ${institutionalInfo?.institution_name || 'Instituição'}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 40%, transparent)' }}></div>
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                      <h3 className="text-white text-lg sm:text-xl lg:text-2xl font-bold text-center">
                        {institutionalInfo?.values && institutionalInfo.values.length > 0 
                          ? `${institutionalInfo.values[0]} e ${institutionalInfo.values[1] || 'Qualidade'}`
                          : 'Excelência e Qualidade'
                        }
                      </h3>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-700 text-base sm:text-lg leading-relaxed">
                      Nossos valores são os pilares que sustentam nossa missão educacional. 
                      Acreditamos que a combinação de {institutionalInfo?.values && institutionalInfo.values.length > 0 
                        ? institutionalInfo.values.slice(0, 3).join(', ')
                        : 'excelência, inovação e responsabilidade'
                      } forma não apenas profissionais competentes, mas cidadãos conscientes 
                      e preparados para contribuir positivamente para a sociedade.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {institutionalInfo?.values && institutionalInfo.values.length > 0 ? (
                institutionalInfo.values.map((value: string, index: number) => (
                  <div key={index} className="p-5 sm:p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>{value}</h3>
                    <p className="text-gray-700">
                      {getValueDescription(value)}
                    </p>
                  </div>
                ))
              ) : (
                // Fallback para valores padrão
                <>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Excelência</h3>
                    <p className="text-gray-700">
                      Buscamos a excelência em todas as nossas atividades, promovendo a qualidade do ensino, da pesquisa e da extensão.
                    </p>
                  </div>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Inovação</h3>
                    <p className="text-gray-700">
                      Estimulamos o pensamento criativo e a busca por soluções inovadoras para os desafios contemporâneos.
                    </p>
                  </div>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Ética</h3>
                    <p className="text-gray-700">
                      Pautamos nossas ações em princípios éticos, promovendo a integridade, a transparência e o respeito à diversidade.
                    </p>
                  </div>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Responsabilidade Social</h3>
                    <p className="text-gray-700">
                      Assumimos o compromisso com o desenvolvimento sustentável e o bem-estar da sociedade.
                    </p>
                  </div>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Compromisso com o aluno</h3>
                    <p className="text-gray-700">
                      Valorizamos a diversidade e promovemos um ambiente inclusivo, acessível e acolhedor para todos.
                    </p>
                  </div>
                  <div className="p-6 rounded-lg" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 6%, white)' }}>
                    <h3 className="text-xl font-semibold mb-3" style={{ color: 'var(--brand-primary, #1e3a8a)' }}>Qualidade</h3>
                    <p className="text-gray-700">
                      Fomentamos a cooperação internacional e a formação de cidadãos globais, preparados para atuar em um mundo interconectado.
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="bg-gray-50 p-6 sm:p-8 rounded-lg">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center">Estrutura Organizacional</h2>
            <div className="relative h-48 sm:h-56 lg:h-64 rounded-lg overflow-hidden shadow-lg mb-6 sm:mb-8">
              <img 
                src={sdfsImage} 
                alt={`Estrutura Organizacional - ${institutionalInfo?.institution_name || 'Instituição'}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0" style={{ backgroundColor: 'color-mix(in srgb, var(--brand-primary) 30%, transparent)' }}></div>
              <div className="absolute inset-0 flex items-center justify-center p-4">
                <h3 className="text-white text-lg sm:text-xl font-bold text-center">
                  Organização da {institutionalInfo?.institution_name || 'Instituição'}
                </h3>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Direção</h3>
                <p className="text-gray-700 mb-4">
                  A Direção é o órgão executivo superior da instituição, responsável por planejar, coordenar, supervisionar e controlar todas as atividades da instituição.
                </p>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Departamentos</h3>
                <ul className="list-disc pl-5 text-gray-700 mb-4 text-sm sm:text-base">
                  <li>Departamento de Ensino</li>
                  <li>Departamento de Administração</li>
                  <li>Departamento de Assuntos Estudantis</li>
                  <li>Departamento de Infraestrutura</li>
                </ul>
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Cursos e Áreas</h3>
                <ul className="list-disc pl-5 text-gray-700 mb-4 text-sm sm:text-base">
                  <li>Ensino Geral (7º-9º ano)</li>
                  <li>Técnico de Informática</li>
                  <li>Técnico de Construção Civil</li>
                  <li>Técnico de Administração</li>
                  <li>Técnico de Saúde Pública</li>
                </ul>
                <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Serviços de Apoio</h3>
                <ul className="list-disc pl-5 text-gray-700 text-sm sm:text-base">
                  <li>Biblioteca</li>
                  <li>Laboratórios</li>
                  <li>Oficinas Técnicas</li>
                  <li>Centro de Informática</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="relative py-12 sm:py-16 text-white" style={{ backgroundColor: 'var(--brand-secondary, #7c3aed)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center z-10">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">Faça parte da nossa história</h2>
          <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 max-w-3xl mx-auto">
            Conheça nossos {institutionalInfo?.statistics?.total_courses || 'cursos técnicos'} e descubra como podemos ajudar você a construir um futuro promissor.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap justify-center gap-3 sm:gap-4">
            <Link 
              to="/cursos" 
              className="px-6 py-3 bg-white font-semibold rounded-md transition duration-300 text-sm sm:text-base"
              style={{ color: 'var(--brand-secondary, #7c3aed)' }}
            >
              Explorar Cursos
            </Link>
            <Link 
              to="/contacto" 
              className="px-6 py-3 bg-transparent border-2 text-white font-semibold rounded-md transition duration-300 text-sm sm:text-base"
              style={{ borderColor: 'color-mix(in srgb, white 80%, transparent)' }}
            >
              Fale Connosco
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
