"use client";

import { useEffect, useMemo, useState } from 'react';

import type { KanbanBoard, KanbanColumn, KanbanTask } from '@/lib/kanban-types';
import type { TaskInput } from '@/lib/kanban-store';

const TAB_LABELS: Record<KanbanBoard['tabs'][number], string> = {
  status: 'By Status',
  tasks: 'By Total Tasks',
  due: 'Tasks Due',
  extra: 'Extra Tasks',
  completed: 'Tasks Completed',
};

const SIDEBAR_ITEMS = [
  { label: 'Home', badge: '10', icon: 'home' },
  { label: 'Tasks', icon: 'tasks' },
  { label: 'Users', badge: '2', icon: 'users' },
  { label: 'APIs', icon: 'cube' },
  { label: 'Subscription', icon: 'card' },
  { label: 'Settings', icon: 'gear' },
  { label: 'Help & Support', icon: 'help' },
];

const PRIORITY_STYLES: Record<string, { labelClass: string; cardClass: string }> = {
  high: { labelClass: 'priority-high', cardClass: 'task-card-high' },
  medium: { labelClass: 'priority-medium', cardClass: 'task-card-medium' },
  low: { labelClass: 'priority-low', cardClass: 'task-card-low' },
  urgent: { labelClass: 'priority-urgent', cardClass: 'task-card-urgent' },
};

const PRIORITY_OPTIONS: Array<{ value: TaskInput['priority'] | 'all'; label: string }> = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

const SORT_OPTIONS: Array<{ value: 'newest' | 'oldest' | 'title' | 'priority'; label: string }> = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title' },
  { value: 'priority', label: 'Priority' },
];

const PRIORITY_RANK: Record<TaskInput['priority'], number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

type TaskFormState = {
  title: string;
  description: string;
  priority: TaskInput['priority'];
  status: TaskInput['status'];
  labels: string;
  assigneeName: string;
  assigneeAvatarUrl: string;
  commentsCount: string;
  attachmentsCount: string;
  dueDate: string;
};

const DEFAULT_FORM_STATE: TaskFormState = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'backlog',
  labels: '',
  assigneeName: '',
  assigneeAvatarUrl: '',
  commentsCount: '0',
  attachmentsCount: '0',
  dueDate: '',
};

