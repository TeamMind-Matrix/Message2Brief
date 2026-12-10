// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

export type TourStepId =
  | 'welcome-intake'
  | 'load-sample'
  | 'run-stage1'
  | 'inspect-report'
  | 'run-stage2'
  | 'confirm-staging'
  | 'move-kanban'
  | 'inspect-dashboard';

export interface TourStep {
  id: TourStepId;
  stepNumber: number;
  totalSteps: number;
  title: string;
  body: string;
  hint: string;
  routeSegment: 'agent' | 'board' | 'dashboard';
  targetSelector: string;
  actionLabel?: string;
}

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'welcome-intake',
    stepNumber: 1,
    totalSteps: 8,
    title: 'Welcome to the Scope Workspace',
    body: 'This is the Stage 1 Intake Editor. Normally you paste raw client emails, Slack threads, or call transcripts here.',
    hint: 'Click "Continue" to load a real messy client brief into the editor.',
    routeSegment: 'agent',
    targetSelector: '[data-tour="message-input-panel"]',
    actionLabel: 'Continue →',
  },
  {
    id: 'load-sample',
    stepNumber: 2,
    totalSteps: 8,
    title: 'Load a Client Brief',
    body: 'Click the highlighted button to populate a realistic client message containing hard deadlines, an $8k budget cap, missing Stripe keys, and Q2 scope creep.',
    hint: 'Click "Load Sample Client Message" inside the spotlight.',
    routeSegment: 'agent',
    targetSelector: '[data-tour="load-sample-btn"]',
    actionLabel: 'Fill Sample For Me',
  },
  {
    id: 'run-stage1',
    stepNumber: 3,
    totalSteps: 8,
    title: 'Run Stage 1: Semantic Scope Analysis',
    body: 'Now run Stage 1. The Scope Analyzer decomposes compound sentences into priority buckets, detects causal risks, and writes clarifying questions.',
    hint: 'Click "Run Stage 1: Analyze Message" inside the spotlight.',
    routeSegment: 'agent',
    targetSelector: '[data-tour="run-stage1-btn"]',
    actionLabel: 'Run Stage 1 For Me',
  },
  {
    id: 'inspect-report',
    stepNumber: 4,
    totalSteps: 8,
    title: 'Review Semantic Buckets & Risks',
    body: 'Stage 1 separated hard launch blockers (CRITICAL), budget/API constraints (HIGH), polish (MEDIUM), and Q2 roadmap items (LOW), plus flagged the missing Stripe keys.',
    hint: 'Inspect the 4 buckets and risks, then click "Next: Stage 2" to convert them into tasks.',
    routeSegment: 'agent',
    targetSelector: '[data-tour="stage1-report-panel"]',
    actionLabel: 'Next: Stage 2 →',
  },
  {
    id: 'run-stage2',
    stepNumber: 5,
    totalSteps: 8,
    title: 'Run Stage 2: Extract Tasks to Staging',
    body: 'Stage 2 converts every bucket item into an atomic engineering card—folding bare dates and budget caps into acceptance criteria without polluting your main board yet.',
    hint: 'Click "Run Stage 2: Extract Tasks to Staging".',
    routeSegment: 'agent',
    targetSelector: '[data-tour="run-stage2-btn"]',
    actionLabel: 'Extract Tasks For Me',
  },
  {
    id: 'confirm-staging',
    stepNumber: 6,
    totalSteps: 8,
    title: 'Human-in-the-Loop Staging Tray',
    body: 'AI drafts always land in "To Confirm" first so you can tweak priorities, edit wording, or discard noise before promoting them to the Kanban board.',
    hint: 'Click "Confirm All → Backlog" inside the highlighted Staging Tray.',
    routeSegment: 'agent',
    targetSelector: '[data-tour="confirm-all-btn"]',
    actionLabel: 'Confirm All For Me',
  },
  {
    id: 'move-kanban',
    stepNumber: 7,
    totalSteps: 8,
    title: 'Execute on the 4-Stage Kanban Board',
    body: 'All 7 confirmed tasks are now live in Stage 01 (BACKLOG). Drag any card across columns—or click its → arrow—to move it into IN PROGRESS.',
    hint: 'Drag a card or click → on a card to advance its stage.',
    routeSegment: 'board',
    targetSelector: '[data-tour="kanban-board-grid"]',
    actionLabel: 'Move First Task For Me',
  },
  {
    id: 'inspect-dashboard',
    stepNumber: 8,
    totalSteps: 8,
    title: 'Live Workspace Telemetry & Wrap-Up',
    body: 'Your Dashboard automatically tracks active board tasks, open Critical/High risks, priority distribution, and completion velocity. You are ready to create your own project!',
    hint: 'Click "Finish Tour" to clean up the sandbox workspace and return home.',
    routeSegment: 'dashboard',
    targetSelector: '[data-tour="dashboard-kpis"]',
    actionLabel: 'Finish Tour ✓',
  },
];