import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { IconArrowLeft, IconDownload } from '../components/Icons';
import { SkeletonPage } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { useToast } from '../components/Toast';
import { formatDate, formatMoney } from '../core/format';
import { extractErrorMessage } from '../data/httpClient';
import { invoiceRepository } from '../data/repositories/invoiceRepository';
import type { Invoice, InvoiceStatus } from '../domain/entities';

const NEXT_STATUS: Partial<Record<InvoiceStatus, { label: string; value: InvoiceStatus }>> = {
  draft: { label: 'Mark as sent', value: 'sent' },
  sent: { label: 'Mark as paid', value: 'paid' },
  overdue: { label: 'Mark as paid', value: 'paid' },
};

export function InvoiceDetailPage() {
  const { id } = useParams();
  const invoiceId = Number(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    invoiceRepository
      .get(invoiceId)
      .then(inv => {
        setInvoice(inv);
        setError(null);
      })
      .catch(err => setError(extractErrorMessage(err)));
  }, [invoiceId]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (status: InvoiceStatus) => {
    setBusy(true);
    try {
      setInvoice(await invoiceRepository.update(invoiceId, { status }));
      toast.push(`Invoice marked as ${status}`);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this invoice? This cannot be undone.')) {
      return;
    }
    try {
      await invoiceRepository.remove(invoiceId);
      toast.push('Invoice deleted');
      navigate('/invoices');
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (!invoice && !error) {
    return <SkeletonPage />;
  }

  if (!invoice) {
    return (
      <>
        <Link to="/invoices" className="back-link">
          <IconArrowLeft size={14} />
          Back to invoices
        </Link>
        <Alert>{error}</Alert>
      </>
    );
  }

  const nextStatus = NEXT_STATUS[invoice.status];

  return (
    <>
      <Link to="/invoices" className="back-link">
        <IconArrowLeft size={14} />
        Back to invoices
      </Link>

      <div className="page-header">
        <div>
          <h1>{invoice.invoice_number}</h1>
          <p className="page-subtitle">{invoice.client.name}</p>
        </div>
        <StatusBadge status={invoice.status} />
      </div>

      <div className="meta-grid">
        <div className="meta-item">
          <span>Issue date</span>
          <strong>{formatDate(invoice.issue_date)}</strong>
        </div>
        <div className="meta-item">
          <span>Due date</span>
          <strong>{formatDate(invoice.due_date)}</strong>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        {invoice.items.map((item, index) => (
          <div className="totals-row" key={item.id ?? index}>
            <div>
              <strong style={{ fontSize: 14 }}>{item.description}</strong>
              <p className="muted" style={{ fontSize: 12 }}>
                {Number(item.quantity)} × {formatMoney(item.unit_price, invoice.currency)}
              </p>
            </div>
            <strong style={{ fontSize: 14 }}>
              {formatMoney(item.line_total ?? 0, invoice.currency)}
            </strong>
          </div>
        ))}
        <hr className="divider" />
        <div className="totals-row">
          <span className="muted">Subtotal</span>
          <strong>{formatMoney(invoice.subtotal, invoice.currency)}</strong>
        </div>
        {Number(invoice.discount) > 0 ? (
          <div className="totals-row">
            <span className="muted">Discount</span>
            <strong>- {formatMoney(invoice.discount, invoice.currency)}</strong>
          </div>
        ) : null}
        {Number(invoice.tax_rate) > 0 ? (
          <div className="totals-row">
            <span className="muted">Tax ({Number(invoice.tax_rate)}%)</span>
            <strong>{formatMoney(invoice.tax_amount, invoice.currency)}</strong>
          </div>
        ) : null}
        <div className="totals-row" style={{ fontSize: 18, marginTop: 4 }}>
          <strong>Total</strong>
          <strong>{formatMoney(invoice.total, invoice.currency)}</strong>
        </div>
      </div>

      {invoice.notes ? (
        <div className="card" style={{ marginBottom: 16 }}>
          <strong style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>Notes</strong>
          <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>
            {invoice.notes}
          </p>
        </div>
      ) : null}

      {error ? <Alert>{error}</Alert> : null}

      <div className="action-bar">
        <a
          className="btn btn-primary"
          href={invoiceRepository.getPdfUrl(invoiceId)}
          target="_blank"
          rel="noreferrer">
          <IconDownload size={16} />
          Download PDF
        </a>
        {nextStatus ? (
          <button
            className="btn btn-outline"
            disabled={busy}
            onClick={() => void changeStatus(nextStatus.value)}>
            {nextStatus.label}
          </button>
        ) : null}
        <button className="btn btn-outline" onClick={() => navigate(`/invoices/${invoiceId}/edit`)}>
          Edit
        </button>
        <button className="btn btn-danger-outline" onClick={() => void handleDelete()}>
          Delete
        </button>
      </div>
    </>
  );
}
