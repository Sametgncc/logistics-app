import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type AppMode = 'customer' | 'driver';

interface ModeState {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
}

/** Müşteri / Sürücü mod geçişi. Tek hesap, iki arayüz. */
export const useMode = create<ModeState>()(
  persist(
    (set) => ({
      mode: 'customer',
      setMode: (mode) => set({ mode }),
    }),
    { name: 'app-mode', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
