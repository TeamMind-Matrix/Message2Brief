// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import {
  AlertCircle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Clock,
  KanbanSquare,
  ListTodo,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router';
import { EmptyState } from '../components/ui/EmptyState';
import { BOARD_STAGES, PRIORITIES, type Priority } from '../datamodels/task';
import { useWorkspaceProject } from '../hooks/useAppContext';
import { KpiMetricCard } from './KpiMetricCard';

const PRIORITY_COLORS: Record<Priority, string> = {
  CRITICAL: 'var(--critical-fg)',
  HIGH: 'var(--high-fg)',
  MEDIUM: 'var(--medium-fg)',
  LOW: 'var(--low-fg)',
};

export function DashboardPage() {
  const project = useWorkspaceProject();

  const activeTasks = project.tasks.filter((t) => t.status !== 'to_confirm');
  const pendingCount = project.tasks.filter((t) => t.status === 'to_confirm').length;
  const criticalHighOpen = activeTasks.filter(
    (t) => t.status !== 'done' && (t.priority === 'CRITICAL' || t.priority === 'HIGH')
  ).length;
  const doneCount = activeTasks.filter((t) => t.status === 'done').length;
  const completionRate =
    activeTasks.length > 0 ? Math.round((doneCount / activeTasks.length) * 100) : 0;

  const latestReport = project.history[0];
  const maxActive = Math.max(activeTasks.length, 1);

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <p className="eyebrow">PROJECT WORKSPACE OVERVIEW</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Overview of active 4-stage board tasks, pending &ldquo;To Confirm&rdquo; drafts, and saved message briefs.
          </p>
        </div>

        <Link to={`/project/${project.id}/agent`} className="btn btn-primary btn-sm">
          <Sparkles size={15} /> + Analyze Client Message
        </Link>
      </div>

      {/* 4 KPI Cards */}
      <section className="kpi-grid" data-tour="dashboard-kpis">
        <KpiMetricCard
          eyebrow="ACTIVE BOARD TASKS"
          value={activeTasks.length}
          hint="Confirmed across 4 Kanban stages"
          icon={<ListTodo size={16} />}
          to={`/project/${project.id}/board`}
        />
        <KpiMetricCard
          eyebrow="PENDING CONFIRMATION"
          value={pendingCount}
          hint={pendingCount > 0 ? 'Click to review in Tracking Boards →' : 'Staging tray is clear'}
          icon={<Clock size={16} />}
          to={`/project/${project.id}/board`}
        />
        <KpiMetricCard
          eyebrow="CRITICAL & HIGH OPEN"
          value={criticalHighOpen}
          hint={`${project.history.length} analyzed message report(s)`}
          icon={<AlertCircle size={16} />}
          to={`/project/${project.id}/history`}
        />
        <KpiMetricCard
          eyebrow="COMPLETION RATE"
          value={`${completionRate}%`}
          hint={`${doneCount} of ${activeTasks.length} active tasks done`}
          icon={<CheckCircle2 size={16} />}
        />
      </section>

      {/* Main Overview Grid */}
      <section className="grid-2">
        {/* Left: Latest Scope Brief + Recent Analyses */}
        <div className="stack-md">
          <div className="card stack-md">
            <div className="card-header" style={{ marginBottom: 0 }}>
              <span className="eyebrow">LATEST SCOPE BRIEF</span>
              <Link to={`/project/${project.id}/agent`} className="btn btn-xs">
                Open Analyzer <ArrowRight size={12} />
              </Link>
            </div>

            {latestReport ? (
              <>
                <p className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                  {new Date(latestReport.createdAt).toLocaleString()}
                </p>
                <p style={{ fontSize: '0.93rem', fontWeight: 500 }}>{latestReport.executiveSummary}</p>

                <div>
                  <p className="eyebrow" style={{ marginBottom: 8 }}>
                    DETECTED RISKS ({latestReport.detectedRisks.length})
                  </p>
                  {latestReport.detectedRisks.length > 0 ? (
                    <ul
                      style={{
                        margin: 0,
                        paddingLeft: 18,
                        fontSize: '0.86rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {latestReport.detectedRisks.map((risk, idx) => (
                        <li key={idx} style={{ marginBottom: 4 }}>
                          {risk}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="form-hint">No major risks flagged.</p>
                  )}
                </div>
              </>
            ) : (
              <EmptyState
                icon={<Bot size={22} />}
                title="No scope reports yet"
                description="Paste a client email or meeting transcript in the Message Analyzer to generate your first semantic brief."
                action={
                  <Link to={`/project/${project.id}/agent`} className="btn btn-primary btn-sm">
                    Analyze First Message →
                  </Link>
                }
              />
            )}
          </div>

          {/* Workflow Pipeline Shortcuts */}
          <div className="card stack-sm">
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              WORKFLOW PIPELINE SHORTCUTS
            </p>

            <Link
              to={`/project/${project.id}/agent`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.89rem' }}>02. Agent: Paste Client Message</p>
                <p className="form-hint">Filter into semantic buckets, report &amp; questions</p>
              </div>
              <ArrowRight size={15} />
            </Link>

            <Link
              to={`/project/${project.id}/history`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.89rem' }}>03. Saved History</p>
                <p className="form-hint">Inspect {project.history.length} past breakdown(s) &amp; re-extract tasks</p>
              </div>
              <ArrowRight size={15} />
            </Link>

            <Link
              to={`/project/${project.id}/board`}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
                background: 'var(--bg-subtle)',
              }}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.89rem' }}>
                  04. Tracking Boards ({pendingCount} To Confirm)
                </p>
                <p className="form-hint">Approve staged tasks into the 4-stage execution board</p>
              </div>
              <KanbanSquare size={15} />
            </Link>
          </div>
        </div>

        {/* Right: Priority Distribution & Stage Breakdown */}
        <div className="card stack-lg">
          <div className="stack-sm">
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              PRIORITY DISTRIBUTION (ACTIVE BOARD)
            </p>
            {PRIORITIES.map((priority) => {
              const count = activeTasks.filter((t) => t.priority === priority).length;
              const pct = Math.round((count / maxActive) * 100);
              return (
                <div key={priority} className="stack-sm" style={{ gap: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {priority}
                    </span>
                    <span className="mono">{count}</span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: PRIORITY_COLORS[priority] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="stack-sm">
            <p className="eyebrow" style={{ marginBottom: 4 }}>
              STAGE BREAKDOWN (4 STAGES)
            </p>
            {BOARD_STAGES.map((stage) => {
              const count = activeTasks.filter((t) => t.status === stage.id).length;
              const pct = Math.round((count / maxActive) * 100);
              return (
                <div key={stage.id} className="stack-sm" style={{ gap: 5 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span className="mono">{stage.label}</span>
                    <span className="mono">{count}</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
