import { createContext, useState, useEffect, useCallback } from 'react';
import * as authService from '../services/authService';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkSession = useCallback(async () => {
    try {
      const res = await authService.getMyProfile();
      setUser(res.user);
      return res.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    if (res.token) localStorage.setItem('token', res.token);
    setUser(res.user);
    return res.user;
  };

  const signup = async (data) => {
    const res = await authService.signup(data);
    if (res.token) localStorage.setItem('token', res.token);
    setUser(res.user);
    return res.user;
  };

  const googleLogin = async ({ credential, role }) => {
    const res = await authService.googleLogin({ credential, role });
    if (res.token) localStorage.setItem('token', res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.error(e);
    } finally {
      localStorage.removeItem('token');
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, checkSession, login, signup, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
