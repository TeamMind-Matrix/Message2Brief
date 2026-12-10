// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';
import type { BoardStage, TaskCard } from '../datamodels/task';
import { TaskCardItem } from './TaskCardItem';

interface KanbanColumnProps {
  stageId: BoardStage;
  label: string;
  step: string;
  tasks: TaskCard[];
  onEditTask: (task: TaskCard) => void;
  onMoveStage: (taskId: string, targetStage: BoardStage) => void;
  onAddInStage: (stageId: BoardStage) => void;
}

export function KanbanColumn({
  stageId,
  label,
  step,
  tasks,
  onEditTask,
  onMoveStage,
  onAddInStage,
}: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: stageId });

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column ${isOver ? 'drag-over' : ''}`}
      aria-label={`${label} column`}
    >
      <div className="kanban-column-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="eyebrow">{label}</span>
          <span className="badge badge-neutral">{tasks.length}</span>
        </div>
        <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-faint)' }}>
          {step}
        </span>
      </div>

      {tasks.map((task) => (
        <TaskCardItem
          key={task.id}
          task={task}
          onEdit={onEditTask}
          onMoveStage={onMoveStage}
        />
      ))}

      <button
        type="button"
        className="btn btn-sm btn-dashed"
        style={{ width: '100%', marginTop: 'auto' }}
        onClick={() => onAddInStage(stageId)}
      >
        <Plus size={14} /> Add Card
      </button>
    </section>
  );
}
