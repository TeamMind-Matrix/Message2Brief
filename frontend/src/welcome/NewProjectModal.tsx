// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useEffect, useRef, useState } from 'react';
import { Modal } from '../components/ui/Modal';

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, clientLabel: string) => void;
}

function NewProjectForm({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (name: string, clientLabel: string) => void;
}) {
  const [name, setName] = useState('');
  const [clientLabel, setClientLabel] = useState('');
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => nameRef.current?.focus(), 30);
    return () => window.clearTimeout(t);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim(), clientLabel.trim() || 'General Client');
  };

  return (
    <form className="stack-md" onSubmit={handleSubmit}>
      <div className="form-field">
        <label className="form-label" htmlFor="project-name-input">
          Project Name *
        </label>
        <input
          ref={nameRef}
          id="project-name-input"
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Q4 Billing Portal Redesign"
          required
        />
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="client-label-input">
          Client / Context Label (Optional)
        </label>
        <input
          id="client-label-input"
          className="input"
          value={clientLabel}
          onChange={(e) => setClientLabel(e.target.value)}
          placeholder="General Client"
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
          Create &amp; Open Workspace →
        </button>
      </div>
    </form>
  );
}

export function NewProjectModal({ open, onClose, onCreate }: NewProjectModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="NEW WORKSPACE"
      title="Create Client Scope Project"
    >
      {open ? <NewProjectForm onClose={onClose} onCreate={onCreate} /> : null}
    </Modal>
  );
}
