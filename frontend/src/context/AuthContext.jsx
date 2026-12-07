import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi, getStoredUser, getUserToken, setUserSession } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getUserToken() ? getStoredUser() : null));

  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener('user-logout', onLogout);
    return () => window.removeEventListener('user-logout', onLogout);
  }, []);

  useEffect(() => {
    if (!getUserToken()) return;
    authApi.me().then((profile) => {
      setUserSession(getUserToken(), profile);
      setUser(profile);
    }).catch(() => {
      // handled by 401 interceptor if token expired
    });
  }, []);

  const loginUser = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    setUserSession(res.token, res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const registerUser = useCallback(async (payload) => {
    const res = await authApi.register(payload);
    setUserSession(res.token, res.user);
    setUser(res.user);
    return res.user;
  }, []);

  const logoutUser = useCallback(() => {
    setUserSession(null, null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, loginUser, registerUser, logoutUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
