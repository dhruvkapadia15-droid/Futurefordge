import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        // If a local env flag is set (client-only .env.local), enable admin for this machine.
        const envAdmin = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_FF_ADMIN === '1';
        if (envAdmin) {
          setUser({ id: 'admin', name: 'Administrator', email: 'admin@local', role: 'admin' });
          setChecking(false);
          return;
        }

        // Allow a local development admin bypass via localStorage key `ff_admin`.
        const allowBypass =
          window.location.hostname === 'localhost' ||
          window.location.hostname === '127.0.0.1' ||
          window.location.hostname === '';

        if (allowBypass && localStorage.getItem('ff_admin') === '1') {
          setUser({ id: 'admin', name: 'Administrator', email: 'admin@local', role: 'admin' });
          setChecking(false);
          return;
        }

        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (data && data.data) setUser(data.data);
      } catch (err) {
        // ignore
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  const login = (userData) => {
    setUser(userData);
    navigate('/');
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch (err) {
      // ignore
    } finally {
      // clear admin bypass flag when logging out
      localStorage.removeItem('ff_admin');
      setUser(null);
      navigate('/auth');
    }
  };

  const enableAdminBypass = () => {
    // only allow in local dev hosts
    const allowBypass =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '';
    if (!allowBypass) return false;
    localStorage.setItem('ff_admin', '1');
    setUser({ id: 'admin', name: 'Administrator', email: 'admin@local', role: 'admin' });
    navigate('/');
    return true;
  };

  const disableAdminBypass = () => {
    localStorage.removeItem('ff_admin');
    setUser(null);
    navigate('/auth');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, checking, enableAdminBypass, disableAdminBypass }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
