// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { createContext } from 'react';
import type { AgentReport, ProposedTaskDraft } from './agent';
import type { Project } from './project';
import type { BoardStage, Priority, TaskCard } from './task';

export interface ProjectContextValue {
  projects: Project[];

  // Project-level operations
  createProject: (name: string, clientLabel: string) => Project;
  importProject: (project: Project) => Project;
  deleteProject: (projectId: string) => void;
  renameProject: (projectId: string, newName: string) => void;
  loadSampleProjects: () => void;

  // Report & Analyzer operations
  addReport: (projectId: string, report: AgentReport) => void;
  incrementReportTaskCount: (projectId: string, reportId: string, count: number) => void;

  // Staging ("to_confirm") operations
  addStagedTasks: (projectId: string, drafts: ProposedTaskDraft[], sourceReportId: string) => TaskCard[];
  confirmTask: (projectId: string, taskId: string) => void;
  confirmAllTasks: (projectId: string) => void;

  // Active Board & Task CRUD operations
  createManualTask: (
    projectId: string,
    input: { title: string; description: string; priority: Priority; status: BoardStage }
  ) => TaskCard;
  updateTask: (
    projectId: string,
    taskId: string,
    patch: Partial<Pick<TaskCard, 'title' | 'description' | 'priority' | 'status'>>
  ) => void;
  moveTaskStage: (projectId: string, taskId: string, targetStage: BoardStage) => void;
  deleteTask: (projectId: string, taskId: string) => void;
}

export const ProjectContext = createContext<ProjectContextValue | null>(null);
