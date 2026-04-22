import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authApi, userApi } from '../services/api';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string) => Promise<void>;
  googleLogin: (idToken: string) => Promise<void>;
  fetchUser: () => Promise<void>;
  updateUser: (data: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,

  sendOtp: async (phone: string) => {
    await authApi.sendOtp(phone);
  },

  verifyOtp: async (phone: string, otp: string) => {
    const { data } = await authApi.verifyOtp(phone, otp);
    await SecureStore.setItemAsync('auth_token', data.token);
    await SecureStore.setItemAsync('refresh_token', data.refreshToken);
    set({ token: data.token, isAuthenticated: true });
    await get().fetchUser();
  },

  googleLogin: async (idToken: string) => {
    const { data } = await authApi.googleLogin(idToken);
    await SecureStore.setItemAsync('auth_token', data.token);
    await SecureStore.setItemAsync('refresh_token', data.refreshToken);
    set({ token: data.token, isAuthenticated: true });
    await get().fetchUser();
  },

  fetchUser: async () => {
    try {
      const { data } = await userApi.getMe();
      set({ user: data, isAuthenticated: true });
    } catch {
      set({ user: null, isAuthenticated: false });
    }
  },

  updateUser: async (userData: Partial<User>) => {
    const { data } = await userApi.updateMe(userData);
    set({ user: data });
  },

  deleteAccount: async () => {
    await userApi.deleteAccount();
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync('auth_token');
    await SecureStore.deleteItemAsync('refresh_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  restoreSession: async () => {
    try {
      const token = await SecureStore.getItemAsync('auth_token');
      if (token) {
        set({ token });
        await get().fetchUser();
      }
    } catch {
      // No session to restore
    } finally {
      set({ isLoading: false });
    }
  },
}));
