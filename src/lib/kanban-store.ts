import { copyFile, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

import type { KanbanBoard, KanbanTask, TaskPriority, TaskStatus } from '@/lib/kanban-types';

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'kanban.json');
const BACKUP_FILE_PATH = path.join(process.cwd(), 'data', 'kanban.backup.json');
const TEMP_FILE_PATH = path.join(process.cwd(), 'data', 'kanban.json.tmp');

export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  labels: string[];
  assigneeName: string;
  assigneeAvatarUrl: string;
  commentsCount: number;
  attachmentsCount: number;
  dueDate?: string;
}

export async function readKanbanBoard(): Promise<KanbanBoard> {
  const fileContent = await readFile(DATA_FILE_PATH, 'utf8');
  return normalizeBoard(JSON.parse(fileContent) as KanbanBoard);
}

export async function writeKanbanBoard(board: KanbanBoard): Promise<void> {
  const normalizedBoard = normalizeBoard(board);
  const serializedBoard = JSON.stringify(normalizedBoard, null, 2);

  await copyFile(DATA_FILE_PATH, BACKUP_FILE_PATH).catch(() => undefined);
  await writeFile(TEMP_FILE_PATH, serializedBoard, 'utf8');
  await rename(TEMP_FILE_PATH, DATA_FILE_PATH);
}

export async function createTask(input: TaskInput): Promise<KanbanBoard> {
  const board = await readKanbanBoard();
  const now = new Date().toISOString();
  const task: KanbanTask = {
    id: randomUUID(),
    title: input.title,
    description: input.description,
    priority: input.priority,
    status: input.status,
    labels: input.labels,
    assignees: input.assigneeName
      ? [
          {
            id: randomUUID(),
            name: input.assigneeName,
            avatarUrl: input.assigneeAvatarUrl || `https://i.pravatar.cc/100?u=${encodeURIComponent(input.assigneeName)}`,
          },
        ]
      : [],
    commentsCount: input.commentsCount,
    attachmentsCount: input.attachmentsCount,
    dueDate: input.dueDate,
    createdAt: now,
    updatedAt: now,
  };

  board.tasks = [task, ...board.tasks];
  board.updatedAt = now;
  syncColumnTaskIds(board);

  await writeKanbanBoard(board);
  return board;
}

export async function updateTask(taskId: string, input: TaskInput): Promise<KanbanBoard> {
  const board = await readKanbanBoard();
  const existingTask = board.tasks.find((task) => task.id === taskId);

  if (!existingTask) {
    throw new Error('Task not found');
  }

  const updatedAt = new Date().toISOString();
  board.tasks = board.tasks.map((task) =>
    task.id === taskId
      ? {
          ...task,
          title: input.title,
          description: input.description,
          priority: input.priority,
          status: input.status,
          labels: input.labels,
          assignees: input.assigneeName
            ? [
                {
                  id: task.assignees[0]?.id ?? randomUUID(),
                  name: input.assigneeName,
                  avatarUrl:
                    input.assigneeAvatarUrl ||
                    task.assignees[0]?.avatarUrl ||
                    `https://i.pravatar.cc/100?u=${encodeURIComponent(input.assigneeName)}`,
                },
              ]
            : [],
          commentsCount: input.commentsCount,
          attachmentsCount: input.attachmentsCount,
          dueDate: input.dueDate,
          updatedAt,
        }
      : task
  );

  board.updatedAt = updatedAt;
  syncColumnTaskIds(board);

  await writeKanbanBoard(board);
  return board;
}

export async function deleteTask(taskId: string): Promise<KanbanBoard> {
  const board = await readKanbanBoard();
  const nextTasks = board.tasks.filter((task) => task.id !== taskId);

  if (nextTasks.length === board.tasks.length) {
    throw new Error('Task not found');
  }

  board.tasks = nextTasks;
  board.updatedAt = new Date().toISOString();
  syncColumnTaskIds(board);

  await writeKanbanBoard(board);
  return board;
}

function syncColumnTaskIds(board: KanbanBoard) {
  board.columns = board.columns.map((column) => ({
    ...column,
    taskIds: board.tasks.filter((task) => task.status === column.id).map((task) => task.id),
  }));
}

function normalizeBoard(board: KanbanBoard): KanbanBoard {
  const normalizedTasks = board.tasks.map((task) => ({
    ...task,
    labels: Array.isArray(task.labels) ? task.labels : [],
    assignees: Array.isArray(task.assignees) ? task.assignees : [],
  }));

  const normalizedBoard: KanbanBoard = {
    ...board,
    tabs: Array.isArray(board.tabs) ? board.tabs : ['status', 'tasks', 'due', 'extra', 'completed'],
    columns: Array.isArray(board.columns)
      ? board.columns.map((column) => ({
          ...column,
          taskIds: Array.isArray(column.taskIds) ? column.taskIds : [],
        }))
      : [],
    tasks: normalizedTasks,
  };

  syncColumnTaskIds(normalizedBoard);
  return normalizedBoard;
}
