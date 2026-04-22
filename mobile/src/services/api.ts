import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  sendOtp: (phone: string) => api.post('/auth/send-otp', { phone }),
  verifyOtp: (phone: string, otp: string) => api.post('/auth/verify-otp', { phone, otp }),
  googleLogin: (idToken: string) => api.post('/auth/google', { idToken }),
};

export const userApi = {
  getMe: () => api.get('/users/me'),
  updateMe: (data: Record<string, unknown>) => api.put('/users/me', data),
};

export const categoryApi = {
  getAll: () => api.get('/categories'),
  create: (data: { name: string; icon: string; color: string }) => api.post('/categories', data),
};

export const transactionApi = {
  getAll: (params?: Record<string, unknown>) => api.get('/transactions', { params }),
  create: (data: Record<string, unknown>) => api.post('/transactions', data),
  getSummary: (month: string) => api.get('/transactions/summary', { params: { month } }),
};

export const budgetApi = {
  getAll: (month: string) => api.get('/budgets', { params: { month } }),
  create: (data: Record<string, unknown>) => api.post('/budgets', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/budgets/${id}`, data),
};

export const notificationApi = {
  getAll: () => api.get('/notifications'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
};

export default api;
