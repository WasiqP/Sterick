import type { KeyboardEvent, ReactNode } from 'react';

interface ListRowProps {
  onClick: () => void;
  children: ReactNode;
  ariaLabel?: string;
}

export function ListRow({ onClick, children, ariaLabel }: ListRowProps) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className="list-row"
      role="button"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={onKeyDown}>
      {children}
    </div>
  );
}
