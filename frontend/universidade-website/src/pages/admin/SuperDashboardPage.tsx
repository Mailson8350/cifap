import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/admin/SuperAdminLayout';
import { institutionService } from '../../lib/api/institutionService';

const SuperDashboardPage = () => {
  const [stats, setStats] = useState<{ institutions: number; active: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const list = await institutionService.list();
        const active = list.filter(i => i.active).length;
        setStats({ institutions: list.length, active });
      } catch (e: any) {
        setError(e?.message || 'Falha ao carregar estatísticas');
      }
    };
    load();
  }, []);

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Painel do Super Admin</h1>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Instituições</div>
            <div className="text-2xl font-semibold">{stats?.institutions ?? '—'}</div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Ativas</div>
            <div className="text-2xl font-semibold">{stats?.active ?? '—'}</div>
          </div>
          <div className="bg-white rounded-xl shadow p-4">
            <div className="text-sm text-gray-500">Globais</div>
            <div className="text-2xl font-semibold">Flags configuradas</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="text-lg font-semibold mb-2">Ações rápidas</h2>
          <div className="flex gap-2 flex-wrap">
            <a href="/super/instituicoes" className="px-3 py-2 bg-blue-600 text-white rounded">Gerir Instituições</a>
            <a href="/super/configuracoes" className="px-3 py-2 bg-purple-600 text-white rounded">Configurações Globais</a>
            <a href="/super/seguranca" className="px-3 py-2 bg-gray-700 text-white rounded">Segurança</a>
          </div>
        </div>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperDashboardPage;


