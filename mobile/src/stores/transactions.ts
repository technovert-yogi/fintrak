import { create } from 'zustand';
import { transactionApi } from '../services/api';
import { startSmsListener, stopSmsListener, isSmsAvailable } from '../services/smsListener';
import type { Transaction, TransactionSummary } from '../types';

interface TransactionsState {
  transactions: Transaction[];
  summary: TransactionSummary | null;
  total: number;
  isLoading: boolean;
  smsTrackingEnabled: boolean;
  fetchTransactions: (params?: Record<string, unknown>) => Promise<void>;
  fetchSummary: (month: string) => Promise<void>;
  addTransaction: (data: Record<string, unknown>) => Promise<void>;
  enableSmsTracking: () => Promise<void>;
  disableSmsTracking: () => void;
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
  transactions: [],
  summary: null,
  total: 0,
  isLoading: false,
  smsTrackingEnabled: false,

  fetchTransactions: async (params) => {
    set({ isLoading: true });
    try {
      const { data } = await transactionApi.getAll(params);
      set({ transactions: data.data, total: data.total });
    } catch {
      // Handle error
    } finally {
      set({ isLoading: false });
    }
  },

  fetchSummary: async (month: string) => {
    try {
      const { data } = await transactionApi.getSummary(month);
      set({ summary: data });
    } catch {
      // Handle error
    }
  },

  addTransaction: async (txData) => {
    await transactionApi.create(txData);
  },

  enableSmsTracking: async () => {
    if (!isSmsAvailable()) return;
    await startSmsListener();
    set({ smsTrackingEnabled: true });
  },

  disableSmsTracking: () => {
    stopSmsListener();
    set({ smsTrackingEnabled: false });
  },
}));
