// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useDraggable } from '@dnd-kit/core';
import { ArrowLeft, ArrowRight, Edit3 } from 'lucide-react';
import { PriorityBadge } from '../components/PriorityBadge';
import { BOARD_STAGES, type BoardStage, type TaskCard } from '../datamodels/task';

interface TaskCardItemProps {
  task: TaskCard;
  onEdit: (task: TaskCard) => void;
  onMoveStage: (taskId: string, targetStage: BoardStage) => void;
}

export function TaskCardItem({ task, onEdit, onMoveStage }: TaskCardItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const stageIndex = BOARD_STAGES.findIndex((s) => s.id === task.status);
  const prevStage = stageIndex > 0 ? BOARD_STAGES[stageIndex - 1].id : null;
  const nextStage =
    stageIndex >= 0 && stageIndex < BOARD_STAGES.length - 1
      ? BOARD_STAGES[stageIndex + 1].id
      : null;

  const style: React.CSSProperties = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : {};

  return (
    <article
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`kanban-card ${isDragging ? 'dragging' : ''}`}
      onClick={() => onEdit(task)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
        <PriorityBadge priority={task.priority} />
        <button
          type="button"
          className="btn btn-xs"
          onClick={(e) => {
            e.stopPropagation();
            onEdit(task);
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <Edit3 size={12} /> Edit
        </button>
      </div>

      <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>{task.title}</h4>

      {task.description ? (
        <p className="line-clamp-2" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {task.description}
        </p>
      ) : null}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: 8,
          borderTop: '1px solid var(--border-subtle)',
          gap: 6,
        }}
      >
        <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-faint)' }}>
          {task.sourceReportId ? 'AI STAGED' : 'MANUAL'}
        </span>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            type="button"
            className="btn btn-xs btn-icon"
            disabled={!prevStage}
            onClick={(e) => {
              e.stopPropagation();
              if (prevStage) onMoveStage(task.id, prevStage);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            title="Move to previous stage"
            aria-label="Move to previous stage"
          >
            <ArrowLeft size={12} />
          </button>
          <button
            type="button"
            className="btn btn-xs btn-icon"
            disabled={!nextStage}
            onClick={(e) => {
              e.stopPropagation();
              if (nextStage) onMoveStage(task.id, nextStage);
            }}
            onPointerDown={(e) => e.stopPropagation()}
            title="Move to next stage"
            aria-label="Move to next stage"
          >
            <ArrowRight size={12} />
          </button>
        </div>
      </div>
    </article>
  );
}
