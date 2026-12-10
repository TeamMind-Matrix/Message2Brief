// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Navigate, Route, Routes } from 'react-router';
import { AgentPage } from './agent/AgentPage';
import { NotificationsPage } from './agent/NotificationsPage';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { DashboardPage } from './dashboard/DashboardPage';
import { HistoryPage } from './history/HistoryPage';
import { TrackingBoardPage } from './tracking-board/TrackingBoardPage';
import { WelcomePage } from './welcome/WelcomePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<WelcomePage />} />

      <Route path="/project/:projectId" element={<WorkspaceLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="agent" element={<AgentPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="board" element={<TrackingBoardPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}