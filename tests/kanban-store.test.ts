import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { withWorkspace } from './test-utils';

describe('kanban store', () => {
  it('reads the board and normalizes column task ids', async () => {
    await withWorkspace('store-read', async () => {
      const { readKanbanBoard } = await import('../src/lib/kanban-store');

      const board = await readKanbanBoard();

      expect(board.title).toBe('Odoo Dev Kanban');
      expect(board.columns.find((column) => column.id === 'in-progress')?.taskIds).toEqual([
        'odoo-task-1',
        'odoo-task-2',
      ]);
    });
  });

  it('creates, updates, deletes tasks and writes a backup snapshot', async () => {
    await withWorkspace('store-crud', async (workspaceRoot) => {
      const { createTask, updateTask, deleteTask, readKanbanBoard } = await import('../src/lib/kanban-store');

      const createdBoard = await createTask({
        title: 'Create test task',
        description: 'Exercise JSON write path',
        priority: 'high',
        status: 'backlog',
        labels: ['test', 'json'],
        assigneeName: 'Tester',
        assigneeAvatarUrl: '',
        commentsCount: 2,
        attachmentsCount: 4,
        dueDate: '2026-04-20',
      });

      const createdTask = createdBoard.tasks[0];
      expect(createdTask.title).toBe('Create test task');
      expect(createdTask.status).toBe('backlog');

      const updatedBoard = await updateTask(createdTask.id, {
        title: 'Updated test task',
        description: 'Exercise update path',
        priority: 'medium',
        status: 'reviewed',
        labels: ['updated'],
        assigneeName: 'Tester 2',
        assigneeAvatarUrl: '',
        commentsCount: 5,
        attachmentsCount: 9,
        dueDate: '2026-04-21',
      });

      const updatedTask = updatedBoard.tasks.find((task) => task.id === createdTask.id);
      expect(updatedTask?.title).toBe('Updated test task');
      expect(updatedTask?.status).toBe('reviewed');
      expect(updatedBoard.columns.find((column) => column.id === 'reviewed')?.taskIds).toContain(
        createdTask.id
      );

      const deletedBoard = await deleteTask(createdTask.id);
      expect(deletedBoard.tasks.some((task) => task.id === createdTask.id)).toBe(false);

      const backupFile = await readFile(path.join(workspaceRoot, 'data', 'kanban.backup.json'), 'utf8');
      expect(backupFile).toContain('Updated test task');

      const storedBoard = await readKanbanBoard();
      expect(storedBoard.tasks.some((task) => task.id === createdTask.id)).toBe(false);
    });
  });
});