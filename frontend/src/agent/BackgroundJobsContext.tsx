// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import type { AgentReport } from '../datamodels/agent';
import { useProjects } from '../hooks/useAppContext';
import { analyzeClientMessage, generateTasksFromReport } from './apiClient';
import {
  BackgroundJobsContext,
  type AgentBackgroundJob,
  type AgentJobKind,
} from './backgroundJobsStore';

export function BackgroundJobsProvider({ children }: { children: ReactNode }) {
  const { addReport, incrementReportTaskCount, addStagedTasks } = useProjects();
  const [jobs, setJobs] = useState<AgentBackgroundJob[]>([]);
  const [, setTick] = useState(0);

  const hasRunningJobs = jobs.some((j) => j.status === 'running');

  useEffect(() => {
    if (!hasRunningJobs) return;
    const interval = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [hasRunningJobs]);

  const activeJobForProject = useCallback(
    (projectId: string, kind?: AgentJobKind) =>
      jobs.find(
        (j) => j.projectId === projectId && j.status === 'running' && (!kind || j.kind === kind)
      ),
    [jobs]
  );

  const unreadCountForProject = useCallback(
    (projectId: string) =>
      jobs.filter(
        (j) => j.projectId === projectId && j.status !== 'running' && j.unreadNotification
      ).length,
    [jobs]
  );

  // Hides only the toast card while keeping the background job running
  const hideToast = useCallback((jobId: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, toastDismissed: true } : j))
    );
  }, []);

  const markProjectNotificationsRead = useCallback((projectId: string) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.projectId === projectId && j.unreadNotification
          ? { ...j, unreadNotification: false }
          : j
      )
    );
  }, []);

  const clearCompletedJobsForProject = useCallback((projectId: string) => {
    setJobs((prev) => prev.filter((j) => !(j.projectId === projectId && j.status !== 'running')));
  }, []);

  const startStage1Job = useCallback(
    ({
      projectId,
      message,
      recentHistory,
      onReportCreated,
    }: {
      projectId: string;
      message: string;
      recentHistory: AgentReport[];
      onReportCreated?: (report: AgentReport) => void;
    }) => {
      const jobId = crypto.randomUUID();
      const startedAt = Date.now();

      setJobs((prev) => [
        {
          id: jobId,
          projectId,
          kind: 'stage1',
          status: 'running',
          startedAt,
          toastDismissed: false,
          unreadNotification: false,
        },
        ...prev,
      ]);

      void (async () => {
        try {
          const report = await analyzeClientMessage(message, recentHistory);
          addReport(projectId, report);
          onReportCreated?.(report);

          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: 'completed',
                    finishedAt: Date.now(),
                    reportId: report.id,
                    toastDismissed: false,
                    unreadNotification: true,
                  }
                : j
            )
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Failed to analyze client message.';
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: 'error',
                    finishedAt: Date.now(),
                    error: msg,
                    toastDismissed: false,
                    unreadNotification: true,
                  }
                : j
            )
          );
        }
      })();
    },
    [addReport]
  );

  const startStage2Job = useCallback(
    ({
      projectId,
      rawMessage,
      report,
      onTasksStaged,
    }: {
      projectId: string;
      rawMessage: string;
      report: AgentReport;
      onTasksStaged?: (count: number) => void;
    }) => {
      const jobId = crypto.randomUUID();
      const startedAt = Date.now();

      setJobs((prev) => [
        {
          id: jobId,
          projectId,
          kind: 'stage2',
          status: 'running',
          startedAt,
          toastDismissed: false,
          unreadNotification: false,
        },
        ...prev,
      ]);

      void (async () => {
        try {
          const drafts = await generateTasksFromReport(rawMessage, report);
          addStagedTasks(projectId, drafts, report.id);
          incrementReportTaskCount(projectId, report.id, drafts.length);
          onTasksStaged?.(drafts.length);

          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: 'completed',
                    finishedAt: Date.now(),
                    stagedCount: drafts.length,
                    toastDismissed: false,
                    unreadNotification: true,
                  }
                : j
            )
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Failed to extract tasks.';
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobId
                ? {
                    ...j,
                    status: 'error',
                    finishedAt: Date.now(),
                    error: msg,
                    toastDismissed: false,
                    unreadNotification: true,
                  }
                : j
            )
          );
        }
      })();
    },
    [addStagedTasks, incrementReportTaskCount]
  );

  return (
    <BackgroundJobsContext.Provider
      value={{
        jobs,
        activeJobForProject,
        unreadCountForProject,
        startStage1Job,
        startStage2Job,
        hideToast,
        markProjectNotificationsRead,
        clearCompletedJobsForProject,
      }}
    >
      {children}
    </BackgroundJobsContext.Provider>
  );
}