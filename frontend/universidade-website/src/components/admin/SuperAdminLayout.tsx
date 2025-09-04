import { Link } from 'react-router-dom';
import { ReactNode, useEffect, useState } from 'react';
import { institutionService, type Institution } from '../../lib/api/institutionService';
import { useAuth } from '../../contexts/AuthContext';

const SuperAdminLayout = ({ children }: { children: ReactNode }) => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [activeInst, setActiveInst] = useState<number | ''>('');
  const { logout } = useAuth();

  useEffect(() => {
    const load = async () => {
      try {
        const data = await institutionService.list();
        setInstitutions(data);
        const stored = localStorage.getItem('activeInstitutionId');
        if (stored) {
          try {
            const id = JSON.parse(stored);
            setActiveInst(id || '');
          } catch {}
        }
      } catch {}
    };
    load();
  }, []);

  useEffect(() => {
    if (!activeInst) return;
    localStorage.setItem('activeInstitutionId', JSON.stringify(activeInst));
    // Update axios default header dynamically
    try {
      const { default: api } = require('../../lib/api/api');
      api.defaults.headers.common['X-Institution-Id'] = String(activeInst);
    } catch {}
  }, [activeInst]);

  const handleLogout = () => {
    try {
      const { default: api } = require('../../lib/api/api');
      delete api.defaults.headers.common['X-User-Email'];
      delete api.defaults.headers.common['X-Institution-Id'];
    } catch {}
    try { localStorage.removeItem('userEmail'); } catch {}
    try { localStorage.removeItem('activeInstitutionId'); } catch {}
    try { localStorage.removeItem('authToken'); } catch {}
    try { localStorage.removeItem('user'); } catch {}
    try { localStorage.removeItem('isAuthenticated'); } catch {}
    try { logout(); } catch {}
    window.location.href = '/super/login';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm h-16 flex items-center">
        <div className="container mx-auto px-4 flex justify-between">
          <Link to="/super" className="font-bold text-blue-700">Super Admin</Link>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Instituição ativa:</span>
              <select
                className="border p-1 rounded text-sm"
                value={activeInst}
                onChange={(e)=> setActiveInst(Number(e.target.value) || '')}
              >
                <option value="">Selecione</option>
                {institutions.map(i => (
                  <option key={i.id} value={i.id}>{i.name}</option>
                ))}
              </select>
            </div>
            <Link to="/admin/dashboard" className="text-sm text-gray-600 hover:text-gray-900">Voltar ao Admin</Link>
            <button
              onClick={handleLogout}
              className="text-sm text-red-600 hover:text-red-800 border border-red-200 px-2 py-1 rounded"
            >
              Sair
            </button>
          </div>
        </div>
      </nav>
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <aside className="bg-white rounded-xl shadow p-4">
            <div className="space-y-2 text-sm">
              <Link to="/super" className="block px-3 py-2 rounded hover:bg-gray-100">Dashboard</Link>
              <Link to="/super/instituicoes" className="block px-3 py-2 rounded hover:bg-gray-100">Instituições</Link>
              <Link to="/super/configuracoes" className="block px-3 py-2 rounded hover:bg-gray-100">Configurações</Link>
              <Link to="/super/seguranca" className="block px-3 py-2 rounded hover:bg-gray-100">Segurança</Link>
            </div>
          </aside>
          <main className="md:col-span-3">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminLayout;


