import { describe, expect, it } from 'vitest';

import { withWorkspace } from './test-utils';

describe('kanban API routes', () => {
  it('creates a task through POST /api/tasks', async () => {
    await withWorkspace('api-post', async () => {
      const { POST } = await import('../src/app/api/tasks/route');

      const response = await POST(
        new Request('http://localhost/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'API create task',
            description: 'Route test',
            priority: 'low',
            status: 'backlog',
            labels: ['api'],
            assigneeName: 'API Tester',
            assigneeAvatarUrl: '',
            commentsCount: 1,
            attachmentsCount: 2,
            dueDate: '',
          }),
        })
      );

      const payload = (await response.json()) as { tasks: Array<{ title: string }> };
      expect(response.status).toBe(201);
      expect(payload.tasks[0].title).toBe('API create task');
    });
  });

  it('updates and deletes a task through PATCH and DELETE routes', async () => {
    await withWorkspace('api-patch-delete', async () => {
      const { createTask } = await import('../src/lib/kanban-store');
      const { PATCH, DELETE } = await import('../src/app/api/tasks/[taskId]/route');

      const createdBoard = await createTask({
        title: 'API seed task',
        description: 'Route setup',
        priority: 'medium',
        status: 'backlog',
        labels: ['api'],
        assigneeName: 'Route Tester',
        assigneeAvatarUrl: '',
        commentsCount: 0,
        attachmentsCount: 0,
        dueDate: '',
      });

      const createdTask = createdBoard.tasks[0];

      const updateResponse = await PATCH(
        new Request(`http://localhost/api/tasks/${createdTask.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: 'API updated task',
            description: 'Updated via route',
            priority: 'high',
            status: 'reviewed',
            labels: ['updated'],
            assigneeName: 'Route Tester 2',
            assigneeAvatarUrl: '',
            commentsCount: 3,
            attachmentsCount: 4,
            dueDate: '',
          }),
        }),
        { params: Promise.resolve({ taskId: createdTask.id }) }
      );

      const updatedPayload = (await updateResponse.json()) as { tasks: Array<{ id: string; status: string }> };
      expect(updateResponse.status).toBe(200);
      expect(updatedPayload.tasks.find((task) => task.id === createdTask.id)?.status).toBe('reviewed');

      const deleteResponse = await DELETE(
        new Request(`http://localhost/api/tasks/${createdTask.id}`, { method: 'DELETE' }),
        { params: Promise.resolve({ taskId: createdTask.id }) }
      );

      const deletedPayload = (await deleteResponse.json()) as { tasks: Array<{ id: string }> };
      expect(deleteResponse.status).toBe(200);
      expect(deletedPayload.tasks.some((task) => task.id === createdTask.id)).toBe(false);
    });
  });
});