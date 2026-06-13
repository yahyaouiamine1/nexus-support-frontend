import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8082/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use((config) => {
  const url = config.url || '';

  if (url.includes('/client/')) {
    const clientToken = localStorage.getItem('clientToken');
    if (clientToken) config.headers.Authorization = `Bearer ${clientToken}`;
  } else if (url.includes('/technicien/')) {
    const techToken = localStorage.getItem('technicienToken');
    if (techToken) config.headers.Authorization = `Bearer ${techToken}`;
  } else {
    // Détecter l'espace actif selon le token disponible
    const adminToken = localStorage.getItem('token');
    const clientToken = localStorage.getItem('clientToken');
    const techToken = localStorage.getItem('technicienToken');

    // Priorité selon la page courante
    const currentPath = window.location.pathname;
    if (currentPath.includes('/technicien/') && techToken) {
      config.headers.Authorization = `Bearer ${techToken}`;
    } else if (currentPath.includes('/client/') && clientToken) {
      config.headers.Authorization = `Bearer ${clientToken}`;
    } else if (adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    }
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || '';
    const isAuthCall =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register');

    if (error.response?.status === 401 && !isAuthCall) {
      if (requestUrl.includes('/client/')) {
        localStorage.removeItem('clientToken');
        localStorage.removeItem('clientUser');
        window.location.href = '/client/login';
      } else if (requestUrl.includes('/technicien/')) {
        localStorage.removeItem('technicienToken');
        localStorage.removeItem('technicienUser');
        window.location.href = '/technicien/login';
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/nexus';
      }
    }
    return Promise.reject(error);
  }
);

export default API;