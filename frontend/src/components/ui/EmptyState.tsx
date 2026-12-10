// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      {icon ? (
        <div className="empty-icon-circle" aria-hidden="true">
          {icon}
        </div>
      ) : null}
      <h3 style={{ fontSize: '1.05rem', fontWeight: 600 }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', maxWidth: 440, fontSize: '0.89rem' }}>{description}</p>
      {action ? <div style={{ marginTop: 6 }}>{action}</div> : null}
    </div>
  );
}
