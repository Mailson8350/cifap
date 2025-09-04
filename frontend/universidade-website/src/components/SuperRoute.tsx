import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../lib/api/api';

type Props = { children: ReactNode };

const SuperRoute = ({ children }: Props) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/super/login" replace />;
  const role = (user as any).role || (user as any).cargo;
  try {
    api.defaults.headers.common['X-User-Email'] = (user as any).email;
  } catch {}
  if (role !== 'superadmin') return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
};

export default SuperRoute;


