// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import type { Project } from './project';

export const STORAGE_KEY = 'client_scope_projects_v1';

/** Load all projects from localStorage, returning [] on empty or invalid storage. */
export function loadProjects(): Project[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidProject);
  } catch {
    return [];
  }
}

/** Persist projects array safely to localStorage. */
export function saveProjects(projects: Project[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (err) {
    console.error('Failed to save projects to localStorage:', err);
  }
}

function isValidProject(candidate: unknown): candidate is Project {
  if (!candidate || typeof candidate !== 'object') return false;
  const p = candidate as Partial<Project>;
  return (
    typeof p.id === 'string' &&
    typeof p.name === 'string' &&
    Array.isArray(p.tasks) &&
    Array.isArray(p.history)
  );
}

/** Trigger a browser JSON download for a single project. */
export function exportProjectToJson(project: Project): void {
  const payload = JSON.stringify(project, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const slug =
    project.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'project';
  anchor.href = url;
  anchor.download = `${slug}-scope.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/**
 * Parse and validate an imported project JSON string.
 * Assigns fresh UUIDs to the project and its tasks to prevent key collisions on repeated imports.
 */
export function parseImportedProjectJson(rawJson: string): Project {
  const parsed: unknown = JSON.parse(rawJson);
  if (!isValidProject(parsed)) {
    throw new Error('Invalid project JSON: missing required fields (id, name, tasks, history).');
  }

  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: parsed.name.trim() || 'Imported Project',
    clientLabel:
      typeof parsed.clientLabel === 'string' && parsed.clientLabel.trim()
        ? parsed.clientLabel.trim()
        : 'General Client',
    createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : now,
    updatedAt: now,
    tasks: parsed.tasks.map((task) => ({
      id: crypto.randomUUID(),
      title: typeof task.title === 'string' ? task.title : 'Untitled Task',
      description: typeof task.description === 'string' ? task.description : '',
      priority:
        task.priority === 'CRITICAL' ||
        task.priority === 'HIGH' ||
        task.priority === 'MEDIUM' ||
        task.priority === 'LOW'
          ? task.priority
          : 'MEDIUM',
      status:
        task.status === 'to_confirm' ||
        task.status === 'backlog' ||
        task.status === 'in_progress' ||
        task.status === 'client_review' ||
        task.status === 'done'
          ? task.status
          : 'backlog',
      sourceReportId: typeof task.sourceReportId === 'string' ? task.sourceReportId : undefined,
      createdAt: typeof task.createdAt === 'string' ? task.createdAt : now,
      updatedAt: typeof task.updatedAt === 'string' ? task.updatedAt : now,
    })),
    history: parsed.history.map((report) => ({
      id: typeof report.id === 'string' && report.id ? report.id : crypto.randomUUID(),
      createdAt: typeof report.createdAt === 'string' ? report.createdAt : now,
      rawMessage: typeof report.rawMessage === 'string' ? report.rawMessage : '',
      buckets: report.buckets ?? { critical: [], high: [], medium: [], low: [] },
      executiveSummary:
        typeof report.executiveSummary === 'string' ? report.executiveSummary : 'Imported brief',
      detectedRisks: Array.isArray(report.detectedRisks) ? report.detectedRisks : [],
      clarifyingQuestions: Array.isArray(report.clarifyingQuestions)
        ? report.clarifyingQuestions
        : [],
      tasksGeneratedCount:
        typeof report.tasksGeneratedCount === 'number' ? report.tasksGeneratedCount : 0,
    })),
  };
}

/** Optional sample workspace data aligned with agent_docs prototype presets. */
export function buildSampleProjects(): Project[] {
  const now = new Date().toISOString();
  const rep1 = crypto.randomUUID();

  return [
    {
      id: crypto.randomUUID(),
      name: 'B2B Enterprise Portal',
      clientLabel: 'Client Intake & 4-Stage Delivery',
      createdAt: now,
      updatedAt: now,
      history: [
        {
          id: rep1,
          createdAt: now,
          rawMessage:
            'Hey team! Quick update before Thursday steering — we need to launch the new B2B self-serve onboarding portal by the 28th of this month. It MUST support Google & Microsoft SSO out of the box, and admins need a CSV export of workspace audit logs. Legal mentioned GDPR EU data residency might require EU hosting, though we have not confirmed with our CTO yet.',
          buckets: {
            critical: [
              'Build B2B self-serve onboarding portal as primary deliverable.',
              'Implement Google & Microsoft SSO authentication out of the box.',
              'Deliver CSV export of workspace audit logs for admin roles.',
            ],
            high: [
              'Hard target deadline: 28th of this month ahead of Q1 demos.',
              'Potential compliance blocker: GDPR EU data residency flagged by legal (pending CTO).',
            ],
            medium: ['Keep UI clean, minimal, and uncluttered.'],
            low: ['Stakeholder noted appreciation for previous typography deck.'],
          },
          executiveSummary:
            'Client requests a production-ready B2B self-serve onboarding portal with dual SSO (Google/Microsoft) and admin audit-log CSV exports before the 28th.',
          detectedRisks: [
            'High schedule & compliance risk: EU GDPR hosting residency pending CTO confirmation impacts infrastructure provisioning.',
          ],
          clarifyingQuestions: [
            'Has your CTO confirmed whether EU-only GDPR data residency is mandatory for the 28th launch?',
            'For Google & Microsoft SSO, do you require SAML 2.0 / OIDC enterprise tenant configuration or standard OAuth?',
            'Which specific columns and date filters are required in the admin audit log CSV export?',
          ],
          tasksGeneratedCount: 4,
        },
      ],
      tasks: [
        {
          id: crypto.randomUUID(),
          title: 'Configure SSO SAML metadata endpoints',
          description: 'Support Google Workspace and Microsoft Entra enterprise SSO logins.',
          priority: 'CRITICAL',
          status: 'backlog',
          sourceReportId: rep1,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          title: 'Draft workspace audit log table & CSV export',
          description: 'Exportable admin audit events filtered by actor and date.',
          priority: 'HIGH',
          status: 'in_progress',
          sourceReportId: rep1,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          title: 'Validate client clarifying questions template',
          description: 'Confirm GDPR hosting requirement with client CTO.',
          priority: 'MEDIUM',
          status: 'client_review',
          sourceReportId: rep1,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          title: 'Initialize project hub & workspace setup',
          description: 'Core workspace structure ready for client intake.',
          priority: 'LOW',
          status: 'done',
          createdAt: now,
          updatedAt: now,
        },
        {
          id: crypto.randomUUID(),
          title: 'Verify EU GDPR hosting & infrastructure readiness',
          description: 'Extracted from HIGH constraints bucket — awaiting human confirmation.',
          priority: 'HIGH',
          status: 'to_confirm',
          sourceReportId: rep1,
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: crypto.randomUUID(),
      name: 'Client Intake Automation',
      clientLabel: 'Semantic Triage & Workflows',
      createdAt: now,
      updatedAt: now,
      history: [],
      tasks: [
        {
          id: crypto.randomUUID(),
          title: 'Define webhook payload schema for intake triage',
          description: 'Ensure client email threads normalize into plain text.',
          priority: 'HIGH',
          status: 'backlog',
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ];
}
