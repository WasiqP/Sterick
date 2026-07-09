import { API_BASE_URL } from '../../core/config';
import { tokenStorage } from '../../core/tokenStorage';
import { httpClient } from '../httpClient';
import type {
  DashboardStats,
  Invoice,
  InvoiceInput,
  InvoiceStatus,
} from '../../domain/entities';

export const invoiceRepository = {
  async list(status?: InvoiceStatus): Promise<Invoice[]> {
    const { data } = await httpClient.get<Invoice[]>('/invoices', {
      params: status ? { status } : undefined,
    });
    return data;
  },

  async get(id: number): Promise<Invoice> {
    const { data } = await httpClient.get<Invoice>(`/invoices/${id}`);
    return data;
  },

  async create(input: InvoiceInput): Promise<Invoice> {
    const { data } = await httpClient.post<Invoice>('/invoices', input);
    return data;
  },

  async update(id: number, input: Partial<InvoiceInput>): Promise<Invoice> {
    const { data } = await httpClient.patch<Invoice>(`/invoices/${id}`, input);
    return data;
  },

  async remove(id: number): Promise<void> {
    await httpClient.delete(`/invoices/${id}`);
  },

  async dashboard(): Promise<DashboardStats> {
    const { data } = await httpClient.get<DashboardStats>('/invoices/dashboard');
    return data;
  },

  getPdfUrl(id: number): string {
    const token = tokenStorage.getAccessToken();
    return `${API_BASE_URL}/invoices/${id}/pdf?token=${token ?? ''}`;
  },
};
