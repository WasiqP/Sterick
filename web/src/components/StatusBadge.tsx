import type { InvoiceStatus } from '../domain/entities';

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return <span className={`badge badge-${status}`}>{status}</span>;
}
