// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Check, CheckCheck, ShieldCheck, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';
import { PriorityBadge } from '../components/PriorityBadge';
import { PRIORITIES, type Priority, type TaskCard } from '../datamodels/task';

interface StagingTrayProps {
  tasks: TaskCard[];
  onUpdateTask: (
    taskId: string,
    patch: Partial<Pick<TaskCard, 'title' | 'description' | 'priority'>>
  ) => void;
  onConfirmTask: (taskId: string) => void;
  onConfirmAll: () => void;
  onDiscardTask: (taskId: string) => void;
}

export function StagingTray({
  tasks,
  onUpdateTask,
  onConfirmTask,
  onConfirmAll,
  onDiscardTask,
}: StagingTrayProps) {
  return (
    <section
      className="card stack-md"
      style={{ borderStyle: 'dashed', borderColor: 'var(--primary-soft-border)' }}
      aria-label="Staging To Confirm Section"
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-primary">STAGING: TO CONFIRM (FROM AGENT)</span>
            <span className="badge badge-neutral">{tasks.length} pending</span>
          </div>
          <p className="form-hint" style={{ marginTop: 4 }}>
            Separate intake queue — edit and confirm tasks to move them into Stage 01 (BACKLOG) of the main board.
          </p>
        </div>

        {tasks.length > 0 ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            data-tour="confirm-all-btn"
            onClick={onConfirmAll}
          >
            <CheckCheck size={14} /> Confirm All → Backlog
          </button>
        ) : null}
      </div>

      {tasks.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck size={20} />}
          title="Staging tray is empty"
          description="Run Stage 2 on a semantic report to stage extracted tasks here for review before they enter your 4-stage Kanban board."
        />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))',
            gap: 12,
          }}
        >
          {tasks.map((task) => (
            <article
              key={task.id}
              className="card"
              style={{
                padding: 14,
                background: 'var(--bg-subtle)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <PriorityBadge priority={task.priority} />
                <select
                  className="select mono"
                  style={{ width: 120, padding: '3px 8px', fontSize: '0.78rem' }}
                  value={task.priority}
                  onChange={(e) =>
                    onUpdateTask(task.id, { priority: e.target.value as Priority })
                  }
                  aria-label="Staged task priority"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <input
                className="input"
                style={{ fontWeight: 600 }}
                value={task.title}
                onChange={(e) => onUpdateTask(task.id, { title: e.target.value })}
                aria-label="Staged task title"
              />

              <input
                className="input"
                value={task.description}
                onChange={(e) => onUpdateTask(task.id, { description: e.target.value })}
                placeholder="Task description..."
                aria-label="Staged task description"
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 8,
                  paddingTop: 8,
                  borderTop: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  className="btn btn-xs btn-danger"
                  onClick={() => onDiscardTask(task.id)}
                >
                  <Trash2 size={12} /> Discard
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-xs"
                  onClick={() => onConfirmTask(task.id)}
                >
                  <Check size={12} /> Confirm &amp; Move to Board
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}