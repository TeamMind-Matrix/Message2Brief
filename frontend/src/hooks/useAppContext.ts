// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useContext } from 'react';
import { useOutletContext } from 'react-router';
import { ThemeContext, type ThemeContextValue } from '../contexts/themeStore';
import { ToastContext, type ToastContextValue } from '../contexts/toastStore';
import type { Project } from '../datamodels/project';
import { ProjectContext, type ProjectContextValue } from '../datamodels/projectContextStore';

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}

export function useProjects(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProjects must be used inside ProjectProvider');
  return ctx;
}

export interface WorkspaceOutletContext {
  project: Project;
}

export function useWorkspaceProject(): Project {
  return useOutletContext<WorkspaceOutletContext>().project;
}
