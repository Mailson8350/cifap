const PrivacyPage = () => {
  return (
    <div className="min-h-screen">
      <section className="relative text-white py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold mb-4">Política de Privacidade</h1>
          <p className="text-lg max-w-3xl">Como recolhemos, usamos e protegemos os seus dados.</p>
        </div>
      </section>
      <section className="py-12">
        <div className="container mx-auto px-4 prose max-w-4xl">
          <h2>Introdução</h2>
          <p>Valorizamos a privacidade dos utilizadores e cumprimos as melhores práticas de proteção de dados.</p>
          <h2>Dados Recolhidos</h2>
          <p>Podemos recolher dados de contacto e dados de utilização para melhorar os serviços.</p>
          <h2>Contacto</h2>
          <p>Para questões de privacidade, contacte-nos pelo email institucional.</p>
        </div>
      </section>
    </div>
  );
};

export default PrivacyPage;


