import { httpClient } from '../httpClient';
import type { AuthResponse, User } from '../../domain/entities';

export const authRepository = {
  async register(input: {
    email: string;
    password: string;
    full_name: string;
    business_name?: string;
  }): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/register', input);
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await httpClient.post<AuthResponse>('/auth/login', {
      email,
      password,
      device_name: 'web browser',
    });
    return data;
  },

  async logout(refreshToken: string): Promise<void> {
    await httpClient.post('/auth/logout', { refresh_token: refreshToken });
  },

  async me(): Promise<User> {
    const { data } = await httpClient.get<User>('/auth/me');
    return data;
  },
};
