// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { AlertCircle, Brain, CheckCircle2, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getReasoningPhaseLabel, useBackgroundJobs } from './backgroundJobsStore';

export function BackgroundJobsToast() {
  const { jobs, hideToast } = useBackgroundJobs();
  const [, setNow] = useState(0);

  const visibleJobs = jobs.filter((j) => !j.toastDismissed).slice(0, 3);
  const hasRunning = visibleJobs.some((j) => j.status === 'running');

  useEffect(() => {
    if (!hasRunning) return;
    const id = window.setInterval(() => setNow((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [hasRunning]);

  // Auto-dismiss completed toast cards after 6 seconds (job stays in Notifications tab)
  useEffect(() => {
    const completed = visibleJobs.filter((j) => j.status === 'completed');
    if (completed.length === 0) return;

    const timers = completed.map((job) =>
      window.setTimeout(() => hideToast(job.id), 6000)
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [visibleJobs, hideToast]);

  if (visibleJobs.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        zIndex: 90,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        width: 'min(380px, calc(100vw - 32px))',
        pointerEvents: 'none',
      }}
    >
      {visibleJobs.map((job) => {
        const endTime = job.finishedAt ?? Date.now();
        const elapsedSec = Math.max(1, Math.floor((endTime - job.startedAt) / 1000));
        const stageLabel = job.kind === 'stage1' ? 'Stage 1 Reasoning' : 'Stage 2 Reasoning';

        return (
          <div
            key={job.id}
            style={{
              pointerEvents: 'auto',
              background: 'var(--bg-elevated, var(--bg-surface, #141418))',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md, 10px)',
              padding: '12px 14px',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.28)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 10,
            }}
          >
            <div style={{ marginTop: 2, flexShrink: 0 }}>
              {job.status === 'running' ? (
                <Brain size={17} />
              ) : job.status === 'completed' ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertCircle size={17} />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <strong style={{ fontSize: '0.86rem' }}>{stageLabel}</strong>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  {elapsedSec}s
                </span>
              </div>

              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3 }}>
                {job.status === 'running'
                  ? `${getReasoningPhaseLabel(job.kind, elapsedSec)} Closing this toast keeps it running.`
                  : job.status === 'completed'
                    ? job.kind === 'stage1'
                      ? 'Done! Semantic brief saved to history.'
                      : `Done! ${job.stagedCount ?? 0} task(s) staged in "To Confirm".`
                    : job.error ?? 'Background job failed.'}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {job.status === 'running' ? (
                <Loader2
                  size={14}
                  style={{ animation: 'spin 1s linear infinite', opacity: 0.8 }}
                />
              ) : null}
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-xs"
                onClick={() => hideToast(job.id)}
                aria-label="Hide toast notification"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}