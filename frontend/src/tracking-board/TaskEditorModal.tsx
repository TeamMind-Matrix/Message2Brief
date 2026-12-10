// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Modal } from '../components/ui/Modal';
import {
  BOARD_STAGES,
  PRIORITIES,
  type BoardStage,
  type Priority,
  type TaskCard,
} from '../datamodels/task';

const taskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required.'),
  description: z.string().trim(),
  priority: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  status: z.enum(['backlog', 'in_progress', 'client_review', 'done']),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskEditorModalProps {
  open: boolean;
  task?: TaskCard | null;
  defaultStage?: BoardStage;
  onClose: () => void;
  onSave: (data: {
    title: string;
    description: string;
    priority: Priority;
    status: BoardStage;
  }) => void;
  onDelete?: () => void;
}

function TaskEditorFormBody({
  task,
  defaultStage = 'backlog',
  onClose,
  onSave,
  onDelete,
}: Omit<TaskEditorModalProps, 'open'>) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status === 'to_confirm' ? 'backlog' : task.status,
        }
      : {
          title: '',
          description: '',
          priority: 'MEDIUM',
          status: defaultStage,
        },
  });

  const onSubmit = (values: TaskFormValues) => {
    onSave(values);
    onClose();
  };

  return (
    <form className="stack-md" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-field">
        <label className="form-label" htmlFor="task-title-input">
          Title *
        </label>
        <input
          id="task-title-input"
          className="input"
          placeholder="e.g., Implement OAuth callback validation"
          aria-invalid={Boolean(errors.title)}
          autoFocus
          {...register('title')}
        />
        {errors.title ? <span className="form-error">{errors.title.message}</span> : null}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="task-desc-input">
          Description
        </label>
        <textarea
          id="task-desc-input"
          className="textarea"
          placeholder="Acceptance criteria, edge cases, or client notes..."
          {...register('description')}
        />
      </div>

      <div className="grid-2">
        <div className="form-field">
          <label className="form-label" htmlFor="task-priority-select">
            Priority
          </label>
          <select id="task-priority-select" className="select" {...register('priority')}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="task-stage-select">
            Board Stage
          </label>
          <select id="task-stage-select" className="select" {...register('status')}>
            {BOARD_STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
        {task && onDelete ? (
          <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}>
            Delete Task
          </button>
        ) : (
          <span />
        )}

        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {task ? 'Save Changes' : 'Create Task'}
          </button>
        </div>
      </div>
    </form>
  );
}

export function TaskEditorModal({
  open,
  task,
  defaultStage = 'backlog',
  onClose,
  onSave,
  onDelete,
}: TaskEditorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow={task ? 'EDIT TASK' : 'NEW MANUAL TASK'}
      title={task ? 'Update Task Card' : 'Create Task Card'}
    >
      {open ? (
        <TaskEditorFormBody
          key={task?.id ?? `new-${defaultStage}`}
          task={task}
          defaultStage={defaultStage}
          onClose={onClose}
          onSave={onSave}
          onDelete={onDelete}
        />
      ) : null}
    </Modal>
  );
}
