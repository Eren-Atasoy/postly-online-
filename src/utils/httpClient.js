import axios from 'axios';
import authService from '../services/authService';

const httpClient = axios.create({
  baseURL: 'https://localhost:7055/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
httpClient.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

export default httpClient;