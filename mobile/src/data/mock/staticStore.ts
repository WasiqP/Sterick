import type {
  AuthResponse,
  Client,
  ClientInput,
  DashboardStats,
  Invoice,
  InvoiceInput,
  InvoiceStatus,
  User,
} from '../../domain/entities';

const MOCK_USER: User = {
  id: 1,
  email: 'demo@sterick.app',
  full_name: 'Wasiq Patel',
  business_name: 'Raviro Studio',
};

const delay = (ms = 280) => new Promise<void>(resolve => setTimeout(resolve, ms));

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function money(n: number): string {
  return n.toFixed(2);
}

function computeTotals(input: {
  items: Array<{ quantity: string; unit_price: string }>;
  tax_rate: string;
  discount: string;
}) {
  const subtotal = input.items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
    0,
  );
  const discount = Number(input.discount) || 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const taxAmount = (afterDiscount * (Number(input.tax_rate) || 0)) / 100;
  return {
    subtotal: money(subtotal),
    tax_amount: money(taxAmount),
    total: money(afterDiscount + taxAmount),
  };
}

let nextClientId = 4;
let nextInvoiceId = 5;
let nextItemId = 20;

let clients: Client[] = [
  {
    id: 1,
    name: 'Acme Design Co.',
    email: 'billing@acme.design',
    phone: '+1 555 010 2001',
    address: '120 Market St, San Francisco, CA',
    created_at: '2026-05-01T10:00:00Z',
  },
  {
    id: 2,
    name: 'Northwind Labs',
    email: 'ap@northwind.io',
    phone: '+1 555 010 8844',
    address: '88 Innovation Ave, Austin, TX',
    created_at: '2026-05-12T14:30:00Z',
  },
  {
    id: 3,
    name: 'Brightleaf Media',
    email: 'hello@brightleaf.co',
    phone: null,
    address: 'Berlin, Germany',
    created_at: '2026-06-02T09:15:00Z',
  },
];

let invoices: Invoice[] = [
  {
    id: 1,
    invoice_number: 'INV-0001',
    status: 'paid',
    issue_date: '2026-06-01',
    due_date: '2026-06-15',
    currency: 'USD',
    tax_rate: '10.00',
    discount: '0.00',
    notes: 'Thanks for the partnership!',
    created_at: '2026-06-01T12:00:00Z',
    client: clients[0],
    items: [
      {
        id: 1,
        description: 'Brand identity package',
        quantity: '1.00',
        unit_price: '1200.00',
        line_total: '1200.00',
      },
      {
        id: 2,
        description: 'Logo variations',
        quantity: '3.00',
        unit_price: '150.00',
        line_total: '450.00',
      },
    ],
    subtotal: '1650.00',
    tax_amount: '165.00',
    total: '1815.00',
  },
  {
    id: 2,
    invoice_number: 'INV-0002',
    status: 'sent',
    issue_date: '2026-06-18',
    due_date: '2026-07-02',
    currency: 'USD',
    tax_rate: '8.00',
    discount: '50.00',
    notes: 'Net 14. Wire preferred.',
    created_at: '2026-06-18T09:00:00Z',
    client: clients[1],
    items: [
      {
        id: 3,
        description: 'Product landing page',
        quantity: '1.00',
        unit_price: '2400.00',
        line_total: '2400.00',
      },
      {
        id: 4,
        description: 'Motion prototype',
        quantity: '1.00',
        unit_price: '600.00',
        line_total: '600.00',
      },
    ],
    subtotal: '3000.00',
    tax_amount: '236.00',
    total: '3186.00',
  },
  {
    id: 3,
    invoice_number: 'INV-0003',
    status: 'draft',
    issue_date: '2026-07-01',
    due_date: '2026-07-20',
    currency: 'USD',
    tax_rate: '0.00',
    discount: '0.00',
    notes: null,
    created_at: '2026-07-01T16:20:00Z',
    client: clients[2],
    items: [
      {
        id: 5,
        description: 'Social content pack (July)',
        quantity: '1.00',
        unit_price: '850.00',
        line_total: '850.00',
      },
    ],
    subtotal: '850.00',
    tax_amount: '0.00',
    total: '850.00',
  },
  {
    id: 4,
    invoice_number: 'INV-0004',
    status: 'overdue',
    issue_date: '2026-05-10',
    due_date: '2026-05-24',
    currency: 'USD',
    tax_rate: '5.00',
    discount: '0.00',
    notes: 'Reminder sent twice.',
    created_at: '2026-05-10T11:00:00Z',
    client: clients[0],
    items: [
      {
        id: 6,
        description: 'Retainer — May',
        quantity: '1.00',
        unit_price: '1500.00',
        line_total: '1500.00',
      },
    ],
    subtotal: '1500.00',
    tax_amount: '75.00',
    total: '1575.00',
  },
];

function findClient(id: number): Client {
  const client = clients.find(c => c.id === id);
  if (!client) {
    throw new Error('Client not found');
  }
  return client;
}

function findInvoice(id: number): Invoice {
  const invoice = invoices.find(inv => inv.id === id);
  if (!invoice) {
    throw new Error('Invoice not found');
  }
  return invoice;
}

function authResponse(user: User = MOCK_USER): AuthResponse {
  return {
    user: clone(user),
    tokens: {
      access_token: 'static-access-token',
      refresh_token: 'static-refresh-token',
      token_type: 'bearer',
    },
  };
}

