// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface KpiMetricCardProps {
  eyebrow: string;
  value: string | number;
  hint: string;
  icon?: ReactNode;
  to?: string;
}

export function KpiMetricCard({ eyebrow, value, hint, icon, to }: KpiMetricCardProps) {
  const inner = (
    <>
      <div className="kpi-top">
        <span className="eyebrow">{eyebrow}</span>
        {icon ? (
          <span className="kpi-icon-box" aria-hidden="true">
            {icon}
          </span>
        ) : null}
      </div>
      <span className="kpi-value">{value}</span>
      <span className="kpi-hint">{hint}</span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className="kpi-card">
        {inner}
      </Link>
    );
  }

  return <div className="kpi-card">{inner}</div>;
}
