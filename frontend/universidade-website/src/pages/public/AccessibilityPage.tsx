const AccessibilityPage = () => {
  return (
    <div className="min-h-screen">
      <section className="relative text-white py-16" style={{ backgroundColor: 'var(--brand-primary, #1e3a8a)' }}>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0,0,0,0.2)' }}></div>
        <div className="relative container mx-auto px-4 z-10">
          <h1 className="text-4xl font-bold mb-4">Acessibilidade</h1>
          <p className="text-lg max-w-3xl">Compromisso com a inclusão e acesso para todos.</p>
        </div>
      </section>
      <section className="py-12">
        <div className="container mx-auto px-4 prose max-w-4xl">
          <h2>Padrões</h2>
          <p>Buscamos conformidade com WCAG e boas práticas de acessibilidade.</p>
          <h2>Feedback</h2>
          <p>Se encontrar barreiras de acesso, contacte-nos para melhorar.</p>
        </div>
      </section>
    </div>
  );
};

export default AccessibilityPage;


