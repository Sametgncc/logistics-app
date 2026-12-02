import { create } from 'zustand';
import { bindAuth } from '@/api/client';
import { userApi } from '@/api/endpoints';
import type { UserResponse } from '@/api/types';
import { secureStorage } from '@/lib/secureStorage';
import { queryClient } from '@/lib/queryClient';

const TOKEN_KEY = 'auth_token';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface SessionState {
  status: Status;
  token: string | null;
  user: UserResponse | null;
  /** Uygulama açılışında token'ı okur ve profili çeker */
  bootstrap: () => Promise<void>;
  signIn: (token: string, user?: UserResponse | null) => Promise<void>;
  setUser: (user: UserResponse) => void;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useSession = create<SessionState>((set, get) => ({
  status: 'loading',
  token: null,
  user: null,

  bootstrap: async () => {
    const token = await secureStorage.get(TOKEN_KEY);
    if (!token) return set({ status: 'signedOut' });
    set({ token });
    try {
      const user = await userApi.profile();
      set({ user, status: 'signedIn' });
    } catch {
      await get().signOut();
    }
  },

  signIn: async (token, user) => {
    await secureStorage.set(TOKEN_KEY, token);
    set({ token });
    const profile = user ?? (await userApi.profile());
    set({ user: { ...profile, token: undefined }, status: 'signedIn' });
  },

  setUser: (user) => set({ user }),

  refreshUser: async () => {
    const user = await userApi.profile();
    set({ user });
  },

  signOut: async () => {
    await secureStorage.remove(TOKEN_KEY);
    queryClient.clear();
    set({ token: null, user: null, status: 'signedOut' });
  },
}));

bindAuth({
  getToken: () => useSession.getState().token,
  onUnauthorized: () => void useSession.getState().signOut(),
});

/** Profil tamamlanmış mı? (complete-profile ekranına yönlendirme için) */
export const isProfileComplete = (u: UserResponse | null) =>
  !!u && !!u.name && !!u.lastName && !!u.phone && !!u.address;

/** Oturumdaki kullanıcı id'si; yalnızca giriş yapılmış ekranlarda çağır. */
export const useUserId = () => useSession((s) => s.user?.userId ?? 0);
