import axios from 'axios';
import keycloak from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    if (keycloak.token) {
      config.headers.Authorization = `Bearer ${keycloak.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await keycloak.updateToken(30);
        error.config.headers.Authorization = `Bearer ${keycloak.token}`;
        return api.request(error.config);
      } catch {
        keycloak.login();
      }
    }
    return Promise.reject(error);
  }
);

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TodoStats {
  total: number;
  completed: number;
  pending: number;
}

export const todoApi = {
  getAll: () => api.get<Todo[]>('/api/todos'),
  getById: (id: number) => api.get<Todo>(`/api/todos/${id}`),
  getStats: () => api.get<TodoStats>('/api/todos/stats'),
  create: (todo: { title: string; description?: string }) => api.post<Todo>('/api/todos', todo),
  update: (id: number, updates: Partial<Todo>) => api.patch<Todo>(`/api/todos/${id}`, updates),
  delete: (id: number) => api.delete(`/api/todos/${id}`),
};

export const userApi = {
  getMe: () => api.get('/api/users/me'),
};

export default api;