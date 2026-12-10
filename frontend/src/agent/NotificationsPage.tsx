// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { AlertCircle, ArrowRight, Bell, CheckCircle2, Loader2, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../components/ui/EmptyState';
import { useWorkspaceProject } from '../hooks/useAppContext';
import { getReasoningPhaseLabel, useBackgroundJobs } from './backgroundJobsStore';

export function NotificationsPage() {
  const project = useWorkspaceProject();
  const { jobs, markProjectNotificationsRead, clearCompletedJobsForProject } = useBackgroundJobs();
  const [, setNow] = useState(0);

  const projectJobs = jobs.filter((j) => j.projectId === project.id);
  const hasRunning = projectJobs.some((j) => j.status === 'running');
  const hasFinished = projectJobs.some((j) => j.status !== 'running');

  useEffect(() => {
    markProjectNotificationsRead(project.id);
  }, [project.id, projectJobs.length, markProjectNotificationsRead]);

  useEffect(() => {
    if (!hasRunning) return;
    const id = window.setInterval(() => setNow((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [hasRunning]);

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <p className="eyebrow">BACKGROUND RUNS &amp; ALERTS</p>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">
            Track running reasoning jobs and completion notices for <strong>{project.name}</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {hasFinished ? (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => clearCompletedJobsForProject(project.id)}
            >
              <Trash2 size={14} /> Clear Finished
            </button>
          ) : null}
          <Link to={`/project/${project.id}/agent`} className="btn btn-primary btn-sm">
            Open Message Analyzer <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {projectJobs.length === 0 ? (
        <EmptyState
          icon={<Bell size={22} />}
          title="No notifications yet"
          description="Start a Stage 1 analysis or Stage 2 task extraction in Message Analyzer—you can close toasts or switch tabs and check back here when it finishes."
          action={
            <Link to={`/project/${project.id}/agent`} className="btn btn-primary btn-sm">
              Go to Message Analyzer
            </Link>
          }
        />
      ) : (
        <div className="stack-sm">
          {projectJobs.map((job) => {
            const endTime = job.finishedAt ?? Date.now();
            const elapsedSec = Math.max(1, Math.floor((endTime - job.startedAt) / 1000));
            const title =
              job.kind === 'stage1'
                ? 'Stage 1 Scope Analysis'
                : 'Stage 2 Task Extraction';

            return (
              <div
                key={job.id}
                className="card"
                style={{
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1 }}>
                  <div style={{ marginTop: 2, flexShrink: 0 }}>
                    {job.status === 'running' ? (
                      <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    ) : job.status === 'completed' ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertCircle size={16} />
                    )}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{title}</strong>
                      <span className="badge badge-neutral mono">{elapsedSec}s</span>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 3 }}>
                      {job.status === 'running'
                        ? getReasoningPhaseLabel(job.kind, elapsedSec)
                        : job.status === 'completed'
                          ? job.kind === 'stage1'
                            ? 'Finished: Semantic brief saved to Saved History.'
                            : `Finished: ${job.stagedCount ?? 0} task(s) added to "To Confirm" staging.`
                          : job.error ?? 'Job failed.'}
                    </p>
                  </div>
                </div>

                {job.status === 'completed' ? (
                  <Link
                    to={
                      job.kind === 'stage1'
                        ? `/project/${project.id}/history`
                        : `/project/${project.id}/board`
                    }
                    className="btn btn-xs"
                  >
                    {job.kind === 'stage1' ? 'View in History' : 'Review in Board'}{' '}
                    <ArrowRight size={12} />
                  </Link>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}