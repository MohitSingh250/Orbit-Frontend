import React, { createContext, useState, useEffect, useCallback } from 'react';
import api, { saveTokens, clearTokens } from '../api';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { errorMessage } from '../utils/errors';
import { forgetInvite, readInvite } from '../utils/invite';
import { refreshPush, turnPushOff } from '../utils/push';

export const AuthContext = createContext();

const RETRY_MS = 5000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token'))); // A visitor has nothing to wait for
  const [unreachable, setUnreachable] = useState(false); // signed in, but the server did not answer
  const navigate = useNavigate();
  const location = useLocation();

  const refreshUser = useCallback(async () => {
    const res = await api.get('/auth/me');
    setUser(res.data);
    return res.data;
  }, []);

  useEffect(() => {
    if (!localStorage.getItem('token')) return;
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

  // An answer that brought coins comes with the new balance, so every page shows it at once.
  useEffect(() => {
    const onSolved = ({ detail }) => Number.isFinite(detail?.balance) && setUser((old) => old && { ...old, orbitCoins: detail.balance });
    window.addEventListener('orbit:solved', onSolved);
    return () => window.removeEventListener('orbit:solved', onSolved);
  }, []);

  const userId = user?._id;
  useEffect(() => {
    if (userId) refreshPush(userId).catch(() => {});
  }, [userId]);

  const startSession = async (tokens) => {
    saveTokens(tokens);
    forgetInvite();
    await refreshUser();
    navigate(location.state?.from || '/problems', { replace: true });
  };

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    await startSession(res.data);
  };

  const signup = async (username, email, password, onboardingData) => {
    const res = await api.post('/auth/signup', { username, email, password, ...onboardingData });
    saveTokens(res.data);
    // The account exists by now, so a wrong coupon is only worth a message.
    if (onboardingData.coupon) {
      await api.post('/store/redeem-code', { code: onboardingData.coupon })
        .then(({ data }) => toast.success(data.message))
        .catch((err) => toast.error(`Your coupon was not used. ${errorMessage(err, 'You can try it again in the store.')}`));
    }
    await startSession(res.data);
  };

  const googleLogin = async (googleToken) => {
    const res = await api.post('/auth/google', { token: googleToken, referral: readInvite() || undefined });
    await startSession(res.data);
  };

  const logout = async () => {
    await turnPushOff(); // needs the sign-in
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
