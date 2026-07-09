import { create } from 'zustand';

import { tokenStorage } from '../core/tokenStorage';
import { authRepository } from '../data/repositories/authRepository';
import { setSessionExpiredHandler } from '../data/httpClient';
import type { User } from '../domain/entities';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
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

const storedUser = tokenStorage.getUser();
const hasSession = storedUser !== null && tokenStorage.getRefreshToken() !== null;

export const useAuthStore = create<AuthState>(set => ({
  user: hasSession ? storedUser : null,
  isAuthenticated: hasSession,

  login: async (email, password) => {
    const response = await authRepository.login(email, password);
    tokenStorage.saveSession(
      response.tokens.access_token,
      response.tokens.refresh_token,
      response.user,
    );
    set({ user: response.user, isAuthenticated: true });
  },

  register: async input => {
    const response = await authRepository.register(input);
    tokenStorage.saveSession(
      response.tokens.access_token,
      response.tokens.refresh_token,
      response.user,
    );
    set({ user: response.user, isAuthenticated: true });
  },

  logout: async () => {
    const refreshToken = tokenStorage.getRefreshToken();
    if (refreshToken) {
      try {
        await authRepository.logout(refreshToken);
      } catch {
        // Server-side revocation is best-effort; always clear locally.
      }
    }
    tokenStorage.clear();
    set({ user: null, isAuthenticated: false });
  },

  forceLogout: () => {
    set({ user: null, isAuthenticated: false });
  },
}));

setSessionExpiredHandler(() => useAuthStore.getState().forceLogout());
