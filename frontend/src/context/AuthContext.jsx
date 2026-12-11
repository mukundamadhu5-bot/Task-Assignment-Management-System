import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { loginUser, registerUser } from '../services/authService';
import { getProfile } from '../services/userService';

const AuthContext = createContext(null);

const TOKEN_KEY = 'tams_token';
const USER_KEY = 'tams_user';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setLoading(false);
      return null;
    }

    try {
      const data = await getProfile();
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      setUser(data.user);
      return data.user;
    } catch {
      logout();
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setUser(null);
    };

    window.addEventListener('tams:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('tams:unauthorized', handleUnauthorized);
  }, []);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (details) => {
    const data = await registerUser(details);
    persistSession(data.token, data.user);
    return data.user;
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token && user),
    isManager: user?.role === 'MANAGER',
    isMember: user?.role === 'MEMBER',
    login,
    register,
    logout,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return context;
};
