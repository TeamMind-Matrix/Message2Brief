// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Brain, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import type { AgentReport } from '../datamodels/agent';
import { useDemoTour } from '../demomode/demoContextStore';
import { TOUR_SAMPLE_MESSAGE } from '../demomode/tourData';
import { useProjects, useToast, useWorkspaceProject } from '../hooks/useAppContext';
import { DEFAULT_SAMPLE_CLIENT_MESSAGE } from './apiClient';
import { getReasoningPhaseLabel, useBackgroundJobs } from './backgroundJobsStore';
import { MessageInputPanel } from './MessageInputPanel';
import { ReportPreviewPanel } from './ReportPreviewPanel';
import { StagingTray } from './StagingTray';

interface AgentLocationState {
  rawMessage?: string;
  report?: AgentReport;
}

export function AgentPage() {
  const project = useWorkspaceProject();
  const location = useLocation();
  const { pushToast } = useToast();
  const { isTourActive, currentStep, nextStep } = useDemoTour();
  const {
    updateTask,
    confirmTask,
    confirmAllTasks,
    deleteTask,
  } = useProjects();
  const { activeJobForProject, startStage1Job, startStage2Job } = useBackgroundJobs();

  const navState = (location.state as AgentLocationState | null) ?? null;

  const [rawMessage, setRawMessage] = useState<string>(
    navState?.rawMessage ?? project.history[0]?.rawMessage ?? ''
  );
  const [activeReport, setActiveReport] = useState<AgentReport | null>(
    navState?.report ?? project.history[0] ?? null
  );
  const [stagedBannerCount, setStagedBannerCount] = useState<number | null>(null);
  const [, setNowTick] = useState(0);

  // Sync activeReport if a background Stage 1 job finishes while user is on/returns to AgentPage
  useEffect(() => {
    if (!activeReport && project.history[0]) {
      setActiveReport(project.history[0]);
    }
  }, [activeReport, project.history]);

  const stage1Job = activeJobForProject(project.id, 'stage1');
  const stage2Job = activeJobForProject(project.id, 'stage2');
  const runningJob = stage1Job ?? stage2Job;

  useEffect(() => {
    if (!runningJob) return;
    const id = window.setInterval(() => setNowTick((t) => t + 1), 1000);
    return () => window.clearInterval(id);
  }, [runningJob]);

  const stagedTasks = project.tasks.filter((t) => t.status === 'to_confirm');

  const handleAnalyze = (messageOverride?: string) => {
    const text = (messageOverride ?? rawMessage).trim();
    if (!text || stage1Job) return;
    setStagedBannerCount(null);
    startStage1Job({
      projectId: project.id,
      message: text,
      recentHistory: project.history,
      onReportCreated: (report) => {
        setActiveReport(report);
      },
    });
  };

  const handleLoadSample = () => {
    if (isTourActive) {
      setRawMessage(TOUR_SAMPLE_MESSAGE);
      if (currentStep?.id === 'load-sample') {
        nextStep();
      }
      return;
    }
    setRawMessage(DEFAULT_SAMPLE_CLIENT_MESSAGE);
    handleAnalyze(DEFAULT_SAMPLE_CLIENT_MESSAGE);
  };

  const handleExtractTasks = () => {
    if (!activeReport || stage2Job) return;
    startStage2Job({
      projectId: project.id,
      rawMessage: activeReport.rawMessage,
      report: activeReport,
      onTasksStaged: (count) => {
        setStagedBannerCount(count);
      },
    });
  };

  const elapsedSec = runningJob
    ? Math.max(1, Math.floor((Date.now() - runningJob.startedAt) / 1000))
    : 0;

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <p className="eyebrow">2-STAGE SEMANTIC PIPELINE</p>
          <h1 className="page-title">Agent &mdash; Client Message Intake &amp; Extraction</h1>
          <p className="page-subtitle">
            Stage 1 filters raw client messages into semantic priority buckets, an executive summary, and clarifying questions. Stage 2 extracts tasks into &ldquo;To Confirm&rdquo;.
          </p>
        </div>
      </div>

      {runningJob ? (
        <div
          className="alert-box primary"
          role="status"
          aria-live="polite"
          style={{ alignItems: 'center', justifyContent: 'space-between', gap: 12 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Brain size={18} style={{ flexShrink: 0 }} />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong>
                  {runningJob.kind === 'stage1'
                    ? 'Stage 1 Reasoning Model Running'
                    : 'Stage 2 Reasoning Model Running'}
                </strong>
                <span className="badge badge-primary mono">{elapsedSec}s</span>
              </div>
              <p style={{ fontSize: '0.84rem', marginTop: 2 }}>
                {getReasoningPhaseLabel(runningJob.kind, elapsedSec)} You can switch to Dashboard,
                History, or Tracking Boards—this job keeps running in the background.
              </p>
            </div>
          </div>
          <Loader2 size={18} style={{ flexShrink: 0, animation: 'spin 1s linear infinite' }} />
        </div>
      ) : null}

      <MessageInputPanel
        value={rawMessage}
        onChange={setRawMessage}
        onLoadSample={handleLoadSample}
        onAnalyze={() => handleAnalyze()}
        loading={Boolean(stage1Job)}
        error={stage1Job?.error ?? null}
      />

      {activeReport ? (
        <ReportPreviewPanel
          projectId={project.id}
          report={activeReport}
          onExtractTasks={handleExtractTasks}
          extracting={Boolean(stage2Job)}
          extractError={stage2Job?.error ?? null}
          stagedConfirmationCount={stagedBannerCount}
        />
      ) : null}

      <StagingTray
        tasks={stagedTasks}
        onUpdateTask={(taskId, patch) => updateTask(project.id, taskId, patch)}
        onConfirmTask={(taskId) => {
          confirmTask(project.id, taskId);
          pushToast({ title: 'Task confirmed into Backlog', variant: 'success' });
        }}
        onConfirmAll={() => {
          confirmAllTasks(project.id);
          pushToast({ title: 'All staged tasks confirmed to Backlog', variant: 'success' });
        }}
        onDiscardTask={(taskId) => {
          deleteTask(project.id, taskId);
          pushToast({ title: 'Staged task discarded', variant: 'info' });
        }}
      />

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}