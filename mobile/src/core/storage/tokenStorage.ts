import AsyncStorage from '@react-native-async-storage/async-storage';

import type { User } from '../../domain/entities';

const ACCESS_TOKEN_KEY = '@sterick/access_token';
const REFRESH_TOKEN_KEY = '@sterick/refresh_token';
const USER_KEY = '@sterick/user';

export const tokenStorage = {
  async saveSession(accessToken: string, refreshToken: string, user: User): Promise<void> {
    await AsyncStorage.setMany({
      [ACCESS_TOKEN_KEY]: accessToken,
      [REFRESH_TOKEN_KEY]: refreshToken,
      [USER_KEY]: JSON.stringify(user),
    });
  },

  async saveTokens(accessToken: string, refreshToken: string): Promise<void> {
    await AsyncStorage.setMany({
      [ACCESS_TOKEN_KEY]: accessToken,
      [REFRESH_TOKEN_KEY]: refreshToken,
    });
  },

  async getAccessToken(): Promise<string | null> {
    return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken(): Promise<string | null> {
    return AsyncStorage.getItem(REFRESH_TOKEN_KEY);
  },

  async getUser(): Promise<User | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  },

  async clear(): Promise<void> {
    await AsyncStorage.removeMany([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY]);
  },
};
