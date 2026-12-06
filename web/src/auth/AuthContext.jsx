import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, setCsrf } from '../lib/api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const d = await api('/auth/me');
      setCsrf(d.csrfToken);
      setUser(d.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  async function login(identifier, password) {
    const d = await api('/auth/login', { method: 'POST', body: { identifier, password } });
    setCsrf(d.csrfToken);
    setUser(d.user);
  }
  async function register(username, email, password) {
    const d = await api('/auth/register', { method: 'POST', body: { username, email, password } });
    setCsrf(d.csrfToken);
    setUser(d.user);
  }
  async function logout() {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* ignore */ }
    setUser(null);
    await refresh();
  }

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}
