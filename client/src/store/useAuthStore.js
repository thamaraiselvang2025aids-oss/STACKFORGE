import { create } from 'zustand';
import api from '../services/api';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('sf_user') || 'null'),
  token: localStorage.getItem('sf_token'),
  loading: false,
  error: null,

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('sf_token', data.data.token);
      localStorage.setItem('sf_user', JSON.stringify(data.data.user));
      set({ user: data.data.user, token: data.data.token, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message || 'Registration failed', loading: false });
      return false;
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('sf_token', data.data.token);
      localStorage.setItem('sf_user', JSON.stringify(data.data.user));
      set({ user: data.data.user, token: data.data.token, loading: false });
      return true;
    } catch (err) {
      set({ error: err.response?.data?.message || err.message || 'Login failed', loading: false });
      return false;
    }
  },

  logout: () => {
    localStorage.removeItem('sf_token');
    localStorage.removeItem('sf_user');
    set({ user: null, token: null });
  },
}));
