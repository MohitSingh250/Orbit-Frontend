import React, { createContext, useState, useEffect, useCallback } from 'react';
import api, { saveTokens, clearTokens } from '../api';
import { useLocation, useNavigate } from 'react-router-dom';

export const AuthContext = createContext();

const RETRY_MS = 5000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unreachable, setUnreachable] = useState(false); // signed in, but the server did not answer
  const navigate = useNavigate();
  const location = useLocation();

  const refreshUser = useCallback(async () => {
    const res = await api.get('/auth/me');
    setUser(res.data);
    return res.data;
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    let timer;
    let stopped = false;
    const load = () =>
      refreshUser()
        .then(() => setUnreachable(false))
        .catch((err) => {
          if (stopped) return;
          const status = err.response?.status;
          if (status === 401 || status === 403) {
            if (status === 401) clearTokens();
            setUnreachable(false);
            return;
          }
          // A busy or unreachable server does not end the session.
          setUnreachable(true);
          timer = setTimeout(load, RETRY_MS);
        })
        .finally(() => setLoading(false));
    load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [refreshUser]);

  const startSession = async (tokens) => {
    saveTokens(tokens);
    await refreshUser();
    navigate(location.state?.from || '/problems', { replace: true });
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    await startSession(res.data);
  };

  const signup = async (username, email, password, onboardingData) => {
    const res = await api.post('/auth/signup', { username, email, password, ...onboardingData });
    await startSession(res.data);
  };

  const googleLogin = async (googleToken) => {
    const res = await api.post('/auth/google', { token: googleToken });
    await startSession(res.data);
  };

  const logout = () => {
    clearTokens();
    setUser(null);
    navigate('/');
  };

  return (
    <AuthContext.Provider value={{ user, setUser, refreshUser, login, signup, logout, googleLogin, loading, unreachable }}>
      {children}
    </AuthContext.Provider>
  );
}
