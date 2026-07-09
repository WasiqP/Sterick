import { USE_STATIC_DATA } from '../../core/config';
import type { AuthResponse, User } from '../../domain/entities';
// import { httpClient } from '../api/httpClient';
import { staticStore } from '../mock/staticStore';

export const authRepository = {
  async register(input: {
    email: string;
    password: string;
    full_name: string;
    business_name?: string;
  }): Promise<AuthResponse> {
    if (USE_STATIC_DATA) {
      return staticStore.register(input);
    }
    // const { data } = await httpClient.post<AuthResponse>('/auth/register', input);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async login(email: string, password: string, _deviceName?: string): Promise<AuthResponse> {
    if (USE_STATIC_DATA) {
      return staticStore.login(email, password);
    }
    // const { data } = await httpClient.post<AuthResponse>('/auth/login', {
    //   email,
    //   password,
    //   device_name: deviceName,
    // });
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async logout(_refreshToken: string): Promise<void> {
    if (USE_STATIC_DATA) {
      return staticStore.logout();
    }
    // await httpClient.post('/auth/logout', { refresh_token: refreshToken });
  },

  async me(): Promise<User> {
    if (USE_STATIC_DATA) {
      return staticStore.me();
    }
    // const { data } = await httpClient.get<User>('/auth/me');
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },
};
