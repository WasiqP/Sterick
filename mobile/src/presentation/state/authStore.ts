import { Platform } from 'react-native';
import { create } from 'zustand';

import { tokenStorage } from '../../core/storage/tokenStorage';
import { authRepository } from '../../data/repositories/authRepository';
import { setSessionExpiredHandler } from '../../data/api/httpClient';
import type { User } from '../../domain/entities';

interface AuthState {
  user: User | null;
  isBootstrapping: boolean;
  isAuthenticated: boolean;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: {
    email: string;
    password: string;
    full_name: string;
    business_name?: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  forceLogout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isBootstrapping: true,
  isAuthenticated: false,

  // Restore a stored session on app launch.
  bootstrap: async () => {
    setSessionExpiredHandler(() => get().forceLogout());
    try {
      const [user, refreshToken] = await Promise.all([
        tokenStorage.getUser(),
        tokenStorage.getRefreshToken(),
      ]);
      if (user && refreshToken) {
        set({ user, isAuthenticated: true });
      }
    } finally {
      set({ isBootstrapping: false });
    }
  },

  login: async (email, password) => {
    const response = await authRepository.login(email, password, `${Platform.OS} device`);
    await tokenStorage.saveSession(
      response.tokens.access_token,
      response.tokens.refresh_token,
      response.user,
    );
    set({ user: response.user, isAuthenticated: true });
  },

  register: async input => {
    const response = await authRepository.register(input);
    await tokenStorage.saveSession(
      response.tokens.access_token,
      response.tokens.refresh_token,
      response.user,
    );
    set({ user: response.user, isAuthenticated: true });
  },

  logout: async () => {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await authRepository.logout(refreshToken);
      } catch {
        // Server-side revocation is best-effort; always clear locally.
      }
    }
    await tokenStorage.clear();
    set({ user: null, isAuthenticated: false });
  },

  forceLogout: () => {
    set({ user: null, isAuthenticated: false });
  },
}));
