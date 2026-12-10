// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { createContext, useContext } from 'react';
import type { TourStep } from './tourSteps';

export interface DemoTourContextValue {
  isTourActive: boolean;
  tourProjectId: string | null;
  currentStepIndex: number;
  currentStep: TourStep | null;
  startTour: () => void;
  exitTour: (cleanupSandbox?: boolean) => void;
  nextStep: () => void;
  prevStep: () => void;
  performCurrentStepAction: () => void;
}

export const DemoTourContext = createContext<DemoTourContextValue | null>(null);

export function useDemoTour(): DemoTourContextValue {
  const ctx = useContext(DemoTourContext);
  if (!ctx) {
    throw new Error('useDemoTour must be used inside <DemoTourProvider>.');
  }
  return ctx;
}