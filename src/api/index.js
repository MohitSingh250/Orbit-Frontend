import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const api = axios.create({ baseURL, timeout: 15000 });

export const saveTokens = ({ token, refreshToken } = {}) => {
  if (token) localStorage.setItem('token', token);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Refresh tokens are single use, so requests that fail together must share one refresh.
let refreshing = null;
const refreshTokens = () => {
  if (!refreshing) {
    refreshing = axios
      .post(`${baseURL}/auth/refresh`, { refreshToken: localStorage.getItem('refreshToken') }, { timeout: 15000 })
      .then((res) => {
        saveTokens(res.data);
        return res.data.token;
      })
      .finally(() => {
        refreshing = null;
      });
  }
  return refreshing;
};

// A 401 from these means "wrong credentials", not "expired session".
const CREDENTIAL_ROUTES = ['/auth/login', '/auth/signup', '/auth/google', '/auth/reset-password'];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    const isExpired =
      error.response?.status === 401 &&
      request &&
      !request._retry &&
      !CREDENTIAL_ROUTES.some((route) => request.url?.startsWith(route));

    if (!isExpired || !localStorage.getItem('refreshToken')) return Promise.reject(error);

    request._retry = true;
    try {
      const token = await refreshTokens();
      request.headers.Authorization = `Bearer ${token}`;
    } catch (refreshError) {
      // Only a refusal ends the session; a dropped connection does not.
      if (refreshError.response && refreshError.response.status < 500) {
        clearTokens();
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
    return api(request);
  }
);

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file);
  const res = await api.post('/discussions/upload', formData, { timeout: 60000 });
  return res.data.url;
};

export const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append('avatar', file);
  const res = await api.post('/auth/me/avatar', formData, { timeout: 60000 });
  return res.data.user;
};

export default api;
