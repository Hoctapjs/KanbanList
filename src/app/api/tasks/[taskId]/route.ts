import { NextResponse } from 'next/server';

import { deleteTask, updateTask } from '@/lib/kanban-store';

type RouteContext = {
  params: Promise<{ taskId: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { taskId } = await context.params;
    const body = await request.json();
    const board = await updateTask(taskId, body);
    return NextResponse.json(board);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update task' },
      { status: 400 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { taskId } = await context.params;
    const board = await deleteTask(taskId);
    return NextResponse.json(board);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete task' },
      { status: 400 }
    );
  }
}
