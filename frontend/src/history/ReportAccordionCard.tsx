// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { ArrowUpRight, Check, ClipboardCopy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { PriorityBadge } from '../components/PriorityBadge';
import type { AgentReport } from '../datamodels/agent';

interface ReportAccordionCardProps {
  report: AgentReport;
  onInspectInAgent: (report: AgentReport) => void;
  onReExtract: (report: AgentReport) => Promise<void>;
  reExtracting: boolean;
}

export function ReportAccordionCard({
  report,
  onInspectInAgent,
  onReExtract,
  reExtracting,
}: ReportAccordionCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const totalBucketItems =
    report.buckets.critical.length +
    report.buckets.high.length +
    report.buckets.medium.length +
    report.buckets.low.length;

  const handleCopyQuestions = async () => {
    const text = report.clarifyingQuestions.map((q, i) => `${i + 1}. ${q}`).join('\n');
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <article className="card stack-md">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 12,
          cursor: 'pointer',
        }}
        onClick={() => setExpanded((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setExpanded((prev) => !prev);
          }
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
          <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {new Date(report.createdAt).toLocaleString()}
          </span>
          <p style={{ fontWeight: 600, fontSize: '0.94rem' }}>{report.executiveSummary}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <span className="badge badge-neutral">{totalBucketItems} items</span>
          <span className="badge badge-primary">{report.tasksGeneratedCount} tasks</span>
          <span className="mono" style={{ fontSize: '0.78rem' }}>
            {expanded ? '▲' : '▼'}
          </span>
        </div>
      </div>

      {expanded ? (
        <div
          className="stack-md"
          style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}
        >
          <div>
            <p className="eyebrow" style={{ marginBottom: 6 }}>
              RAW CLIENT MESSAGE
            </p>
            <pre
              className="mono"
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                padding: 12,
                fontSize: '0.8rem',
                whiteSpace: 'pre-wrap',
                maxHeight: 220,
                overflowY: 'auto',
                margin: 0,
              }}
            >
              {report.rawMessage}
            </pre>
          </div>

          <div className="grid-2">
            {(
              [
                ['CRITICAL', report.buckets.critical],
                ['HIGH', report.buckets.high],
                ['MEDIUM', report.buckets.medium],
                ['LOW', report.buckets.low],
              ] as const
            ).map(([label, items]) => (
              <div
                key={label}
                className="card"
                style={{ padding: 14, background: 'var(--bg-subtle)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <PriorityBadge priority={label} />
                  <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    ({items.length})
                  </span>
                </div>
                {items.length > 0 ? (
                  <ul
                    style={{
                      margin: '10px 0 0',
                      paddingLeft: 18,
                      fontSize: '0.84rem',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    {items.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="form-hint" style={{ marginTop: 8 }}>
                    None detected
                  </p>
                )}
              </div>
            ))}
          </div>

          {report.detectedRisks.length > 0 ? (
            <div className="alert-box warning" style={{ flexDirection: 'column', gap: 4 }}>
              <p className="eyebrow" style={{ color: 'var(--warning-fg)' }}>
                DETECTED RISKS
              </p>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.85rem' }}>
                {report.detectedRisks.map((risk, idx) => (
                  <li key={idx}>{risk}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {report.clarifyingQuestions.length > 0 ? (
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <span className="eyebrow">CLARIFYING QUESTIONS</span>
                <button type="button" className="btn btn-xs" onClick={handleCopyQuestions}>
                  {copied ? <Check size={12} /> : <ClipboardCopy size={12} />}
                  {copied ? 'Copied' : 'Copy Questions'}
                </button>
              </div>
              <ol style={{ margin: 0, paddingLeft: 20, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {report.clarifyingQuestions.map((q, idx) => (
                  <li key={idx} style={{ marginBottom: 4 }}>
                    {q}
                  </li>
                ))}
              </ol>
            </div>
          ) : null}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onInspectInAgent(report)}
            >
              <ArrowUpRight size={14} /> Open in Agent
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              disabled={reExtracting}
              onClick={() => onReExtract(report)}
            >
              <RefreshCw size={14} />
              {reExtracting ? 'Extracting tasks...' : 'Re-extract Tasks to Staging'}
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}
