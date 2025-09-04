import { useEffect, useState } from 'react';
import SuperAdminLayout from '../../components/admin/SuperAdminLayout';
import { institutionService, type Institution } from '../../lib/api/institutionService';

const InstitutionsPage = () => {
  const [items, setItems] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<Institution>>({ name: '', acronym: '', contact_email: '', domain: '', active: true });
  const [adminForm, setAdminForm] = useState<{ nome: string; email: string; senha?: string }>({ nome: '', email: '' });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [instFlags, setInstFlags] = useState<any | null>(null);
  const [selectedActive, setSelectedActive] = useState<boolean | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await institutionService.list();
      setItems(data);
    } catch (e: any) {
      setError(e?.message || 'Falha ao carregar instituições');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const loadInstSettings = async () => {
      if (!selectedId) return setInstFlags(null);
      try {
        const data = await institutionService.getSettings(selectedId);
        setInstFlags(data);
      } catch {}
    };
    loadInstSettings();
  }, [selectedId]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      if (selectedId) {
        await institutionService.update(selectedId, form);
      } else {
        await institutionService.create(form);
      }
      setForm({ name: '', acronym: '', contact_email: '', active: true });
      setSelectedId(null);
      await load();
    } catch (e: any) {
      setError(e?.message || 'Falha ao salvar');
    }
  };

  const remove = async (id: number) => {
    if (!confirm('Remover instituição?')) return;
    try {
      await institutionService.remove(id);
      await load();
    } catch (e: any) {
      setError(e?.message || 'Falha ao remover');
    }
  };

  const createAdmin = async (id: number) => {
    if (!adminForm.nome || !adminForm.email) {
      setError('Preencha nome e email do admin');
      return;
    }
    try {
      await institutionService.createAdmin(id, adminForm);
      setAdminForm({ nome: '', email: '' });
      alert('Admin criado');
    } catch (e: any) {
      setError(e?.message || 'Falha ao criar admin');
    }
  };

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Instituições</h1>
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>}

        <form onSubmit={submit} className="bg-white rounded-xl shadow p-4 space-y-3">
          <div className="grid md:grid-cols-4 gap-3">
            <input className="border p-2 rounded" placeholder="Nome" value={form.name || ''} onChange={(e)=>setForm({...form, name: e.target.value})} />
            <input className="border p-2 rounded" placeholder="Sigla" value={form.acronym || ''} onChange={(e)=>setForm({...form, acronym: e.target.value})} />
            <input className="border p-2 rounded" placeholder="Email de contacto" value={form.contact_email || ''} onChange={(e)=>setForm({...form, contact_email: e.target.value})} />
            <input className="border p-2 rounded" placeholder="Domínio (ex: inst.seudominio.com)" value={form.domain || ''} onChange={(e)=>setForm({...form, domain: e.target.value})} />
            <label className="inline-flex items-center space-x-2">
              <input type="checkbox" checked={!!form.active} onChange={(e)=>setForm({...form, active: e.target.checked})} />
              <span>Ativa</span>
            </label>
          </div>
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">{selectedId ? 'Atualizar' : 'Criar'}</button>
            {selectedId && <button type="button" className="px-4 py-2 bg-gray-300 rounded" onClick={()=>{setSelectedId(null); setForm({ name:'', acronym:'', contact_email:'', active:true });}}>Cancelar</button>}
          </div>
        </form>

        <div className="bg-white rounded-xl shadow">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="p-3">Nome</th>
                <th className="p-3">Sigla</th>
                <th className="p-3">Email</th>
                <th className="p-3">Ativa</th>
                <th className="p-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td className="p-3" colSpan={5}>A carregar...</td></tr>
              )}
              {!loading && items.map((i)=> (
                <tr key={i.id} className={`border-b ${selectedId === i.id ? 'bg-gray-50' : ''}`}>
                  <td className="p-3">{i.name}</td>
                  <td className="p-3">{i.acronym}</td>
                  <td className="p-3">{i.contact_email}</td>
                  <td className="p-3">{i.active ? 'Sim' : 'Não'}</td>
                  <td className="p-3 space-x-2">
                    <button className="px-3 py-1 bg-gray-200 rounded" onClick={()=>{setSelectedId(i.id); setSelectedActive(i.active); setForm({ name:i.name, acronym:i.acronym, contact_email:i.contact_email, domain:i.domain, active:i.active });}}>Selecionar</button>
                    <button className="px-3 py-1 bg-red-600 text-white rounded" onClick={()=>remove(i.id)}>Remover</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Estado da Instituição</h2>
          {!selectedId && <div className="text-sm text-gray-500">Selecione uma instituição acima</div>}
          {selectedId && (
            <label className="flex items-center justify-between p-3 border rounded-lg max-w-xl">
              <span className="text-sm text-gray-700">Instituição ativa</span>
              <input
                type="checkbox"
                checked={!!selectedActive}
                onChange={async (e) => {
                  const next = e.target.checked;
                  setSelectedActive(next);
                  try {
                    await institutionService.update(selectedId!, { active: next });
                    await load();
                  } catch (err) {
                    setError('Não foi possível atualizar estado.');
                  }
                }}
                className="w-5 h-5"
              />
            </label>
          )}
        </div>

        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Criar Admin da Instituição</h2>
          <div className="grid md:grid-cols-4 gap-3">
            <select className="border p-2 rounded" onChange={(e)=>setSelectedId(Number(e.target.value) || null)} value={selectedId || ''}>
              <option value="">Selecione a instituição</option>
              {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
            </select>
            <input className="border p-2 rounded" placeholder="Nome" value={adminForm.nome} onChange={(e)=>setAdminForm({...adminForm, nome:e.target.value})} />
            <input className="border p-2 rounded" placeholder="Email" value={adminForm.email} onChange={(e)=>setAdminForm({...adminForm, email:e.target.value})} />
            <input className="border p-2 rounded" placeholder="Senha (opcional)" type="password" value={adminForm.senha || ''} onChange={(e)=>setAdminForm({...adminForm, senha:e.target.value})} />
          </div>
          <div className="mt-3">
            <button disabled={!selectedId} className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-50" onClick={()=> selectedId && createAdmin(selectedId)}>Criar Admin</button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow p-4">
          <h2 className="font-semibold mb-3">Configurações da Instituição</h2>
          {!selectedId && <div className="text-sm text-gray-500">Selecione uma instituição acima</div>}
          {selectedId && !instFlags && <div className="text-sm text-gray-500">A carregar...</div>}
          {selectedId && instFlags && (
            <div className="grid md:grid-cols-2 gap-3">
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
                    checked={(instFlags as any)[key]}
                    onChange={async (e) => {
                      const next = { ...(instFlags as any), [key]: e.target.checked };
                      setInstFlags(next);
                      try {
                        await institutionService.updateSettings(selectedId!, { [key]: e.target.checked });
                      } catch {}
                    }}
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

export default InstitutionsPage;


