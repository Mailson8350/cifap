import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/admin/SuperAdminLayout';
import { settingsService, type SystemSettings } from '../../lib/api/settingsService';

const SuperSettingsPage = () => {
  const [flags, setFlags] = useState<SystemSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await settingsService.get();
        setFlags(data);
      } catch (e: any) {
        setError(e?.message || 'Falha ao carregar configurações');
      }
    };
    load();
  }, []);

  const toggle = async (key: keyof SystemSettings, value: boolean) => {
    try {
      const next = { ...(flags as SystemSettings), [key]: value } as SystemSettings;
      setFlags(next);
      await settingsService.update({ [key]: value } as Partial<SystemSettings>);
    } catch (e: any) {
      setError(e?.message || 'Falha ao atualizar');
    }
  };

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Configurações Globais</h1>
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
        )}
        <div className="bg-white rounded-xl shadow p-6">
          {!flags && <div className="text-sm text-gray-500">A carregar...</div>}
          {flags && (
            <div className="grid md:grid-cols-2 gap-4">
              {Object.entries({
                Cursos: 'enable_courses',
                Eventos: 'enable_events',
                Notícias: 'enable_news',
                Galeria: 'enable_gallery',
                Testemunhos: 'enable_testimonials',
                Candidaturas: 'enable_applications',
                Contactos: 'enable_contacts',
              }).map(([label, key]) => (
                <label key={key} className="flex items-center justify-between p-3 border rounded-lg">
                  <span className="text-sm text-gray-700">{label}</span>
                  <input
                    type="checkbox"
                    checked={(flags as any)[key]}
                    onChange={(e) => toggle(key as keyof SystemSettings, e.target.checked)}
                    className="w-5 h-5"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </SuperAdminLayout>
  );
};

export default SuperSettingsPage;


