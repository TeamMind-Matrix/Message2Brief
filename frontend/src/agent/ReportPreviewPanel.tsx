// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { ArrowRight, Check, ClipboardCopy, Layers } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { PriorityBadge } from '../components/PriorityBadge';
import type { AgentReport } from '../datamodels/agent';

interface ReportPreviewPanelProps {
  projectId: string;
  report: AgentReport;
  onExtractTasks: () => void;
  extracting: boolean;
  extractError: string | null;
  stagedConfirmationCount: number | null;
}

export function ReportPreviewPanel({
  projectId,
  report,
  onExtractTasks,
  extracting,
  extractError,
  stagedConfirmationCount,
}: ReportPreviewPanelProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = report.clarifyingQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const totalBucketItems =
    report.buckets.critical.length +
    report.buckets.high.length +
    report.buckets.medium.length +
    report.buckets.low.length;

  const bucketDefs = [
    ['CRITICAL', 'CORE SCOPE', report.buckets.critical, 'var(--critical-border)'],
    ['HIGH', 'CONSTRAINTS & TIMELINE', report.buckets.high, 'var(--high-border)'],
    ['MEDIUM', 'PREFERENCES & ENHANCEMENTS', report.buckets.medium, 'var(--medium-border)'],
    ['LOW', 'NOISE & NICE-TO-HAVES', report.buckets.low, 'var(--low-border)'],
  ] as const;

  return (
    <section className="card stack-lg" data-tour="stage1-report-panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
          paddingBottom: 12,
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="badge badge-primary">STAGE 01 OUTPUT</span>
          <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
            Semantic Breakdown, Executive Report &amp; Clarifying Questions
          </span>
        </div>
        <span className="badge badge-neutral">{totalBucketItems} Bucket Items Extracted</span>
      </div>

      <div
        style={{
          padding: 16,
          background: 'var(--primary-soft)',
          border: '1px solid var(--primary-soft-border)',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        <p className="eyebrow" style={{ color: 'var(--primary)', marginBottom: 4 }}>
          EXECUTIVE SUMMARY
        </p>
        <p style={{ fontSize: '0.94rem', fontWeight: 500 }}>{report.executiveSummary}</p>
      </div>

      <div className="grid-2">
        {bucketDefs.map(([priority, subtitle, items, borderColor]) => (
          <div
            key={priority}
            className="card"
            style={{
              padding: 16,
              background: 'var(--bg-subtle)',
              borderTop: `3px solid ${borderColor}`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <PriorityBadge priority={priority} />
                <span className="eyebrow">{subtitle}</span>
              </div>
              <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                {items.length} item{items.length === 1 ? '' : 's'}
              </span>
            </div>

            {items.length > 0 ? (
              <ul
                style={{
                  margin: '10px 0 0',
                  paddingLeft: 18,
                  fontSize: '0.86rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                {items.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="form-hint" style={{ marginTop: 10 }}>
                None detected
              </p>
            )}
          </div>
        ))}
      </div>

      {report.detectedRisks.length > 0 ? (
        <div className="alert-box warning" style={{ flexDirection: 'column', gap: 6 }}>
          <p className="eyebrow" style={{ color: 'var(--warning-fg)' }}>
            DETECTED RISKS &amp; AMBIGUITIES ({report.detectedRisks.length})
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.87rem' }}>
            {report.detectedRisks.map((risk, idx) => (
              <li key={idx}>{risk}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {report.clarifyingQuestions.length > 0 ? (
        <div className="stack-sm">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <span className="eyebrow">QUESTIONS TO ASK THE CLIENT</span>
            <button type="button" className="btn btn-xs" onClick={handleCopy}>
              {copied ? <Check size={12} /> : <ClipboardCopy size={12} />}
              {copied ? 'Copied' : 'Copy Questions'}
            </button>
          </div>
          <ol
            style={{
              margin: 0,
              paddingLeft: 20,
              fontSize: '0.88rem',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              color: 'var(--text-secondary)',
            }}
          >
            {report.clarifyingQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ol>
        </div>
      ) : null}

      {extractError ? (
        <div className="alert-box danger" role="alert">
          <span>
            <strong>Extraction Error:</strong> {extractError}
          </span>
        </div>
      ) : null}

      <div
        className="card"
        style={{
          borderColor: 'var(--primary-soft-border)',
          background: 'var(--bg-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-primary">STAGE 02 ACTION</span>
            <span style={{ fontWeight: 600 }}>Generate Draft Tasks into Staging</span>
          </div>
          <p className="form-hint" style={{ marginTop: 4 }}>
            Converts semantic buckets into editable &ldquo;To Confirm&rdquo; drafts without polluting your 4-stage Kanban board.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          data-tour="run-stage2-btn"
          onClick={onExtractTasks}
          disabled={extracting}
        >
          <Layers size={15} />
          {extracting ? 'Extracting tasks...' : 'Run Stage 2: Extract Tasks to Staging'}
        </button>
      </div>

      {stagedConfirmationCount !== null ? (
        <div className="alert-box primary" role="status">
          <span>
            <strong>SAVED &amp; STAGED:</strong> Added {stagedConfirmationCount} draft task(s) to the{' '}
            <strong>To Confirm</strong> staging tray.
          </span>
          <Link to={`/project/${projectId}/board`} className="btn btn-primary btn-xs">
            View in Tracking Boards <ArrowRight size={13} />
          </Link>
        </div>
      ) : null}
    </section>
  );
}