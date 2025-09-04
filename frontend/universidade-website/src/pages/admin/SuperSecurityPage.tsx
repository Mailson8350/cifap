import { useState } from 'react';
import SuperAdminLayout from '../../components/admin/SuperAdminLayout';
import { useAuth } from '../../contexts/AuthContext';
import { systemService } from '../../lib/api/systemService';

const SuperSecurityPage = () => {
  const { user, changePassword } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState<number>(0);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }
    if (newPassword.length < 8) {
      setError('A nova senha deve ter pelo menos 8 caracteres.');
      return;
    }
    try {
      setLoading(true);
      await changePassword(currentPassword, newPassword);
      setSuccess('Senha alterada com sucesso.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err?.message || 'Não foi possível alterar a senha.');
    } finally {
      setLoading(false);
    }
  };

  const requestShutdown = async () => {
    try {
      setError(null);
      if (!currentPassword) { setError('Informe sua senha.'); return; }
      setLoading(true);
      await systemService.requestShutdown(currentPassword);
      setOtpStep(true);
      setSuccess('Código enviado ao seu e-mail.');
      setTimeout(()=> setSuccess(null), 3000);
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Falha ao solicitar paragem.');
      setCooldown(60);
      const id = setInterval(()=> setCooldown((c)=>{ if (c<=1){ clearInterval(id); return 0;} return c-1; }), 1000);
    } finally {
      setLoading(false);
    }
  };

  const confirmShutdown = async () => {
    try {
      setError(null);
      if (!otp || otp.length !== 6) { setError('OTP inválido.'); return; }
      setLoading(true);
      await systemService.confirmShutdown(otp);
      // Se retornar, o servidor vai encerrar imediatamente depois
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Falha ao confirmar paragem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SuperAdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Segurança do Super Admin</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">{error}</div>
        )}
        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">{success}</div>
        )}

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Alterar Senha</h2>
          <form className="space-y-4" onSubmit={onSubmit}>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-1">Senha Atual</label>
                <input type="password" className="border p-2 rounded w-full" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Nova Senha</label>
                <input type="password" className="border p-2 rounded w-full" value={newPassword} onChange={(e)=>setNewPassword(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-1">Confirmar Nova Senha</label>
                <input type="password" className="border p-2 rounded w-full" value={confirmPassword} onChange={(e)=>setConfirmPassword(e.target.value)} required />
              </div>
            </div>
            <button type="submit" disabled={loading} className={`px-4 py-2 bg-blue-600 text-white rounded ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}>Salvar Nova Senha</button>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-2">Boas práticas</h2>
          <ul className="list-disc pl-6 text-sm text-gray-700 space-y-1">
            <li>Use senhas longas (12+), únicas e com caracteres especiais.</li>
            <li>Ative 2FA no provedor de e-mail da conta do super admin.</li>
            <li>Restrinja o acesso ao painel via VPN ou IPs confiáveis quando possível.</li>
            <li>Mantenha o navegador e sistema operacional atualizados.</li>
          </ul>
        </div>

        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4 text-red-700">Paragem Suprema do Sistema</h2>
          <p className="text-sm text-gray-600 mb-4">Esta ação encerra o servidor imediatamente. Só use em emergências.</p>
          {!otpStep && (
            <div className="space-y-3">
              <input type="password" className="border p-2 rounded w-full" placeholder="Sua senha" value={currentPassword} onChange={(e)=>setCurrentPassword(e.target.value)} />
              <button disabled={loading || cooldown>0} onClick={requestShutdown} className={`px-4 py-2 bg-red-700 text-white rounded ${loading||cooldown>0?'opacity-70 cursor-not-allowed':''}`}>
                {cooldown>0 ? `Tentar novamente em ${cooldown}s` : 'Solicitar Código e Iniciar Paragem'}
              </button>
            </div>
          )}
          {otpStep && (
            <div className="space-y-3">
              <input className="border p-2 rounded w-full" placeholder="Código OTP (6 dígitos)" value={otp} onChange={(e)=>setOtp(e.target.value)} />
              <button disabled={loading} onClick={confirmShutdown} className={`px-4 py-2 bg-red-800 text-white rounded ${loading?'opacity-70 cursor-not-allowed':''}`}>Confirmar Paragem</button>
            </div>
          )}
        </div>

      </div>
    </SuperAdminLayout>
  );
};

export default SuperSecurityPage;


