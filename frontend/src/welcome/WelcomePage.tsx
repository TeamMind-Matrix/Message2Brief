// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Compass, Plus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { ToastViewport } from '../components/ui/ToastViewport';
import { parseImportedProjectJson } from '../datamodels/storage';
import { useDemoTour } from '../demomode/demoContextStore';
import { useProjects, useToast } from '../hooks/useAppContext';
import { NewProjectModal } from './NewProjectModal';
import { ProjectList } from './ProjectList';

function ScopeLogoIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3H6a3 3 0 0 0-3 3v7a3 3 0 0 0 3 3h1v3l3.5-3H15a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3Z" />
      <path
        d="M18 9h1a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v2.5L15.2 19H11a2 2 0 0 1-2-2v-1"
        opacity="0.75"
      />
      <line x1="7.5" y1="8.5" x2="13.5" y2="8.5" />
      <line x1="7.5" y1="11.5" x2="11.5" y2="11.5" />
    </svg>
  );
}

export function WelcomePage() {
  const { projects, createProject, importProject, deleteProject, loadSampleProjects } = useProjects();
  const { pushToast } = useToast();
  const { startTour } = useDemoTour();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleCreate = (name: string, clientLabel: string) => {
    const project = createProject(name, clientLabel);
    setModalOpen(false);
    pushToast({
      title: 'Workspace created',
      description: `Opened "${project.name}".`,
      variant: 'success',
    });
    navigate(`/project/${project.id}/dashboard`);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setImportError(null);
      const text = await file.text();
      const imported = parseImportedProjectJson(text);
      importProject(imported);
      pushToast({
        title: 'Project JSON imported',
        description: `Loaded "${imported.name}" with fresh UUIDs.`,
        variant: 'success',
      });
      navigate(`/project/${imported.id}/dashboard`);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to parse imported JSON file.');
    }
  };

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg-canvas)' }}>
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '32px 24px 72px' }}>
        {/* Header Bar */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 28,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="brand-logo" aria-hidden="true">
              <ScopeLogoIcon />
            </div>
            <div>
              <p style={{ fontSize: '1.05rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
                Message 2 Brief
              </p>
              <p className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                SCOPE &amp; WORKFLOW ENGINE // LOCAL STORAGE
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ThemeSwitcher />
          </div>
        </header>

        {/* Primary Action Hero */}
        <section
          className="card"
          style={{
            padding: '28px 30px',
            marginBottom: 28,
            borderColor: 'var(--primary-soft-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ maxWidth: 540 }}>
            <h1 className="page-title">Start a new project workspace</h1>
            <p className="page-subtitle" style={{ marginTop: 6 }}>
              Convert raw client messages and transcripts into prioritized scope buckets,
              risk briefs, clarifying questions, and actionable Kanban tasks.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
              <Plus size={16} /> Add New Project
            </button>
            <button type="button" className="btn" onClick={startTour}>
              <Compass size={16} /> Interactive Guided Tour
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </div>
        </section>

        {importError ? (
          <div className="alert-box danger" style={{ marginBottom: 20 }} role="alert">
            <span>
              <strong>Import Error:</strong> {importError}
            </span>
          </div>
        ) : null}

        {/* Existing Projects Section */}
        <section className="stack-md">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span className="eyebrow">EXISTING PROJECTS ({projects.length})</span>
            <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Stored locally in browser
            </span>
          </div>

          <ProjectList
            projects={projects}
            onDelete={(id) => {
              deleteProject(id);
              pushToast({ title: 'Project deleted', variant: 'info' });
            }}
            onOpenNewModal={() => setModalOpen(true)}
            onLoadSamples={() => {
              loadSampleProjects();
              pushToast({
                title: 'Sample projects loaded',
                description: 'Added B2B Enterprise Portal and Client Intake Automation.',
                variant: 'success',
              });
            }}
          />
        </section>
      </div>

      <NewProjectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreate={handleCreate}
      />
      <ToastViewport />
    </div>
  );
}