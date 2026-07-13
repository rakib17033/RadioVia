'use client';
import { create } from 'zustand';

interface AuthState {
  isAuthenticated: boolean;
  init: () => void;
  login: (access: string, refresh: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  init: () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
    set({ isAuthenticated: !!token });
  },
  login: (access, refresh) => {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    set({ isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    set({ isAuthenticated: false });
  },
}));
