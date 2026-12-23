import { api } from './api';

export const authService = {
  login: async (email, password) => {
    const res = await api('/auth/login/', { method: 'POST', body: JSON.stringify({ email, password }) });
    if (res.data) {
        localStorage.setItem('access_token', res.data.access);
        localStorage.setItem('refresh_token', res.data.refresh);
        localStorage.setItem('user', JSON.stringify(res.data.user));
    }
    return res;
  },
  register: async (registerData) => {
    return await api('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(registerData)
    });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        if (window.location.pathname !== '/login') {
            window.location.href = '/login';
        }
    }
  },
  getUser: () => {
    if (typeof window === 'undefined') return null;
    const token = localStorage.getItem('access_token');
    if (!token) return null;
    const u = localStorage.getItem('user');
    try {
        return u ? JSON.parse(u) : null;
    } catch {
        return null;
    }
  },
  setUser: (userData) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(userData));
    }
  },
  getProfile: async () => {
    return await api('/auth/profile/');
  },
  updateProfile: async (data) => {
    return await api('/auth/profile/', {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },
  changePassword: async (passwords) => {
    return await api('/auth/change-password/', {
      method: 'POST',
      body: JSON.stringify(passwords)
    });
  },
  getAuditLogs: async () => {
    return await api('/audit-logs/');
  },
  getPublicStats: async () => {
    return await api('/auth/public-stats/');
  }
};
