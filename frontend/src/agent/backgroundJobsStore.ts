// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { createContext, useContext } from 'react';
import type { AgentReport } from '../datamodels/agent';

export type AgentJobKind = 'stage1' | 'stage2';
export type AgentJobStatus = 'running' | 'completed' | 'error';

export interface AgentBackgroundJob {
  id: string;
  projectId: string;
  kind: AgentJobKind;
  status: AgentJobStatus;
  startedAt: number;
  finishedAt?: number;
  error?: string;
  reportId?: string;
  stagedCount?: number;
  toastDismissed?: boolean;
  unreadNotification?: boolean;
}

export interface BackgroundJobsContextValue {
  jobs: AgentBackgroundJob[];
  activeJobForProject: (projectId: string, kind?: AgentJobKind) => AgentBackgroundJob | undefined;
  unreadCountForProject: (projectId: string) => number;
  startStage1Job: (params: {
    projectId: string;
    message: string;
    recentHistory: AgentReport[];
    onReportCreated?: (report: AgentReport) => void;
  }) => void;
  startStage2Job: (params: {
    projectId: string;
    rawMessage: string;
    report: AgentReport;
    onTasksStaged?: (count: number) => void;
  }) => void;
  hideToast: (jobId: string) => void;
  markProjectNotificationsRead: (projectId: string) => void;
  clearCompletedJobsForProject: (projectId: string) => void;
}

export const BackgroundJobsContext = createContext<BackgroundJobsContextValue | null>(null);

export function useBackgroundJobs(): BackgroundJobsContextValue {
  const ctx = useContext(BackgroundJobsContext);
  if (!ctx) {
    throw new Error('useBackgroundJobs must be used inside <BackgroundJobsProvider>.');
  }
  return ctx;
}

export function getReasoningPhaseLabel(kind: AgentJobKind, elapsedSec: number): string {
  if (kind === 'stage1') {
    if (elapsedSec < 5) return 'Reasoning model reading message & context...';
    if (elapsedSec < 14) return 'Thinking through scope buckets & risks...';
    return 'Model reasoning & drafting clarifying questions...';
  }
  if (elapsedSec < 5) return 'Reasoning model breaking down scope buckets...';
  if (elapsedSec < 14) return 'Thinking through task priorities & acceptance criteria...';
  return 'Model reasoning & structuring staging cards...';
}