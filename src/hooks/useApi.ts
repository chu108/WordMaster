'use client';

import { useAuthStore } from '@/stores/auth';
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器：添加 token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期，清除登录状态
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

export { api };

// Auth API
export const authApi = {
  sendCode: (email: string) => api.post('/auth/send-code', { email }),
  register: (data: { email: string; code: string; password: string }) => 
    api.post('/auth/register', data),
  login: (data: { email: string; password: string; rememberMe?: boolean }) => 
    api.post('/auth/login', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  changePassword: (data: { oldPassword: string; newPassword: string }) => 
    api.post('/auth/change-password', data),
  getMe: () => api.get('/auth/me'),
};

// Words API
export const wordsApi = {
  getWords: (params?: { wordbookId?: string; favorite?: boolean }) => 
    api.get('/words', { params }),
  lookup: (word: string) => api.get('/words/lookup', { params: { word } }),
  lookupAndSave: (data: { word: string; wordbookId?: string }) => 
    api.post('/words/lookup', data),
  addWord: (data: { word: string; wordbookId?: string }) => 
    api.post('/words', data),
  updateWord: (id: string, data: Partial<{ note: string; isFavorite: boolean }>) => 
    api.patch(`/words/${id}`, data),
  deleteWord: (id: string) => api.delete(`/words/${id}`),
  importWords: (data: { words: string[]; wordbookId?: string }) => 
    api.post('/words/import', data),
  exportWords: (params?: { scope?: string; wordbookId?: string }) => 
    api.get('/words/export', { params }),
};

// Wordbooks API
export const wordbooksApi = {
  getWordbooks: () => api.get('/wordbooks'),
  createWordbook: (data: { name: string; description?: string }) => 
    api.post('/wordbooks', data),
  updateWordbook: (id: string, data: { name?: string; description?: string }) => 
    api.patch(`/wordbooks/${id}`, data),
  deleteWordbook: (id: string) => api.delete(`/wordbooks/${id}`),
};

