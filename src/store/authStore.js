import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import api from '../utils/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,

      setAuth: (user, token) => set({ user, token }),

      logout: () => {
        set({ user: null, token: null });
      },

      updateUser: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),

      refreshUser: async () => {
        try {
          const { data } = await api.get('/users/me');
          set({ user: data });
        } catch {}
      },
    }),
    {
      name: 'campus-auth',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
