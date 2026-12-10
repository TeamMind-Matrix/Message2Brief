// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { FileText, Play } from 'lucide-react';

interface MessageInputPanelProps {
  value: string;
  onChange: (value: string) => void;
  onLoadSample: () => void;
  onAnalyze: () => void;
  loading: boolean;
  error: string | null;
}

export function MessageInputPanel({
  value,
  onChange,
  onLoadSample,
  onAnalyze,
  loading,
  error,
}: MessageInputPanelProps) {
  return (
    <section className="card stack-md" data-tour="message-input-panel">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <span className="eyebrow">STAGE 1 // RAW CLIENT MESSAGE INTAKE</span>
          <p className="form-hint" style={{ marginTop: 2 }}>
            Paste a client email, Slack/WhatsApp thread, or meeting transcript.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            data-tour="load-sample-btn"
            onClick={onLoadSample}
            disabled={loading}
          >
            <FileText size={14} /> Load Sample Client Message
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onChange('')}
            disabled={loading || value.length === 0}
          >
            Clear
          </button>
        </div>
      </div>

      <textarea
        className="textarea mono"
        style={{ minHeight: 165, fontSize: '0.87rem', lineHeight: 1.6 }}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste raw client emails, Slack threads, or voice-note transcripts here..."
        disabled={loading}
        aria-label="Raw client message input"
      />

      {error ? (
        <div className="alert-box danger" role="alert">
          <span>
            <strong>Analysis Error:</strong> {error}
          </span>
        </div>
      ) : null}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {value.length} characters
        </span>

        <button
          type="button"
          className="btn btn-primary"
          data-tour="run-stage1-btn"
          onClick={onAnalyze}
          disabled={loading || !value.trim()}
        >
          <Play size={15} />
          {loading ? 'Analyzing scope...' : 'Run Stage 1: Analyze Message'}
        </button>
      </div>
    </section>
  );
}