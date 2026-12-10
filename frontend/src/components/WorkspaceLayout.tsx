// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import {
  ArrowLeft,
  Bell,
  Bot,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Edit3,
  KanbanSquare,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useParams } from 'react-router';
import { useBackgroundJobs } from '../agent/backgroundJobsStore';
import { ThemeSwitcher } from '../components/ThemeSwitcher';
import { ToastViewport } from '../components/ui/ToastViewport';
import { exportProjectToJson } from '../datamodels/storage';
import { useProjects, useTheme, useToast, type WorkspaceOutletContext } from '../hooks/useAppContext';
import { TaskEditorModal } from '../tracking-board/TaskEditorModal';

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

const SECTION_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  agent: 'Agent (Message Analyzer)',
  history: 'Saved History',
  board: 'Tracking Boards',
  notifications: 'Notifications',
};

export function WorkspaceLayout() {
  const { projectId } = useParams<{ projectId: string }>();
  const { projects, renameProject, createManualTask } = useProjects();
  const { sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const { pushToast } = useToast();
  const { unreadCountForProject } = useBackgroundJobs();
  const location = useLocation();

  const project = projects.find((p) => p.id === projectId);

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!project) {
    return <Navigate to="/" replace />;
  }

  const unreadNotifications = unreadCountForProject(project.id);
  const toConfirmCount = project.tasks.filter((t) => t.status === 'to_confirm').length;
  const activeBoardCount = project.tasks.filter((t) => t.status !== 'to_confirm').length;

  const activeSegment = location.pathname.split('/').pop() ?? 'dashboard';
  const currentSectionLabel = SECTION_LABELS[activeSegment] ?? 'Dashboard';

  const startRename = () => {
    setTitleDraft(project.name);
    setEditingTitle(true);
  };

  const commitRename = () => {
    if (titleDraft.trim() && titleDraft.trim() !== project.name) {
      renameProject(project.id, titleDraft.trim());
      pushToast({ title: 'Project renamed', variant: 'info' });
    }
    setEditingTitle(false);
  };

  const navItems = [
    {
      to: `/project/${project.id}/dashboard`,
      label: 'Dashboard',
      step: '01',
      icon: LayoutDashboard,
    },
    {
      to: `/project/${project.id}/agent`,
      label: 'Message Analyzer',
      step: '02',
      icon: Bot,
      badge: toConfirmCount > 0 ? toConfirmCount : undefined,
      solidBadge: true,
    },
    {
      to: `/project/${project.id}/history`,
      label: 'Saved History',
      step: '03',
      icon: Clock,
      badge: project.history.length > 0 ? project.history.length : undefined,
    },
    {
      to: `/project/${project.id}/board`,
      label: 'Tracking Boards',
      step: '04',
      icon: KanbanSquare,
      badge: activeBoardCount,
    },
    {
      to: `/project/${project.id}/notifications`,
      label: 'Notifications',
      step: '05',
      icon: Bell,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
      solidBadge: unreadNotifications > 0,
    },
  ];

  return (
    <div className="app-shell">
      <a href="#workspace-main" className="skip-link">
        Skip to main content
      </a>

      <div
        className={`mobile-drawer-backdrop ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => setMobileMenuOpen(false)}
        aria-hidden="true"
      />

      {/* Left Sidebar */}
      <aside
        className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}
        aria-label="Project workspace navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <div className="brand-logo" aria-hidden="true">
              <ScopeLogoIcon />
            </div>
            {!sidebarCollapsed || mobileMenuOpen ? (
              <div className="brand-text">
                <span className="brand-name">Message to Brief</span>
                <span className="brand-sub">Workspace</span>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm desktop-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          {mobileMenuOpen ? (
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm mobile-menu-btn"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>

        <nav className="sidebar-nav">
          <Link
            to="/"
            className="sidebar-link"
            onClick={() => setMobileMenuOpen(false)}
            data-tooltip={sidebarCollapsed ? 'Back to Projects' : undefined}
          >
            <ArrowLeft size={16} style={{ flexShrink: 0 }} />
            {!sidebarCollapsed || mobileMenuOpen ? (
              <span className="sidebar-link-label">Back to Projects</span>
            ) : null}
          </Link>

          {!sidebarCollapsed || mobileMenuOpen ? (
            <div
              style={{
                margin: '6px 4px 10px',
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              <p className="eyebrow" style={{ fontSize: '0.66rem' }}>
                ACTIVE PROJECT
              </p>
              {editingTitle ? (
                <input
                  className="input"
                  style={{ marginTop: 4, padding: '4px 8px', fontSize: '0.86rem', fontWeight: 700 }}
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitRename();
                    if (e.key === 'Escape') setEditingTitle(false);
                  }}
                  autoFocus
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    marginTop: 2,
                  }}
                >
                  <button
                    type="button"
                    onClick={startRename}
                    title="Click to rename project"
                    style={{
                      border: 'none',
                      background: 'transparent',
                      padding: 0,
                      textAlign: 'left',
                      fontWeight: 700,
                      fontSize: '0.9rem',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      flex: 1,
                    }}
                  >
                    {project.name}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-icon btn-xs"
                    onClick={startRename}
                    aria-label="Rename project"
                  >
                    <Edit3 size={12} />
                  </button>
                </div>
              )}
              <span className="badge badge-neutral" style={{ marginTop: 6 }}>
                {project.clientLabel}
              </span>
            </div>
          ) : null}

          {!sidebarCollapsed || mobileMenuOpen ? (
            <div className="sidebar-section-label">Workspace Views</div>
          ) : null}

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                data-tooltip={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={18} style={{ flexShrink: 0 }} aria-hidden="true" />
                {!sidebarCollapsed || mobileMenuOpen ? (
                  <>
                    <span className="sidebar-link-label">{item.label}</span>
                    {item.badge !== undefined ? (
                      <span
                        className="sidebar-badge"
                        style={
                          item.solidBadge
                            ? { background: 'var(--primary)', color: 'var(--primary-ink)' }
                            : undefined
                        }
                      >
                        {item.badge}
                      </span>
                    ) : (
                      <span className="mono" style={{ fontSize: '0.7rem', opacity: 0.55 }}>
                        {item.step}
                      </span>
                    )}
                  </>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="mock-status-pill">
            <span className="mock-dot live" aria-hidden="true" />
            {!sidebarCollapsed || mobileMenuOpen ? (
              <span>Local Storage Synced</span>
            ) : null}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="main-wrapper">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost btn-icon btn-sm mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>

            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/">Projects</Link>
              <ChevronRight size={14} />
              <span>{project.name}</span>
              <ChevronRight size={14} />
              <span className="breadcrumb-current">{currentSectionLabel}</span>
            </nav>
          </div>

          <div className="topbar-right">
            <Link
              to={`/project/${project.id}/board`}
              className={`badge ${toConfirmCount > 0 ? 'badge-primary' : 'badge-neutral'}`}
              title="View To Confirm staging queue"
            >
              {toConfirmCount} To Confirm
            </Link>

            <ThemeSwitcher />

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                exportProjectToJson(project);
                pushToast({
                  title: 'Project exported',
                  description: `Downloaded JSON snapshot for ${project.name}.`,
                  variant: 'info',
                });
              }}
            >
              <Download size={14} /> <span className="hide-sm">Export JSON</span>
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setNewTaskOpen(true)}
            >
              <Plus size={14} /> New Task
            </button>
          </div>
        </header>

        <main id="workspace-main" className="main-content" tabIndex={-1}>
          <Outlet context={{ project } satisfies WorkspaceOutletContext} />
        </main>
      </div>

      <TaskEditorModal
        open={newTaskOpen}
        onClose={() => setNewTaskOpen(false)}
        onSave={(data) => {
          createManualTask(project.id, data);
          pushToast({ title: 'Task created on board', variant: 'success' });
        }}
      />

      <ToastViewport />

      <style>{`
        @media (max-width: 640px) {
          .hide-sm { display: none !important; }
        }
      `}</style>
    </div>
  );
}