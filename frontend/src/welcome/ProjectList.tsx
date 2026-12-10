// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { ArrowRight, Download, FolderKanban, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import type { Project } from '../datamodels/project';
import { exportProjectToJson } from '../datamodels/storage';

interface ProjectListProps {
  projects: Project[];
  onDelete: (projectId: string) => void;
  onOpenNewModal: () => void;
  onLoadSamples: () => void;
}

export function ProjectList({
  projects,
  onDelete,
  onOpenNewModal,
  onLoadSamples,
}: ProjectListProps) {
  const navigate = useNavigate();
  const [pendingDelete, setPendingDelete] = useState<Project | null>(null);

  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<FolderKanban size={24} />}
        title="It is quiet here"
        description="No active projects found. Click 'Add New Project' above to create your first workspace, or import an existing JSON scope file."
        action={
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={onOpenNewModal}>
              <Plus size={15} /> Add New Project
            </button>
            <button type="button" className="btn" onClick={onLoadSamples}>
              <Sparkles size={15} /> Load Sample Projects
            </button>
          </div>
        }
      />
    );
  }

  return (
    <>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16,
        }}
      >
        {projects.map((project) => {
          const activeCount = project.tasks.filter((t) => t.status !== 'to_confirm').length;
          const toConfirmCount = project.tasks.filter((t) => t.status === 'to_confirm').length;
          const doneCount = project.tasks.filter((t) => t.status === 'done').length;
          const progress = activeCount > 0 ? Math.round((doneCount / activeCount) * 100) : 0;

          return (
            <article
              key={project.id}
              className="card card-hover"
              onClick={() => navigate(`/project/${project.id}/dashboard`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/project/${project.id}/dashboard`);
                }
              }}
              style={{
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span className="badge badge-neutral">{project.clientLabel}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      exportProjectToJson(project);
                    }}
                    title="Export project JSON"
                  >
                    <Download size={12} /> JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-xs btn-danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingDelete(project);
                    }}
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: '1.12rem', fontWeight: 700, letterSpacing: '-0.015em' }}>
                  {project.name}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <div className="progress-track" style={{ flex: 1 }}>
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {progress}%
                  </span>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                  paddingTop: 10,
                  borderTop: '1px solid var(--border-subtle)',
                  fontSize: '0.82rem',
                  color: 'var(--text-muted)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="mono">{activeCount} active tasks</span>
                  {toConfirmCount > 0 ? (
                    <span className="badge badge-primary">{toConfirmCount} To Confirm</span>
                  ) : null}
                  <span className="mono">{project.history.length} reports</span>
                </div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600, color: 'var(--primary)' }}>
                  Open <ArrowRight size={13} />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <ConfirmDialog
        open={pendingDelete !== null}
        variant="danger"
        title="Delete Project Workspace"
        message={
          pendingDelete
            ? `Permanently delete "${pendingDelete.name}" and all ${pendingDelete.tasks.length} tasks from local storage?`
            : ''
        }
        confirmLabel="Delete Project"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDelete(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </>
  );
}
