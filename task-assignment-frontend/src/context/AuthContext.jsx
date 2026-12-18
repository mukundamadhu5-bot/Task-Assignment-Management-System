import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api.js';

const AuthContext = createContext(null);

function readUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);
  const [loading, setLoading] = useState(false);

  const saveSession = (result) => {
    const token = result?.token || result?.accessToken || result?.data?.token;
    const account = result?.user || result?.data?.user || result?.data;
    if (!token || !account) throw new Error('The backend response must include a token and user object.');
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(account));
    setUser(account);
    return account;
  };

  const login = async (credentials) => {
    setLoading(true);
    try { return saveSession(await authApi.login(credentials)); }
    finally { setLoading(false); }
  };

  const register = async (details) => {
    setLoading(true);
    try {
      const result = await authApi.register(details);
      if (result?.token || result?.accessToken || result?.data?.token) return saveSession(result);
      return result;
    } finally { setLoading(false); }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener('auth:expired', expire);
    return () => window.removeEventListener('auth:expired', expire);
  }, []);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
