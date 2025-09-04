import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';

const SuperLoginPage = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@universidade.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated && ((user as any)?.role === 'superadmin' || (user as any)?.cargo === 'superadmin')) {
    return <Navigate to="/super" replace />;
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);
      await login(email, password);
      navigate('/super');
    } catch (err: any) {
      setError(err?.message || 'Falha no login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={onSubmit} className="bg-white p-6 rounded-xl shadow w-full max-w-sm space-y-3">
        <h1 className="text-xl font-bold">Super Admin Login</h1>
        {error && <div className="bg-red-50 text-red-700 border border-red-200 p-2 rounded">{error}</div>}
        <input className="border p-2 rounded w-full" placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} />
        <input className="border p-2 rounded w-full" placeholder="Senha" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />
        <button type="submit" className="w-full bg-blue-600 text-white rounded p-2">Entrar</button>
      </form>
    </div>
  );
};

export default SuperLoginPage;


