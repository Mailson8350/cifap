import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api } from '../lib/api/api';

interface User {
  id: number;
  username?: string;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'EDITOR' | 'VIEWER' | string;
  department?: string;
  phone?: string;
  avatar?: string;
  lastLogin: string;
  createdAt: string;
  permissions: string[];
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);

  // Tentar restaurar sessão do localStorage e/ou backend
  useEffect(() => {
    const stored = localStorage.getItem('user');
    const storedAuth = localStorage.getItem('isAuthenticated');
    if (stored && storedAuth === 'true') {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed);
        setIsAuthenticated(true);
      } catch {}
    }
  }, []);

  const login = async (username: string, password: string) => {
    setLoading(true);
    try {
      // Aceitar email ou nome de utilizador
      let emailToUse = username;
      if (!username.includes('@')) {
        try {
          const usersRes = await api.get('/usuarios');
          const lista = Array.isArray(usersRes.data) ? usersRes.data : [];
          const found = lista.find((u: any) => (u?.nome || '').toLowerCase() === username.toLowerCase());
          if (found?.email) {
            emailToUse = found.email;
          }
        } catch {}
      }

      // Backend espera { email, senha }
      const response = await api.post('/login', { email: emailToUse, senha: password });
      const backendUser = response.data?.usuario;
      if (!backendUser) throw new Error('Resposta de login inválida');

      const mappedUser: User = {
        id: backendUser.id,
        username: backendUser.nome,
        email: backendUser.email,
        fullName: backendUser.nome,
        role: (backendUser.cargo || 'ADMIN') as User['role'],
        department: undefined,
        phone: undefined,
        avatar: undefined,
        lastLogin: backendUser.ultimo_acesso || new Date().toISOString(),
        createdAt: backendUser.data_criacao || new Date().toISOString(),
        permissions: [
          'dashboard:read',
          'settings:read',
          'settings:write'
        ]
      };

      setUser(mappedUser);
      setIsAuthenticated(true);

      localStorage.setItem('user', JSON.stringify(mappedUser));
      localStorage.setItem('isAuthenticated', 'true');
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('user');
    localStorage.removeItem('isAuthenticated');
  };

  const updateProfile = async (data: Partial<User>) => {
    setLoading(true);
    try {
      if (!user) return;
      // Mapear para campos do backend
      const payload: any = {};
      if (data.fullName) payload.nome = data.fullName;
      if (data.email) payload.email = data.email;
      if (data.role) payload.cargo = data.role;
      const res = await api.put(`/usuarios/${user.id}`, payload);

      const backendUser = res.data;
      const updatedUser: User = {
        id: backendUser.id,
        username: backendUser.nome,
        email: backendUser.email,
        fullName: backendUser.nome,
        role: (backendUser.cargo || user.role) as User['role'],
        department: user.department,
        phone: user.phone,
        avatar: user.avatar,
        lastLogin: backendUser.ultimo_acesso || user.lastLogin,
        createdAt: backendUser.data_criacao || user.createdAt,
        permissions: user.permissions
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    setLoading(true);
    try {
      if (!user) return;
      await api.put(`/usuarios/${user.id}/password`, {
        senha_atual: currentPassword,
        nova_senha: newPassword,
        confirmar_senha: newPassword
      });
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user, 
      loading, 
      login, 
      logout, 
      updateProfile, 
      changePassword 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}
