// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { AgentReport } from './agent';
import type { TaskCard } from './task';

export interface Project {
  id: string;
  name: string;
  clientLabel: string;
  createdAt: string;
  updatedAt: string;
  tasks: TaskCard[];
  history: AgentReport[];
}
