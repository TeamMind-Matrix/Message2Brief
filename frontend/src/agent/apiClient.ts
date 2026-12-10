// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { AgentReport, ProposedTaskDraft } from '../datamodels/agent';
import {
  TOUR_SAMPLE_MESSAGE,
  TOUR_STAGE1_DATA,
  TOUR_STAGE2_TASKS,
} from '../demomode/tourData';

const STAGE1_ENDPOINT = '/api/stage1';
const STAGE2_ENDPOINT = '/api/stage2';

export const DEFAULT_SAMPLE_CLIENT_MESSAGE =
  'We need the customer portal live before our investor demo on March 15th—that date cannot slip. Users must log in with Google SSO and download monthly PDF invoices. Dark mode if time permits, referral dashboard in Q2. Budget under $8k using existing Stripe, though dev has not set up webhook keys yet.';

function serializeRecentHistory(history: AgentReport[]) {
  return history
    .slice(0, 3)
    .reverse()
    .map((entry, idx) => ({
      seq: idx + 1,
      createdAt: entry.createdAt,
      executiveSummary: entry.executiveSummary,
      buckets: entry.buckets,
    }));
}

export async function analyzeClientMessage(
  message: string,
  recentHistory: AgentReport[] = []
): Promise<AgentReport> {
  const trimmed = message.trim();
  if (!trimmed) {
    throw new Error('Client message cannot be empty.');
  }

  if (trimmed === TOUR_SAMPLE_MESSAGE.trim()) {
    await new Promise((r) => window.setTimeout(r, 450));
    return {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...TOUR_STAGE1_DATA,
      tasksGeneratedCount: 0,
    };
  }

  const res = await fetch(STAGE1_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentMessage: trimmed,
      recentHistory: serializeRecentHistory(recentHistory),
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(detail || `Stage 1 Worker failed (${res.status}).`);
  }

  const data = (await res.json()) as Partial<AgentReport>;
  return {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    rawMessage: trimmed,
    buckets: {
      critical: Array.isArray(data.buckets?.critical) ? data.buckets.critical : [],
      high: Array.isArray(data.buckets?.high) ? data.buckets.high : [],
      medium: Array.isArray(data.buckets?.medium) ? data.buckets.medium : [],
      low: Array.isArray(data.buckets?.low) ? data.buckets.low : [],
    },
    executiveSummary: data.executiveSummary || 'Scope analysis completed.',
    detectedRisks: Array.isArray(data.detectedRisks) ? data.detectedRisks : [],
    clarifyingQuestions: Array.isArray(data.clarifyingQuestions) ? data.clarifyingQuestions : [],
    tasksGeneratedCount: 0,
  };
}

export async function generateTasksFromReport(
  rawMessage: string,
  report: AgentReport
): Promise<ProposedTaskDraft[]> {
  if (rawMessage.trim() === TOUR_SAMPLE_MESSAGE.trim()) {
    await new Promise((r) => window.setTimeout(r, 400));
    return TOUR_STAGE2_TASKS.map((t) => ({ ...t }));
  }

  const res = await fetch(STAGE2_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentMessage: rawMessage,
      buckets: report.buckets,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(detail || `Stage 2 Worker failed (${res.status}).`);
  }

  const data = (await res.json()) as { tasks?: ProposedTaskDraft[] };
  if (!Array.isArray(data.tasks)) {
    throw new Error('Stage 2 Worker returned an invalid tasks payload.');
  }
  return data.tasks;
}