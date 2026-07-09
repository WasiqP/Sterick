import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Alert } from '../components/Alert';
import { EmptyState } from '../components/EmptyState';
import { IconPlus } from '../components/Icons';
import { ListRow } from '../components/ListRow';
import { SkeletonList, SkeletonStats } from '../components/Skeleton';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatMoney, greeting } from '../core/format';
import { extractErrorMessage } from '../data/httpClient';
import { invoiceRepository } from '../data/repositories/invoiceRepository';
import type { DashboardStats } from '../domain/entities';
import { useAuthStore } from '../state/authStore';

export function DashboardPage() {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    invoiceRepository
      .dashboard()
      .then(data => {
        setStats(data);
        setError(null);
      })
      .catch(err => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const name = user?.business_name || user?.full_name || 'there';

  return (
    <>
      <div className="page-header">
        <div>
          <p className="page-kicker">{greeting()}</p>
          <h1>{name}</h1>
          <p className="page-subtitle">Here’s what’s happening with your invoices.</p>
        </div>
        <button className="btn btn-accent" onClick={() => navigate('/invoices/new')}>
          <IconPlus size={16} />
          New invoice
        </button>
      </div>

      {error ? (
        <Alert>
          {error}{' '}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: 8 }}
            onClick={() => window.location.reload()}>
            Retry
          </button>
        </Alert>
      ) : null}

      {loading ? (
        <>
          <SkeletonStats />
          <SkeletonList rows={3} />
        </>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Invoices</div>
              <div className="stat-value">{stats?.total_invoices ?? 0}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Clients</div>
              <div className="stat-value">{stats?.total_clients ?? 0}</div>
            </div>
            <div className="stat-card dark">
              <div className="stat-label">Paid</div>
              <div className="stat-value highlight">
                {stats ? formatMoney(stats.paid_amount) : '—'}
              </div>
            </div>
            <div className="stat-card accent">
              <div className="stat-label">Outstanding</div>
              <div className="stat-value">
                {stats ? formatMoney(stats.outstanding_amount) : '—'}
              </div>
            </div>
          </div>

          <div className="section-head">
            <h2>Recent invoices</h2>
            <button className="btn btn-outline btn-sm" onClick={() => navigate('/invoices')}>
              View all
            </button>
          </div>

          {stats && stats.recent_invoices.length === 0 ? (
            <EmptyState
              title="No invoices yet"
              subtitle="Create your first invoice and it will show up here."
              actionTitle="Create invoice"
              onAction={() => navigate('/invoices/new')}
            />
          ) : (
            <div className="stack">
              {stats?.recent_invoices.map(invoice => (
                <ListRow
                  key={invoice.id}
                  ariaLabel={`${invoice.invoice_number}, ${invoice.client_name}`}
                  onClick={() => navigate(`/invoices/${invoice.id}`)}>
                  <div>
                    <div className="list-row-title">{invoice.invoice_number}</div>
                    <div className="list-row-meta">
                      {invoice.client_name} · {formatDate(invoice.issue_date)}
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
      )}
    </>
  );
}
