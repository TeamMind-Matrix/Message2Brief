// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useProjects, useToast } from '../hooks/useAppContext';
import { DemoTourContext } from './demoContextStore';
import {
  TOUR_CLIENT_LABEL,
  TOUR_PROJECT_NAME,
  TOUR_SAMPLE_MESSAGE,
  TOUR_STAGE1_DATA,
  TOUR_STAGE2_TASKS,
} from './tourData';
import { TOUR_STEPS } from './tourSteps';

export function DemoTourProvider({ children }: { children: ReactNode }) {
  const {
    projects,
    createProject,
    deleteProject,
    addReport,
    incrementReportTaskCount,
    addStagedTasks,
    confirmAllTasks,
    moveTaskStage,
  } = useProjects();
  const { pushToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [tourProjectId, setTourProjectId] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState<number>(0);

  const isTourActive = tourProjectId !== null;
  const currentStep = isTourActive ? TOUR_STEPS[stepIndex] ?? null : null;
  const tourProject = projects.find((p) => p.id === tourProjectId) ?? null;

  useEffect(() => {
    if (tourProjectId && !tourProject) {
      setTourProjectId(null);
      setStepIndex(0);
    }
  }, [tourProjectId, tourProject]);

  useEffect(() => {
    if (!isTourActive || !tourProjectId || !currentStep) return;
    const expectedPath = `/project/${tourProjectId}/${currentStep.routeSegment}`;
    if (location.pathname !== expectedPath) {
      navigate(expectedPath);
    }
  }, [isTourActive, tourProjectId, currentStep, location.pathname, navigate]);

  useEffect(() => {
    if (!isTourActive || !tourProject || !currentStep) return;

    if (currentStep.id === 'run-stage1' && tourProject.history.length > 0) {
      setStepIndex(3);
    } else if (
      currentStep.id === 'run-stage2' &&
      tourProject.tasks.some((t) => t.status === 'to_confirm')
    ) {
      setStepIndex(5);
    } else if (
      currentStep.id === 'confirm-staging' &&
      tourProject.tasks.length > 0 &&
      tourProject.tasks.every((t) => t.status !== 'to_confirm')
    ) {
      setStepIndex(6);
    } else if (
      currentStep.id === 'move-kanban' &&
      tourProject.tasks.some((t) => t.status !== 'to_confirm' && t.status !== 'backlog')
    ) {
      setStepIndex(7);
    }
  }, [isTourActive, tourProject, currentStep]);

  const startTour = useCallback(() => {
    for (const existing of projects) {
      if (existing.name === TOUR_PROJECT_NAME) {
        deleteProject(existing.id);
      }
    }

    const sandbox = createProject(TOUR_PROJECT_NAME, TOUR_CLIENT_LABEL);
    setTourProjectId(sandbox.id);
    setStepIndex(0);
    navigate(`/project/${sandbox.id}/agent`);
    pushToast({
      title: 'Interactive Guided Tour started',
      description: 'Follow the highlighted spotlight steps to test the full workflow.',
      variant: 'info',
    });
  }, [projects, deleteProject, createProject, navigate, pushToast]);

  const exitTour = useCallback(
    (cleanupSandbox = true) => {
      const idToRemove = tourProjectId;
      setTourProjectId(null);
      setStepIndex(0);
      if (cleanupSandbox && idToRemove) {
        deleteProject(idToRemove);
      }
      navigate('/');
      pushToast({
        title: 'Guided Tour closed',
        description: 'Sandbox workspace cleaned up.',
        variant: 'info',
      });
    },
    [tourProjectId, deleteProject, navigate, pushToast]
  );

  const nextStep = useCallback(() => {
    if (stepIndex >= TOUR_STEPS.length - 1) {
      exitTour(true);
      return;
    }
    setStepIndex((prev) => Math.min(prev + 1, TOUR_STEPS.length - 1));
  }, [stepIndex, exitTour]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const performCurrentStepAction = useCallback(() => {
    if (!currentStep || !tourProjectId || !tourProject) return;

    switch (currentStep.id) {
      case 'welcome-intake':
        setStepIndex(1);
        break;

      case 'load-sample': {
        const btn = document.querySelector<HTMLButtonElement>('[data-tour="load-sample-btn"]');
        if (btn) {
          btn.click();
        } else {
          setStepIndex(2);
        }
        break;
      }

      case 'run-stage1': {
        if (tourProject.history.length === 0) {
          const report = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            ...TOUR_STAGE1_DATA,
            rawMessage: TOUR_SAMPLE_MESSAGE,
            tasksGeneratedCount: 0,
          };
          addReport(tourProjectId, report);
        }
        setStepIndex(3);
        break;
      }

      case 'inspect-report':
        setStepIndex(4);
        break;

      case 'run-stage2': {
        const latestReport = tourProject.history[0];
        if (latestReport && !tourProject.tasks.some((t) => t.status === 'to_confirm')) {
          addStagedTasks(tourProjectId, TOUR_STAGE2_TASKS, latestReport.id);
          incrementReportTaskCount(tourProjectId, latestReport.id, TOUR_STAGE2_TASKS.length);
        }
        setStepIndex(5);
        break;
      }

      case 'confirm-staging':
        confirmAllTasks(tourProjectId);
        setStepIndex(6);
        break;

      case 'move-kanban': {
        const firstTask = tourProject.tasks.find((t) => t.status === 'backlog');
        if (firstTask) {
          moveTaskStage(tourProjectId, firstTask.id, 'in_progress');
        }
        setStepIndex(7);
        break;
      }

      case 'inspect-dashboard':
        exitTour(true);
        break;
    }
  }, [
    currentStep,
    tourProjectId,
    tourProject,
    addReport,
    addStagedTasks,
    incrementReportTaskCount,
    confirmAllTasks,
    moveTaskStage,
    exitTour,
  ]);

  return (
    <DemoTourContext.Provider
      value={{
        isTourActive,
        tourProjectId,
        currentStepIndex: stepIndex,
        currentStep,
        startTour,
        exitTour,
        nextStep,
        prevStep,
        performCurrentStepAction,
      }}
    >
      {children}
    </DemoTourContext.Provider>
  );
}