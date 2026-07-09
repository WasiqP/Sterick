import { httpClient } from '../httpClient';
import type { Client, ClientInput } from '../../domain/entities';

export const clientRepository = {
  async list(): Promise<Client[]> {
    const { data } = await httpClient.get<Client[]>('/clients');
    return data;
  },

  async get(id: number): Promise<Client> {
    const { data } = await httpClient.get<Client>(`/clients/${id}`);
    return data;
  },

  async create(input: ClientInput): Promise<Client> {
    const { data } = await httpClient.post<Client>('/clients', input);
    return data;
  },

  async update(id: number, input: Partial<ClientInput>): Promise<Client> {
    const { data } = await httpClient.patch<Client>(`/clients/${id}`, input);
    return data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/clients/${id}`);
  },
};
