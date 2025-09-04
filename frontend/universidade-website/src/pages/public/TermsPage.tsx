const TermsPage = () => {
  return (
    <div className="min-h-screen">
      <section className="relative text-white py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold mb-4">Termos de Uso</h1>
          <p className="text-lg max-w-3xl">Regras para utilização do site e dos serviços.</p>
        </div>
      </section>
      <section className="py-12">
        <div className="container mx-auto px-4 prose max-w-4xl">
          <h2>Aceitação</h2>
          <p>Ao utilizar o site, você concorda com estes termos.</p>
          <h2>Responsabilidades</h2>
          <p>O utilizador concorda em usar o site de forma responsável.</p>
          <h2>Alterações</h2>
          <p>Podemos atualizar estes termos periodicamente.</p>
        </div>
      </section>
    </div>
  );
};

export default TermsPage;


