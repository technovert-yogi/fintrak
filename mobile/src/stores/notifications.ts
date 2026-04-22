import { Alert } from 'react-native';
import { create } from 'zustand';
import { notificationApi } from '../services/api';
import type { Notification } from '../types';

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  fetchNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const { data } = await notificationApi.getAll();
      const unreadCount = data.filter((n: Notification) => !n.isRead).length;
      set({ notifications: data, unreadCount });
    } catch {
      // Silent failure for notifications - non-critical
    } finally {
      set({ isLoading: false });
    }
  },

  markRead: async (id: string) => {
    try {
      await notificationApi.markRead(id);
      const notifications = get().notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      );
      const unreadCount = notifications.filter((n) => !n.isRead).length;
      set({ notifications, unreadCount });
    } catch {
      Alert.alert('Error', 'Failed to mark notification as read.');
    }
  },

  markAllRead: async () => {
    try {
      await notificationApi.markAllRead();
      const notifications = get().notifications.map((n) => ({ ...n, isRead: true }));
      set({ notifications, unreadCount: 0 });
    } catch {
      Alert.alert('Error', 'Failed to mark notifications as read.');
    }
  },
}));
