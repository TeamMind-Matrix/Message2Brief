// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { AgentReport, ProposedTaskDraft } from './agent';
import type { Project } from './project';
import { ProjectContext } from './projectContextStore';
import { buildSampleProjects, loadProjects, saveProjects } from './storage';
import type { BoardStage, Priority, TaskCard } from './task';

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects());

  useEffect(() => {
    saveProjects(projects);
  }, [projects]);

  const mutateProject = useCallback(
    (projectId: string, updater: (project: Project) => Project) => {
      const now = new Date().toISOString();
      setProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...updater(p), updatedAt: now } : p))
      );
    },
    []
  );

  const createProject = useCallback((name: string, clientLabel: string): Project => {
    const now = new Date().toISOString();
    const project: Project = {
      id: crypto.randomUUID(),
      name: name.trim(),
      clientLabel: clientLabel.trim() || 'General Client',
      createdAt: now,
      updatedAt: now,
      tasks: [],
      history: [],
    };
    setProjects((prev) => [project, ...prev]);
    return project;
  }, []);

  const importProject = useCallback((project: Project): Project => {
    setProjects((prev) => [project, ...prev]);
    return project;
  }, []);

  const deleteProject = useCallback((projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  }, []);

  const renameProject = useCallback(
    (projectId: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      mutateProject(projectId, (p) => ({ ...p, name: trimmed }));
    },
    [mutateProject]
  );

  const loadSampleProjects = useCallback(() => {
    const samples = buildSampleProjects();
    setProjects((prev) => [...samples, ...prev]);
  }, []);

  const addReport = useCallback(
    (projectId: string, report: AgentReport) => {
      mutateProject(projectId, (p) => ({
        ...p,
        history: [report, ...p.history],
      }));
    },
    [mutateProject]
  );

  const incrementReportTaskCount = useCallback(
    (projectId: string, reportId: string, count: number) => {
      mutateProject(projectId, (p) => ({
        ...p,
        history: p.history.map((r) =>
          r.id === reportId ? { ...r, tasksGeneratedCount: r.tasksGeneratedCount + count } : r
        ),
      }));
    },
    [mutateProject]
  );

  const addStagedTasks = useCallback(
    (projectId: string, drafts: ProposedTaskDraft[], sourceReportId: string): TaskCard[] => {
      const now = new Date().toISOString();
      const created: TaskCard[] = drafts.map((draft) => ({
        id: crypto.randomUUID(),
        title: draft.title.trim(),
        description: draft.description.trim(),
        priority: draft.priority,
        status: 'to_confirm',
        sourceReportId,
        createdAt: now,
        updatedAt: now,
      }));
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: [...created, ...p.tasks],
      }));
      return created;
    },
    [mutateProject]
  );

  const confirmTask = useCallback(
    (projectId: string, taskId: string) => {
      const now = new Date().toISOString();
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId ? { ...t, status: 'backlog', updatedAt: now } : t
        ),
      }));
    },
    [mutateProject]
  );

  const confirmAllTasks = useCallback(
    (projectId: string) => {
      const now = new Date().toISOString();
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.status === 'to_confirm' ? { ...t, status: 'backlog', updatedAt: now } : t
        ),
      }));
    },
    [mutateProject]
  );

  const createManualTask = useCallback(
    (
      projectId: string,
      input: { title: string; description: string; priority: Priority; status: BoardStage }
    ): TaskCard => {
      const now = new Date().toISOString();
      const task: TaskCard = {
        id: crypto.randomUUID(),
        title: input.title.trim(),
        description: input.description.trim(),
        priority: input.priority,
        status: input.status,
        createdAt: now,
        updatedAt: now,
      };
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: [task, ...p.tasks],
      }));
      return task;
    },
    [mutateProject]
  );

  const updateTask = useCallback(
    (
      projectId: string,
      taskId: string,
      patch: Partial<Pick<TaskCard, 'title' | 'description' | 'priority' | 'status'>>
    ) => {
      const now = new Date().toISOString();
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, ...patch, updatedAt: now } : t)),
      }));
    },
    [mutateProject]
  );

  const moveTaskStage = useCallback(
    (projectId: string, taskId: string, targetStage: BoardStage) => {
      const now = new Date().toISOString();
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: p.tasks.map((t) =>
          t.id === taskId ? { ...t, status: targetStage, updatedAt: now } : t
        ),
      }));
    },
    [mutateProject]
  );

  const deleteTask = useCallback(
    (projectId: string, taskId: string) => {
      mutateProject(projectId, (p) => ({
        ...p,
        tasks: p.tasks.filter((t) => t.id !== taskId),
      }));
    },
    [mutateProject]
  );

  return (
    <ProjectContext.Provider
      value={{
        projects,
        createProject,
        importProject,
        deleteProject,
        renameProject,
        loadSampleProjects,
        addReport,
        incrementReportTaskCount,
        addStagedTasks,
        confirmTask,
        confirmAllTasks,
        createManualTask,
        updateTask,
        moveTaskStage,
        deleteTask,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}
