// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { Plus, Search, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { StagingTray } from '../agent/StagingTray';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  BOARD_STAGES,
  PRIORITIES,
  type BoardStage,
  type Priority,
  type TaskCard,
} from '../datamodels/task';
import { useProjects, useToast, useWorkspaceProject } from '../hooks/useAppContext';
import { KanbanColumn } from './KanbanColumn';
import { TaskEditorModal } from './TaskEditorModal';

export function TrackingBoardPage() {
  const project = useWorkspaceProject();
  const {
    createManualTask,
    updateTask,
    moveTaskStage,
    confirmTask,
    confirmAllTasks,
    deleteTask,
  } = useProjects();
  const { pushToast } = useToast();

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | Priority>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [defaultStage, setDefaultStage] = useState<BoardStage>('backlog');
  const [editingTask, setEditingTask] = useState<TaskCard | null>(null);
  const [activeDragTask, setActiveDragTask] = useState<TaskCard | null>(null);

  const stagedTasks = project.tasks.filter((t) => t.status === 'to_confirm');
  const boardTasks = project.tasks.filter((t) => {
    if (t.status === 'to_confirm') return false;
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    }
    return true;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor)
  );

  const openCreateModal = (stage: BoardStage = 'backlog') => {
    setEditingTask(null);
    setDefaultStage(stage);
    setModalOpen(true);
  };

  const openEditModal = (task: TaskCard) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const task = event.active.data.current?.task as TaskCard | undefined;
    setActiveDragTask(task ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragTask(null);
    const { active, over } = event;
    if (!over) return;
    const task = active.data.current?.task as TaskCard | undefined;
    const targetStage = over.id as BoardStage;
    if (task && BOARD_STAGES.some((s) => s.id === targetStage) && task.status !== targetStage) {
      moveTaskStage(project.id, task.id, targetStage);
      pushToast({
        title: `Moved to ${targetStage.replace('_', ' ').toUpperCase()}`,
        description: task.title,
        variant: 'info',
      });
    }
  };

  return (
    <div className="stack-lg">
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <p className="eyebrow">EXECUTION PIPELINE</p>
          <h1 className="page-title">Tracking Boards</h1>
          <p className="page-subtitle">
            Review incoming agent-generated drafts in <strong>To Confirm</strong> before promoting them into your 4-stage execution board.
          </p>
        </div>

        <Link to={`/project/${project.id}/agent`} className="btn btn-sm">
          <Sparkles size={14} /> + Extract Tasks from Message
        </Link>
      </div>

      {/* Isolated "To Confirm" Staging Section */}
      <StagingTray
        tasks={stagedTasks}
        onUpdateTask={(taskId, patch) => updateTask(project.id, taskId, patch)}
        onConfirmTask={(taskId) => {
          confirmTask(project.id, taskId);
          pushToast({ title: 'Promoted to Stage 01 (BACKLOG)', variant: 'success' });
        }}
        onConfirmAll={() => {
          confirmAllTasks(project.id);
          pushToast({ title: 'All staged tasks promoted to BACKLOG', variant: 'success' });
        }}
        onDiscardTask={(taskId) => {
          deleteTask(project.id, taskId);
          pushToast({ title: 'Staged task discarded', variant: 'info' });
        }}
      />

      {/* Explicit Divider between Staging and Strictly 4-Stage Board */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border-strong)' }} />
        <span className="eyebrow">MAIN WORKFLOW BOARD — STRICTLY 4 STAGES</span>
        <div style={{ flex: 1, height: 1, background: 'var(--border-strong)' }} />
      </div>

      {/* Toolbar */}
      <div className="card" style={{ padding: '12px 16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 320 }}>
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
                placeholder="Filter tasks by title or description..."
                aria-label="Filter tasks"
              />
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Filter by priority">
              {(['ALL', ...PRIORITIES] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`btn btn-xs ${priorityFilter === p ? 'btn-primary' : ''}`}
                  onClick={() => setPriorityFilter(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => openCreateModal('backlog')}
          >
            <Plus size={14} /> + Add Task
          </button>
        </div>
      </div>

      {/* Strictly 4-Stage Kanban Grid */}
      <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="kanban-grid" data-tour="kanban-board-grid">
          {BOARD_STAGES.map((stage) => (
            <KanbanColumn
              key={stage.id}
              stageId={stage.id}
              label={stage.label}
              step={stage.step}
              tasks={boardTasks.filter((t) => t.status === stage.id)}
              onEditTask={openEditModal}
              onMoveStage={(taskId, targetStage) => moveTaskStage(project.id, taskId, targetStage)}
              onAddInStage={openCreateModal}
            />
          ))}
        </div>

        <DragOverlay>
          {activeDragTask ? (
            <div className="kanban-card dragging" style={{ width: 265 }}>
              <PriorityBadge priority={activeDragTask.priority} />
              <h4 style={{ fontSize: '0.92rem', fontWeight: 600 }}>{activeDragTask.title}</h4>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskEditorModal
        open={modalOpen}
        task={editingTask}
        defaultStage={defaultStage}
        onClose={() => setModalOpen(false)}
        onSave={(data) => {
          if (editingTask) {
            updateTask(project.id, editingTask.id, data);
            pushToast({ title: 'Task updated', variant: 'success' });
          } else {
            createManualTask(project.id, data);
            pushToast({ title: 'Task created', variant: 'success' });
          }
        }}
        onDelete={
          editingTask
            ? () => {
                deleteTask(project.id, editingTask.id);
                setModalOpen(false);
                pushToast({ title: 'Task deleted', variant: 'warning' });
              }
            : undefined
        }
      />
    </div>
  );
}
