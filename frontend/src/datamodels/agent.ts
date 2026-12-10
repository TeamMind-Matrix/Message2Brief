import type { Priority } from './task';

export interface SemanticBuckets {
  critical: string[];
  high: string[];
  medium: string[];
  low: string[];
}

export interface AgentReport {
  id: string;
  createdAt: string;
  rawMessage: string;
  buckets: SemanticBuckets;
  executiveSummary: string;
  detectedRisks: string[];
  clarifyingQuestions: string[];
  tasksGeneratedCount: number;
}

export interface ProposedTaskDraft {
  title: string;
  description: string;
  priority: Priority;
}
