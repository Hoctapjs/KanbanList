export type BoardTab = 'status' | 'tasks' | 'due' | 'extra' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskStatus = 'in-progress' | 'reviewed' | 'completed' | 'blocked' | 'backlog';

export interface TaskAssignee {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface KanbanTask {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  labels: string[];
  assignees: TaskAssignee[];
  commentsCount: number;
  attachmentsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface KanbanColumn {
  id: TaskStatus;
  title: string;
  color: string;
  taskIds: string[];
}

export interface KanbanBoard {
  id: string;
  title: string;
  subtitle: string;
  tabs: BoardTab[];
  activeTab: BoardTab;
  columns: KanbanColumn[];
  tasks: KanbanTask[];
  updatedAt: string;
}
