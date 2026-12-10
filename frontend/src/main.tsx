// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { BackgroundJobsProvider } from './agent/BackgroundJobsContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { ProjectProvider } from './datamodels/ProjectContext';
import { DemoTourProvider } from './demomode/demoTourContext';
import { TourOverlay } from './demomode/TourOverlay';
import './index.css';
import { AppRoutes } from './routes';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <ProjectProvider>
          <BackgroundJobsProvider>
            <BrowserRouter>
              <DemoTourProvider>
                <AppRoutes />
                <TourOverlay />
              </DemoTourProvider>
            </BrowserRouter>
          </BackgroundJobsProvider>
        </ProjectProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>
);