import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { EmptyState } from '../components/EmptyState';
import { IconPlus } from '../components/Icons';
import { ListRow } from '../components/ListRow';
import { SkeletonList } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatMoney } from '../core/format';
import { extractErrorMessage } from '../data/httpClient';
import { invoiceRepository } from '../data/repositories/invoiceRepository';
import type { Invoice, InvoiceStatus } from '../domain/entities';

const FILTERS: Array<{ label: string; value: InvoiceStatus | undefined }> = [
  { label: 'All', value: undefined },
  { label: 'Draft', value: 'draft' },
  { label: 'Sent', value: 'sent' },
  { label: 'Paid', value: 'paid' },
  { label: 'Overdue', value: 'overdue' },
];

export function InvoicesPage() {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [filter, setFilter] = useState<InvoiceStatus | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    invoiceRepository
      .list(filter)
      .then(data => {
        setInvoices(data);
        setError(null);
      })
      .catch(err => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filter]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Invoices</h1>
          <p className="page-subtitle">Track drafts, sent invoices, and payments.</p>
        </div>
        <button className="btn btn-accent" onClick={() => navigate('/invoices/new')}>
          <IconPlus size={16} />
          New invoice
        </button>
      </div>

      <div className="filters-row" role="group" aria-label="Filter by status">
        {FILTERS.map(item => {
          const active = filter === item.value;
          return (
            <button
              key={item.label}
              type="button"
              className={`chip${active ? ' active' : ''}`}
              aria-pressed={active}
              onClick={() => setFilter(item.value)}>
              {item.label}
            </button>
          );
        })}
      </div>

      {error ? <Alert>{error}</Alert> : null}

      {loading ? (
        <SkeletonList rows={5} />
      ) : invoices && invoices.length === 0 ? (
        <EmptyState
          title="Nothing here"
          subtitle={
            filter ? `You have no ${filter} invoices.` : 'Create your first invoice to get paid faster.'
          }
          actionTitle="Create invoice"
          onAction={() => navigate('/invoices/new')}
        />
      ) : (
        <div className="stack">
          {invoices?.map(invoice => (
            <ListRow
              key={invoice.id}
              ariaLabel={`${invoice.invoice_number}, ${invoice.client.name}`}
              onClick={() => navigate(`/invoices/${invoice.id}`)}>
              <div>
                <div className="list-row-title">{invoice.invoice_number}</div>
                <div className="list-row-meta">
                  {invoice.client.name} · {formatDate(invoice.issue_date)}
                </div>
              </div>
              <div className="list-row-right">
                <div className="list-row-amount">
                  {formatMoney(invoice.total, invoice.currency)}
                </div>
                <div style={{ marginTop: 6 }}>
                  <StatusBadge status={invoice.status} />
                </div>
              </div>
            </ListRow>
          ))}
        </div>
      )}
    </>
  );
}
