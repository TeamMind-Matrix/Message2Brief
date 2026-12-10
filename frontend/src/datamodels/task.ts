// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

export type Priority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
export type BoardStage = 'backlog' | 'in_progress' | 'client_review' | 'done';
export type TaskStatus = 'to_confirm' | BoardStage;

export interface TaskCard {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  sourceReportId?: string;
  createdAt: string;
  updatedAt: string;
}

export const BOARD_STAGES: readonly { id: BoardStage; label: string; step: string }[] = [
  { id: 'backlog', label: 'BACKLOG', step: 'Stage 01' },
  { id: 'in_progress', label: 'IN PROGRESS', step: 'Stage 02' },
  { id: 'client_review', label: 'CLIENT REVIEW', step: 'Stage 03' },
  { id: 'done', label: 'DONE', step: 'Stage 04' },
];

export const PRIORITIES: readonly Priority[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