export const staticStore = {
  async register(input: {
    email: string;
    password: string;
    full_name: string;
    business_name?: string;
  }): Promise<AuthResponse> {
    await delay();
    MOCK_USER.email = input.email;
    MOCK_USER.full_name = input.full_name;
    MOCK_USER.business_name = input.business_name ?? null;
    return authResponse(MOCK_USER);
  },

  async login(email: string, _password: string): Promise<AuthResponse> {
    await delay();
    MOCK_USER.email = email || MOCK_USER.email;
    return authResponse(MOCK_USER);
  },

  async logout(): Promise<void> {
    await delay(120);
  },

  async me(): Promise<User> {
    await delay(120);
    return clone(MOCK_USER);
  },

  async listClients(): Promise<Client[]> {
    await delay();
    return clone(clients);
  },

  async createClient(input: ClientInput): Promise<Client> {
    await delay();
    const client: Client = {
      id: nextClientId++,
      name: input.name,
      email: input.email,
      phone: input.phone,
      address: input.address,
      created_at: new Date().toISOString(),
    };
    clients = [client, ...clients];
    return clone(client);
  },

  async updateClient(id: number, input: Partial<ClientInput>): Promise<Client> {
    await delay();
    const index = clients.findIndex(c => c.id === id);
    if (index < 0) {
      throw new Error('Client not found');
    }
    clients[index] = { ...clients[index], ...input };
    invoices = invoices.map(inv =>
      inv.client.id === id ? { ...inv, client: clients[index] } : inv,
    );
    return clone(clients[index]);
  },

  async removeClient(id: number): Promise<void> {
    await delay();
    clients = clients.filter(c => c.id !== id);
  },

  async listInvoices(status?: InvoiceStatus): Promise<Invoice[]> {
    await delay();
    const list = status ? invoices.filter(inv => inv.status === status) : invoices;
    return clone(list);
  },

  async getInvoice(id: number): Promise<Invoice> {
    await delay();
    return clone(findInvoice(id));
  },

  async createInvoice(input: InvoiceInput): Promise<Invoice> {
    await delay();
    const client = findClient(input.client_id);
    const items = input.items.map(item => {
      const quantity = item.quantity || '1';
      const unit_price = item.unit_price || '0';
      const line = (Number(quantity) || 0) * (Number(unit_price) || 0);
      return {
        id: nextItemId++,
        description: item.description,
        quantity,
        unit_price,
        line_total: money(line),
      };
    });
    const totals = computeTotals({
      items,
      tax_rate: input.tax_rate,
      discount: input.discount,
    });
    const invoice: Invoice = {
      id: nextInvoiceId++,
      invoice_number: `INV-${String(nextInvoiceId - 1).padStart(4, '0')}`,
      status: input.status ?? 'draft',
      issue_date: input.issue_date,
      due_date: input.due_date,
      currency: input.currency || 'USD',
      tax_rate: input.tax_rate || '0',
      discount: input.discount || '0',
      notes: input.notes,
      created_at: new Date().toISOString(),
      client: clone(client),
      items,
      ...totals,
    };
    invoices = [invoice, ...invoices];
    return clone(invoice);
  },

  async updateInvoice(id: number, input: Partial<InvoiceInput>): Promise<Invoice> {
    await delay();
    const index = invoices.findIndex(inv => inv.id === id);
    if (index < 0) {
      throw new Error('Invoice not found');
    }
    const current = invoices[index];
    const client =
      input.client_id != null ? findClient(input.client_id) : current.client;
    const items =
      input.items != null
        ? input.items.map(item => {
            const quantity = item.quantity || '1';
            const unit_price = item.unit_price || '0';
            const line = (Number(quantity) || 0) * (Number(unit_price) || 0);
            return {
              id: nextItemId++,
              description: item.description,
              quantity,
              unit_price,
              line_total: money(line),
            };
          })
        : current.items;

    const tax_rate = input.tax_rate ?? current.tax_rate;
    const discount = input.discount ?? current.discount;
    const totals = computeTotals({ items, tax_rate, discount });

    const updated: Invoice = {
      ...current,
      client: clone(client),
      items,
      status: input.status ?? current.status,
      issue_date: input.issue_date ?? current.issue_date,
      due_date: input.due_date !== undefined ? input.due_date : current.due_date,
      currency: input.currency ?? current.currency,
      tax_rate,
      discount,
      notes: input.notes !== undefined ? input.notes : current.notes,
      ...totals,
    };
    invoices[index] = updated;
    return clone(updated);
  },

  async removeInvoice(id: number): Promise<void> {
    await delay();
    invoices = invoices.filter(inv => inv.id !== id);
  },

  async dashboard(): Promise<DashboardStats> {
    await delay();
    const paid = invoices
      .filter(inv => inv.status === 'paid')
      .reduce((sum, inv) => sum + Number(inv.total), 0);
    const outstanding = invoices
      .filter(inv => inv.status === 'sent' || inv.status === 'overdue')
      .reduce((sum, inv) => sum + Number(inv.total), 0);

    return {
      total_invoices: invoices.length,
      total_clients: clients.length,
      paid_amount: money(paid),
      outstanding_amount: money(outstanding),
      recent_invoices: clone(invoices)
        .slice(0, 5)
        .map(inv => ({
          id: inv.id,
          invoice_number: inv.invoice_number,
          status: inv.status,
          issue_date: inv.issue_date,
          due_date: inv.due_date,
          currency: inv.currency,
          total: inv.total,
          client_name: inv.client.name,
        })),
    };
  },
};
