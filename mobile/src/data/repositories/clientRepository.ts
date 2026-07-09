import { USE_STATIC_DATA } from '../../core/config';
import type { Client, ClientInput } from '../../domain/entities';
// import { httpClient } from '../api/httpClient';
import { staticStore } from '../mock/staticStore';

export const clientRepository = {
  async list(): Promise<Client[]> {
    if (USE_STATIC_DATA) {
      return staticStore.listClients();
    }
    // const { data } = await httpClient.get<Client[]>('/clients');
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async create(input: ClientInput): Promise<Client> {
    if (USE_STATIC_DATA) {
      return staticStore.createClient(input);
    }
    // const { data } = await httpClient.post<Client>('/clients', input);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async update(id: number, input: Partial<ClientInput>): Promise<Client> {
    if (USE_STATIC_DATA) {
      return staticStore.updateClient(id, input);
    }
    // const { data } = await httpClient.patch<Client>(`/clients/${id}`, input);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async remove(id: number): Promise<void> {
    if (USE_STATIC_DATA) {
      return staticStore.removeClient(id);
    }
    // await httpClient.delete(`/clients/${id}`);
  },
};
