import { Alert } from 'react-native';

import { USE_STATIC_DATA } from '../../core/config';
// import { API_BASE_URL } from '../../core/config';
// import { tokenStorage } from '../../core/storage/tokenStorage';
// import { httpClient } from '../api/httpClient';
import { staticStore } from '../mock/staticStore';
import type {
  DashboardStats,
  Invoice,
  InvoiceInput,
  InvoiceStatus,
} from '../../domain/entities';

export const invoiceRepository = {
  async list(status?: InvoiceStatus): Promise<Invoice[]> {
    if (USE_STATIC_DATA) {
      return staticStore.listInvoices(status);
    }
    // const { data } = await httpClient.get<Invoice[]>('/invoices', {
    //   params: status ? { status } : undefined,
    // });
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async get(id: number): Promise<Invoice> {
    if (USE_STATIC_DATA) {
      return staticStore.getInvoice(id);
    }
    // const { data } = await httpClient.get<Invoice>(`/invoices/${id}`);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async create(input: InvoiceInput): Promise<Invoice> {
    if (USE_STATIC_DATA) {
      return staticStore.createInvoice(input);
    }
    // const { data } = await httpClient.post<Invoice>('/invoices', input);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async update(id: number, input: Partial<InvoiceInput>): Promise<Invoice> {
    if (USE_STATIC_DATA) {
      return staticStore.updateInvoice(id, input);
    }
    // const { data } = await httpClient.patch<Invoice>(`/invoices/${id}`, input);
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async remove(id: number): Promise<void> {
    if (USE_STATIC_DATA) {
      return staticStore.removeInvoice(id);
    }
    // await httpClient.delete(`/invoices/${id}`);
  },

  async dashboard(): Promise<DashboardStats> {
    if (USE_STATIC_DATA) {
      return staticStore.dashboard();
    }
    // const { data } = await httpClient.get<DashboardStats>('/invoices/dashboard');
    // return data;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },

  async getPdfUrl(_id: number): Promise<string> {
    if (USE_STATIC_DATA) {
      Alert.alert('Static mode', 'PDF download is disabled while using mock data.');
      return '';
    }
    // const token = await tokenStorage.getAccessToken();
    // return `${API_BASE_URL}/invoices/${id}/pdf?token=${token ?? ''}`;
    throw new Error('API disabled — set USE_STATIC_DATA to false in core/config.ts');
  },
};
