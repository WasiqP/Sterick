import { IconEmpty } from './Icons';

interface EmptyStateProps {
  title: string;
  subtitle?: string;
  actionTitle?: string;
  onAction?: () => void;
}

export function EmptyState({ title, subtitle, actionTitle, onAction }: EmptyStateProps) {
  return (
    <div className="empty-state" role="status">
      <div className="empty-icon">
        <IconEmpty />
      </div>
      <h3>{title}</h3>
      {subtitle ? <p className="muted">{subtitle}</p> : null}
      {actionTitle && onAction ? (
        <button className="btn btn-accent" style={{ marginTop: 20 }} onClick={onAction}>
          {actionTitle}
        </button>
      ) : null}
    </div>
  );
}