export function KanbanDashboard({ initialBoard }: { initialBoard: KanbanBoard }) {
  const [board, setBoard] = useState<KanbanBoard>(initialBoard);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<KanbanTask | null>(null);
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [formState, setFormState] = useState<TaskFormState>(DEFAULT_FORM_STATE);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskInput['priority']>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | KanbanTask['status']>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'priority'>('newest');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [draggedOverStatus, setDraggedOverStatus] = useState<KanbanTask['status'] | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBoard() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch('/api/board', {
          cache: 'no-store',
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Unable to load board (${response.status})`);
        }

        const nextBoard = (await response.json()) as KanbanBoard;
        setBoard(nextBoard);
      } catch (loadError) {
        if (loadError instanceof DOMException && loadError.name === 'AbortError') {
          return;
        }

        setError(loadError instanceof Error ? loadError.message : 'Unable to load board');
      } finally {
        setIsLoading(false);
      }
    }

    void loadBoard();

    return () => controller.abort();
  }, []);

  const filteredTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...board.tasks]
      .filter((task) => {
        const matchesQuery =
          !query ||
          [
            task.title,
            task.description,
            task.labels.join(' '),
            task.assignees.map((assignee) => assignee.name).join(' '),
          ]
            .join(' ')
            .toLowerCase()
            .includes(query);

        const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
        const matchesStatus = statusFilter === 'all' || task.status === statusFilter;

        return matchesQuery && matchesPriority && matchesStatus;
      })
      .sort((left, right) => {
        switch (sortBy) {
          case 'title':
            return left.title.localeCompare(right.title);
          case 'priority':
            return PRIORITY_RANK[right.priority] - PRIORITY_RANK[left.priority];
          case 'oldest':
            return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
          case 'newest':
          default:
            return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
        }
      });
  }, [board.tasks, priorityFilter, searchQuery, sortBy, statusFilter]);

  const taskLookup = useMemo(
    () => new Map(board.tasks.map((task) => [task.id, task])),
    [board.tasks]
  );

  const taskByStatus = useMemo(
    () =>
      new Map<string, KanbanTask[]>(
        board.columns.map((column) => [
          column.id,
          filteredTasks.filter((task) => task.status === column.id),
        ])
      ),
    [board.columns, filteredTasks]
  );

  const totalTasks = filteredTasks.length;
  const hasActiveFilters =
    searchQuery.trim().length > 0 || priorityFilter !== 'all' || statusFilter !== 'all' || sortBy !== 'newest';

  function openCreateTask(status: KanbanTask['status'] = 'backlog') {
    setActiveTask(null);
    setFormError(null);
    setFormState({
      ...DEFAULT_FORM_STATE,
      status,
    });
    setIsTaskFormOpen(true);
  }

  function openEditTask(task: KanbanTask) {
    setActiveTask(task);
    setFormError(null);
    setFormState({
      title: task.title,
      description: task.description,
      priority: task.priority,
      status: task.status,
      labels: task.labels.join(', '),
      assigneeName: task.assignees[0]?.name ?? '',
      assigneeAvatarUrl: task.assignees[0]?.avatarUrl ?? '',
      commentsCount: String(task.commentsCount),
      attachmentsCount: String(task.attachmentsCount),
      dueDate: task.dueDate ?? '',
    });
    setIsTaskFormOpen(true);
  }

  function closeTaskForm() {
    setIsTaskFormOpen(false);
    setActiveTask(null);
    setFormError(null);
  }

  async function refreshBoard() {
    const response = await fetch('/api/board', { cache: 'no-store' });

    if (!response.ok) {
      throw new Error(`Unable to load board (${response.status})`);
    }

    const nextBoard = (await response.json()) as KanbanBoard;
    setBoard(nextBoard);
  }

  async function handleSubmitTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setFormError(null);

    try {
      const payload: TaskInput = {
        title: formState.title.trim(),
        description: formState.description.trim(),
        priority: formState.priority,
        status: formState.status,
        labels: formState.labels
          .split(',')
          .map((label) => label.trim())
          .filter(Boolean),
        assigneeName: formState.assigneeName.trim(),
        assigneeAvatarUrl: formState.assigneeAvatarUrl.trim(),
        commentsCount: Number(formState.commentsCount) || 0,
        attachmentsCount: Number(formState.attachmentsCount) || 0,
        dueDate: formState.dueDate.trim() || undefined,
      };

      if (!payload.title || !payload.description) {
        throw new Error('Title and description are required.');
      }

      const response = await fetch(
        activeTask ? `/api/tasks/${activeTask.id}` : '/api/tasks',
        {
          method: activeTask ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error ?? 'Failed to save task');
      }

      await refreshBoard();
      closeTaskForm();
    } catch (submitError) {
      setFormError(submitError instanceof Error ? submitError.message : 'Failed to save task');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDeleteTask(task: KanbanTask) {
    if (!window.confirm(`Delete "${task.title}"?`)) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, { method: 'DELETE' });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error ?? 'Failed to delete task');
      }

      await refreshBoard();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Failed to delete task');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleMoveTask(task: KanbanTask, nextStatus: KanbanTask['status']) {
    if (task.status === nextStatus) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildTaskInput(task, nextStatus)),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(result?.error ?? 'Failed to move task');
      }

      await refreshBoard();
    } catch (moveError) {
      setError(moveError instanceof Error ? moveError.message : 'Failed to move task');
    } finally {
      setIsSubmitting(false);
      setDraggedTaskId(null);
      setDraggedOverStatus(null);
    }
  }

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div className="brand-text">slothui</div>
        </div>

        <label className="search-box" aria-label="Search tasks">
          <Icon name="search" />
          <input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search"
            aria-label="Search tasks"
          />
        </label>

        <nav className="sidebar-nav" aria-label="Primary">
          {SIDEBAR_ITEMS.map((item) => (
            <a key={item.label} className="sidebar-link" href="#">
              <span className="sidebar-link-icon">
                <Icon name={item.icon} />
              </span>
              <span className="sidebar-link-label">{item.label}</span>
              {item.badge ? <span className="sidebar-badge">{item.badge}</span> : null}
            </a>
          ))}
        </nav>

        <div className="sidebar-cta">
          <button type="button" className="pro-button">
            Go Pro
          </button>
          <button type="button" className="star-button" aria-label="Star">
            <Icon name="star" />
          </button>
        </div>

        <div className="profile-card">
          <img
            className="profile-avatar"
            src="https://i.pravatar.cc/120?img=21"
            alt="Azungan U. Wu"
          />
          <div>
            <div className="profile-name">Azungan U. Wu</div>
            <div className="profile-role">Basic Member</div>
          </div>
          <button type="button" className="logout-button" aria-label="Log out">
            <Icon name="logout" />
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="workspace-header">
          <div>
            <h1 className="workspace-title">
              {board.title} <span aria-hidden="true">🗂️</span>
            </h1>
          </div>

          <div className="workspace-actions">
            <button type="button" className="icon-button" aria-label="Search board">
              <Icon name="search" />
            </button>
            <button type="button" className="share-button">
              Share <Icon name="share" />
            </button>
            <button type="button" className="icon-button" aria-label="Export">
              <Icon name="upload" />
            </button>
            <button
              type="button"
              className="icon-button icon-button-primary"
              aria-label="Add item"
              onClick={() => openCreateTask(board.columns[0]?.id ?? 'backlog')}
            >
              <Icon name="plus" />
            </button>
          </div>
        </header>

        <div className="workspace-subnav">
          <div className="tab-list" role="tablist" aria-label="Board views">
            {board.tabs.map((tab) => {
              const isActive = tab === board.activeTab;
              return (
                <button
                  key={tab}
                  type="button"
                  className={`tab-button${isActive ? ' tab-button-active' : ''}`}
                >
                  {TAB_LABELS[tab]}
                  {tab === 'tasks' ? <span className="tab-pill">{totalTasks}</span> : null}
                </button>
              );
            })}
          </div>

          <div className="filter-bar" aria-label="Board filters">
            <label className="filter-search">
              <Icon name="search" />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search tasks, labels, assignees"
                aria-label="Search tasks"
              />
            </label>

            <label className="filter-select">
              <span>Priority</span>
              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value as 'all' | TaskInput['priority'])
                }
              >
                {PRIORITY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-select">
              <span>Status</span>
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as 'all' | KanbanTask['status'])
                }
              >
                <option value="all">All statuses</option>
                {board.columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="filter-select">
              <span>Sort By</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              className="reset-filters-button"
              onClick={() => {
                setSearchQuery('');
                setPriorityFilter('all');
                setStatusFilter('all');
                setSortBy('newest');
              }}
              disabled={!hasActiveFilters}
            >
              Clear
            </button>
          </div>
        </div>

        {error ? <div className="board-message board-message-error">{error}</div> : null}
        {isLoading ? <div className="board-message board-message-loading">Syncing board data...</div> : null}

        {!isLoading && filteredTasks.length === 0 ? (
          <div className="board-empty-state">
            <h2>No tasks match your current filters.</h2>
            <p>Try clearing search, priority, status, or sort filters to bring the board back.</p>
            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setSearchQuery('');
                setPriorityFilter('all');
                setStatusFilter('all');
                setSortBy('newest');
              }}
            >
              Reset filters
            </button>
          </div>
        ) : null}

        {filteredTasks.length > 0 ? (
          <div className="board-grid">
            {board.columns.map((column) => (
              <KanbanColumnView
                key={column.id}
                column={column}
                tasks={taskByStatus.get(column.id) ?? []}
                onAddTask={() => openCreateTask(column.id)}
                onEditTask={openEditTask}
                onDeleteTask={handleDeleteTask}
                onMoveTask={handleMoveTask}
                isSubmitting={isSubmitting}
                draggedTaskId={draggedTaskId}
                isDropTarget={draggedOverStatus === column.id}
                onDragStateChange={setDraggedOverStatus}
                onDragStart={setDraggedTaskId}
                taskLookup={taskLookup}
              />
            ))}
          </div>
        ) : null}
      </section>

      {isTaskFormOpen ? (
        <TaskFormModal
          mode={activeTask ? 'edit' : 'create'}
          formState={formState}
          error={formError}
          isSubmitting={isSubmitting}
          columns={board.columns}
          onClose={closeTaskForm}
          onSubmit={handleSubmitTask}
          onChange={setFormState}
        />
      ) : null}
    </div>
  );
}

function KanbanColumnView({
  column,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
  isSubmitting,
  draggedTaskId,
  isDropTarget,
  onDragStateChange,
  onDragStart,
  taskLookup,
}: {
  column: KanbanColumn;
  tasks: KanbanTask[];
  onAddTask: () => void;
  onEditTask: (task: KanbanTask) => void;
  onDeleteTask: (task: KanbanTask) => Promise<void>;
  onMoveTask: (task: KanbanTask, nextStatus: KanbanTask['status']) => Promise<void>;
  isSubmitting: boolean;
  draggedTaskId: string | null;
  isDropTarget: boolean;
  onDragStateChange: React.Dispatch<React.SetStateAction<KanbanTask['status'] | null>>;
  onDragStart: React.Dispatch<React.SetStateAction<string | null>>;
  taskLookup: Map<string, KanbanTask>;
}) {
  return (
    <article
      className={`board-column${isDropTarget ? ' board-column-drop-target' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        if (draggedTaskId) {
          onDragStateChange(column.id);
        }
      }}
      onDragLeave={() => {
        onDragStateChange((current) => (current === column.id ? null : current));
      }}
    >
      <div className="column-header" style={{ backgroundColor: column.color }}>
        <div className="column-badge">{tasks.length}</div>
        <div className="column-title">{column.title}</div>
        <button
          type="button"
          className="column-add-button"
          aria-label={`Add task to ${column.title}`}
          onClick={onAddTask}
        >
          <Icon name="plus" />
        </button>
      </div>

      <div
        className="column-list"
        onDragOver={(event) => {
          event.preventDefault();
          if (draggedTaskId) {
            onDragStateChange(column.id);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          const taskId = event.dataTransfer.getData('text/plain') || draggedTaskId;
          const task = taskId ? taskLookup.get(taskId) ?? null : null;

          onDragStateChange(null);

          if (task) {
            void onMoveTask(task, column.id);
          }
        }}
      >
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task)}
            onDelete={() => void onDeleteTask(task)}
            isSubmitting={isSubmitting}
            isDragging={draggedTaskId === task.id}
            onDragStart={() => onDragStart(task.id)}
            onDragEnd={() => onDragStart(null)}
          />
        ))}
      </div>
    </article>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  isSubmitting,
  isDragging,
  onDragStart,
  onDragEnd,
}: {
  task: KanbanTask;
  onEdit: () => void;
  onDelete: () => void;
  isSubmitting: boolean;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  const priorityStyle = PRIORITY_STYLES[task.priority] ?? PRIORITY_STYLES.medium;

  return (
    <article
      className={`task-card ${priorityStyle.cardClass}${isDragging ? ' task-card-dragging' : ''}`}
      draggable={!isSubmitting}
      onDragStart={(event) => {
        event.dataTransfer.setData('text/plain', task.id);
        event.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragEnd={onDragEnd}
    >
      <div className="task-card-actions">
        <button type="button" className="task-action-button" onClick={onEdit} disabled={isSubmitting}>
          <Icon name="edit" />
        </button>
        <button type="button" className="task-action-button" onClick={onDelete} disabled={isSubmitting}>
          <Icon name="trash" />
        </button>
      </div>
      <div className={`task-label ${priorityStyle.labelClass}`}>{task.labels[0] ?? task.priority}</div>
      <h2 className="task-title">{task.title}</h2>
      <p className="task-description">{task.description}</p>

      <div className="task-footer">
        <div className="avatar-stack" aria-label="Assignees">
          {task.assignees.map((assignee, index) => (
            <img
              key={assignee.id}
              className="avatar"
              src={assignee.avatarUrl}
              alt={assignee.name}
              style={{ marginLeft: index === 0 ? 0 : -10 }}
            />
          ))}
        </div>

        <div className="task-metrics">
          <Metric icon="message" value={task.commentsCount} />
          <Metric icon="check" value={formatCompactNumber(task.attachmentsCount)} />
        </div>
      </div>
    </article>
  );
}

function Metric({ icon, value }: { icon: string; value: string | number }) {
  return (
    <span className="metric">
      <Icon name={icon} />
      <span>{value}</span>
    </span>
  );
}

function TaskFormModal({
  mode,
  formState,
  error,
  isSubmitting,
  columns,
  onClose,
  onSubmit,
  onChange,
}: {
  mode: 'create' | 'edit';
  formState: TaskFormState;
  error: string | null;
  isSubmitting: boolean;
  columns: KanbanColumn[];
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onChange: React.Dispatch<React.SetStateAction<TaskFormState>>;
}) {
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="task-modal" role="dialog" aria-modal="true" aria-label={mode === 'create' ? 'Create task' : 'Edit task'} onClick={(event) => event.stopPropagation()}>
        <div className="task-modal-header">
          <div>
            <div className="task-modal-eyebrow">{mode === 'create' ? 'New Task' : 'Edit Task'}</div>
            <h2 className="task-modal-title">{mode === 'create' ? 'Add a task' : 'Update task details'}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close task form">
            <Icon name="close" />
          </button>
        </div>

        {error ? <div className="board-message board-message-error">{error}</div> : null}

        <form className="task-form" onSubmit={onSubmit}>
          <Field label="Title">
            <input value={formState.title} onChange={(event) => onChange((current) => ({ ...current, title: event.target.value }))} />
          </Field>
          <Field label="Description">
            <textarea value={formState.description} onChange={(event) => onChange((current) => ({ ...current, description: event.target.value }))} rows={4} />
          </Field>

          <div className="task-form-grid">
            <Field label="Priority">
              <select value={formState.priority} onChange={(event) => onChange((current) => ({ ...current, priority: event.target.value as TaskFormState['priority'] }))}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </Field>
            <Field label="Status">
              <select value={formState.status} onChange={(event) => onChange((current) => ({ ...current, status: event.target.value as TaskFormState['status'] }))}>
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>{column.title}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Labels">
            <input value={formState.labels} onChange={(event) => onChange((current) => ({ ...current, labels: event.target.value }))} placeholder="Important, UI, Sprint 2" />
          </Field>

          <div className="task-form-grid">
            <Field label="Assignee name">
              <input value={formState.assigneeName} onChange={(event) => onChange((current) => ({ ...current, assigneeName: event.target.value }))} />
            </Field>
            <Field label="Avatar URL">
              <input value={formState.assigneeAvatarUrl} onChange={(event) => onChange((current) => ({ ...current, assigneeAvatarUrl: event.target.value }))} placeholder="https://..." />
            </Field>
          </div>

          <div className="task-form-grid">
            <Field label="Comments">
              <input type="number" min="0" value={formState.commentsCount} onChange={(event) => onChange((current) => ({ ...current, commentsCount: event.target.value }))} />
            </Field>
            <Field label="Attachments">
              <input type="number" min="0" value={formState.attachmentsCount} onChange={(event) => onChange((current) => ({ ...current, attachmentsCount: event.target.value }))} />
            </Field>
          </div>

          <Field label="Due date">
            <input type="date" value={formState.dueDate} onChange={(event) => onChange((current) => ({ ...current, dueDate: event.target.value }))} />
          </Field>

          <div className="task-form-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={isSubmitting}>Cancel</button>
            <button type="submit" className="primary-button" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create task' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="task-field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function buildTaskInput(task: KanbanTask, status: KanbanTask['status']): TaskInput {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    status,
    labels: task.labels,
    assigneeName: task.assignees[0]?.name ?? '',
    assigneeAvatarUrl: task.assignees[0]?.avatarUrl ?? '',
    commentsCount: task.commentsCount,
    attachmentsCount: task.attachmentsCount,
    dueDate: task.dueDate,
  };
}

function formatCompactNumber(value: number) {
  return Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

function Icon({ name }: { name: string }) {
  switch (name) {
    case 'search':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4 4" />
        </svg>
      );
    case 'share':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 12h8" />
          <path d="m13 7 5 5-5 5" />
        </svg>
      );
    case 'upload':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 16V6" />
          <path d="m8 10 4-4 4 4" />
          <path d="M5 18h14" />
        </svg>
      );
    case 'plus':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case 'chevron-down':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      );
    case 'home':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 11.5 12 5l8 6.5" />
          <path d="M6 10.5V19h12v-8.5" />
        </svg>
      );
    case 'tasks':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 7h12" />
          <path d="M6 12h12" />
          <path d="M6 17h12" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 18a4 4 0 0 0-6 0" />
          <circle cx="9" cy="9" r="3" />
          <circle cx="17" cy="10" r="2.5" />
        </svg>
      );
    case 'cube':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 4 7 4v8l-7 4-7-4V8z" />
          <path d="M12 12 5 8" />
          <path d="m12 12 7-4" />
        </svg>
      );
    case 'card':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="4" y="6" width="16" height="12" rx="2" />
          <path d="M4 11h16" />
        </svg>
      );
    case 'gear':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="3" />
          <path d="M19 12h2" />
          <path d="M3 12h2" />
          <path d="m12 5-1-2" />
          <path d="m12 21-1-2" />
        </svg>
      );
    case 'help':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5" />
          <path d="M12 16.5h.01" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 4 2.3 4.7L19.5 9.4l-3.8 3.7.9 5.4L12 16.9 7.4 18.5l.9-5.4L4.5 9.4l5.2-.7z" />
        </svg>
      );
    case 'logout':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M10 17H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h4" />
          <path d="M14 8l4 4-4 4" />
          <path d="M18 12H9" />
        </svg>
      );
    case 'edit':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m4 20 4.5-1 11-11a1.5 1.5 0 0 0 0-2.1l-1.4-1.4a1.5 1.5 0 0 0-2.1 0l-11 11z" />
          <path d="M13.5 6.5 17.5 10.5" />
        </svg>
      );
    case 'trash':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16" />
          <path d="M10 11v6" />
          <path d="M14 11v6" />
          <path d="M6 7l1 13h10l1-13" />
          <path d="M9 7V4h6v3" />
        </svg>
      );
    case 'close':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12" />
          <path d="m18 6-12 12" />
        </svg>
      );
    case 'message':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 6h14v10H9l-4 4z" />
        </svg>
      );
    case 'check':
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <path d="m8.5 12.5 2.5 2.5 4.5-5" />
        </svg>
      );
    default:
      return null;
  }
}
