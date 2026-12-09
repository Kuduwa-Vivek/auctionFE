import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1'
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config;
  const status = error.response?.status;
  const url = original?.url || '';
  if (status !== 401 || original?._retry || url.includes('/auth/login') || url.includes('/auth/refresh')) {
    return Promise.reject(error);
  }
  const refreshToken = sessionStorage.getItem('refreshToken');
  if (!refreshToken) {
    return Promise.reject(error);
  }
  original._retry = true;
  refreshPromise = refreshPromise || axios.post(`${api.defaults.baseURL}/auth/refresh`, { refreshToken })
    .then((response) => {
      sessionStorage.setItem('accessToken', response.data.data.accessToken);
      sessionStorage.setItem('refreshToken', response.data.data.refreshToken);
      return response.data.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });
  try {
    const accessToken = await refreshPromise;
    original.headers.Authorization = `Bearer ${accessToken}`;
    return api(original);
  } catch (refreshError) {
    sessionStorage.removeItem('accessToken');
    sessionStorage.removeItem('refreshToken');
    return Promise.reject(refreshError);
  }
});

export function errorMessage(error) {
  const data = error?.response?.data;
  if (typeof data === 'string' && data.trim()) {
    return data;
  }
  return data?.message || 'The request could not be completed.';
}

export default api;
