import { create } from 'zustand';
import { budgetApi, categoryApi } from '../services/api';
import type { Budget, Category } from '../types';

interface BudgetsState {
  budgets: Budget[];
  categories: Category[];
  isLoading: boolean;
  fetchBudgets: (month: string) => Promise<void>;
  fetchCategories: () => Promise<void>;
  upsertBudget: (data: Record<string, unknown>) => Promise<void>;
}

export const useBudgetsStore = create<BudgetsState>((set) => ({
  budgets: [],
  categories: [],
  isLoading: false,

  fetchBudgets: async (month: string) => {
    set({ isLoading: true });
    try {
      const { data } = await budgetApi.getAll(month);
      set({ budgets: data });
    } catch {
      // Handle error
    } finally {
      set({ isLoading: false });
    }
  },

  fetchCategories: async () => {
    try {
      const { data } = await categoryApi.getAll();
      set({ categories: data });
    } catch {
      // Handle error
    }
  },

  upsertBudget: async (budgetData) => {
    await budgetApi.create(budgetData);
  },
}));
