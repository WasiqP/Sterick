export interface User {
  id: number;
  email: string;
  full_name: string;
  business_name: string | null;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface AuthResponse {
  user: User;
  tokens: TokenPair;
}

export interface Client {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface InvoiceItem {
  id?: number;
  description: string;
  quantity: string;
  unit_price: string;
  line_total?: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string | null;
  currency: string;
  tax_rate: string;
  discount: string;
  notes: string | null;
  created_at: string;
  client: Client;
  items: InvoiceItem[];
  subtotal: string;
  tax_amount: string;
  total: string;
}

export interface InvoiceSummary {
  id: number;
  invoice_number: string;
  status: InvoiceStatus;
  issue_date: string;
  due_date: string | null;
  currency: string;
  total: string;
  client_name: string;
}

export interface DashboardStats {
  total_invoices: number;
  total_clients: number;
  paid_amount: string;
  outstanding_amount: string;
  recent_invoices: InvoiceSummary[];
}

export interface InvoiceItemInput {
  description: string;
  quantity: string;
  unit_price: string;
}

export interface InvoiceInput {
  client_id: number;
  invoice_number?: string;
  status?: InvoiceStatus;
  issue_date: string;
  due_date: string | null;
  currency: string;
  tax_rate: string;
  discount: string;
  notes: string | null;
  items: InvoiceItemInput[];
}

export interface ClientInput {
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
}
