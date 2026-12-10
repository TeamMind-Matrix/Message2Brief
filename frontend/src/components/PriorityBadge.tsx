// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { Priority } from '../datamodels/task';

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={`badge badge-${priority}`}>{priority}</span>;
}
