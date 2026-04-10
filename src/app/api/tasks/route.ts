import { NextResponse } from 'next/server';

import { createTask } from '@/lib/kanban-store';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const board = await createTask(body);
    return NextResponse.json(board, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create task' },
      { status: 400 }
    );
  }
}
