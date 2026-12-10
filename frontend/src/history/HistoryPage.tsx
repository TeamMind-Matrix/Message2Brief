// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { Clock, Search } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { generateTasksFromReport } from '../agent/apiClient';
import { EmptyState } from '../components/ui/EmptyState';
import type { AgentReport } from '../datamodels/agent';
import { useProjects, useToast, useWorkspaceProject } from '../hooks/useAppContext';
import { ReportAccordionCard } from './ReportAccordionCard';

export function HistoryPage() {
  const project = useWorkspaceProject();
  const { addStagedTasks, incrementReportTaskCount } = useProjects();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const sortedHistory = [...project.history]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((report) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        report.executiveSummary.toLowerCase().includes(q) ||
        report.rawMessage.toLowerCase().includes(q)
      );
    });

  const handleInspectInAgent = (report: AgentReport) => {
    navigate(`/project/${project.id}/agent`, {
      state: { rawMessage: report.rawMessage, report },
    });
  };

  const handleReExtract = async (report: AgentReport) => {
    try {
      setError(null);
      setExtractingId(report.id);
      const drafts = await generateTasksFromReport(report.rawMessage, report);
      addStagedTasks(project.id, drafts, report.id);
      incrementReportTaskCount(project.id, report.id, drafts.length);
      pushToast({
        title: `${drafts.length} tasks re-extracted to Staging`,
        variant: 'success',
      });
      navigate(`/project/${project.id}/board`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to re-extract tasks.');
    } finally {
      setExtractingId(null);
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <p className="eyebrow">AUDIT HISTORY ({project.history.length} REPORTS)</p>
          <h1 className="page-title">Saved History</h1>
          <p className="page-subtitle">
            Archive of analyzed client messages, semantic bucket reports, and clarifying question sets.
          </p>
        </div>

        <div style={{ position: 'relative', minWidth: 260 }}>
          <Search
            size={15}
            style={{
              position: 'absolute',
              left: 11,
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
            }}
          />
          <input
            className="input"
            style={{ paddingLeft: 34 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter saved reports..."
            aria-label="Filter saved reports"
          />
        </div>
      </div>

      {error ? (
        <div className="alert-box danger" role="alert">
          <span>
            <strong>Extraction Error:</strong> {error}
          </span>
        </div>
      ) : null}

      {sortedHistory.length === 0 ? (
        <EmptyState
          icon={<Clock size={22} />}
          title={project.history.length === 0 ? 'No analysis history yet' : 'No matching saved reports'}
          description={
            project.history.length === 0
              ? 'Every Stage 1 message analysis is archived here with its raw input, semantic buckets, and clarifying questions.'
              : 'Clear your search filter to view all archived reports.'
          }
          action={
            project.history.length === 0 ? (
              <Link to={`/project/${project.id}/agent`} className="btn btn-primary btn-sm">
                Go to Message Analyzer →
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="stack-md">
          {sortedHistory.map((report) => (
            <ReportAccordionCard
              key={report.id}
              report={report}
              reExtracting={extractingId === report.id}
              onInspectInAgent={handleInspectInAgent}
              onReExtract={handleReExtract}
            />
          ))}
        </div>
      )}
    </div>
  );
}
