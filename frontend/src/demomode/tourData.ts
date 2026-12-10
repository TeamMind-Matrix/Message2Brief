// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { AgentReport, ProposedTaskDraft } from '../datamodels/agent';

export const TOUR_PROJECT_NAME = 'Interactive Tour: NovaPay Portal';
export const TOUR_CLIENT_LABEL = 'Guided Walkthrough Sandbox';

export const TOUR_SAMPLE_MESSAGE =
  'We need the NovaPay customer billing portal live before our Series A investor demo on March 15th—that date cannot slip. Users must log in with Google SSO and download monthly PDF invoices. Dark mode if time permits, referral dashboard in Q2. Budget under $8k using existing Stripe, though dev has not set up webhook keys yet.';

export const TOUR_STAGE1_DATA: Omit<AgentReport, 'id' | 'createdAt' | 'tasksGeneratedCount'> = {
  rawMessage: TOUR_SAMPLE_MESSAGE,
  buckets: {
    critical: [
      'Customer portal live before March 15th investor demo.',
      'Google SSO login required.',
      'Monthly PDF invoice downloads required.',
    ],
    high: [
      'Budget ceiling is $8k.',
      'Use existing Stripe integration.',
      'Stripe webhook keys are not yet set up.',
    ],
    medium: ['Dark mode if time permits.'],
    low: ['Referral dashboard scheduled for Q2.'],
  },
  executiveSummary:
    'The client requires a customer billing portal live for a Series A investor demo on March 15th. The build must use existing Stripe integration within an $8k budget and include Google SSO and monthly PDF invoice downloads.',
  detectedRisks: [
    'Missing Stripe webhook keys threaten integration testing ahead of the March 15th deadline.',
    'Fixed March 15th investor demo deadline creates scope pressure under the $8k budget ceiling.',
  ],
  clarifyingQuestions: [
    'When will the Stripe webhook keys be provided to the development team?',
    'What specific data fields or layout rules are required for the monthly PDF invoices?',
    'If the March 15th deadline tightens, which feature flexes first for the MVP?',
  ],
};

export const TOUR_STAGE2_TASKS: ProposedTaskDraft[] = [
  {
    title: 'Launch customer portal before March 15th demo',
    description:
      'Scope: Deploy customer portal for public investor demo.\nConstraints & Done Criteria: Live before March 15th; stay within $8k budget.',
    priority: 'CRITICAL',
  },
  {
    title: 'Implement Google SSO login',
    description:
      'Scope: Add Google SSO user authentication.\nConstraints & Done Criteria: Required for March 15th demo; budget under $8k.',
    priority: 'CRITICAL',
  },
  {
    title: 'Enable monthly PDF invoice downloads',
    description:
      'Scope: Build monthly PDF invoice generator and download flow.\nConstraints & Done Criteria: Required for March 15th demo; budget under $8k.',
    priority: 'CRITICAL',
  },
  {
    title: 'Configure existing Stripe integration',
    description:
      'Scope: Connect portal billing to existing Stripe account.\nConstraints & Done Criteria: Budget under $8k.',
    priority: 'HIGH',
  },
  {
    title: 'Set up Stripe webhook keys',
    description:
      'Scope: Obtain and configure missing Stripe webhook keys.\nConstraints & Done Criteria: Prerequisite blocker for Stripe invoice sync.',
    priority: 'HIGH',
  },
  {
    title: 'Add dark mode UI theme',
    description:
      'Scope: Implement optional dark mode toggle.\nConstraints & Done Criteria: Optional if time permits.',
    priority: 'MEDIUM',
  },
  {
    title: 'Plan referral dashboard for Q2',
    description:
      'Scope: Scope and design referral dashboard.\nConstraints & Done Criteria: Deferred to Q2 roadmap.',
    priority: 'LOW',
  },
];