import { NextResponse } from 'next/server';

import { readKanbanBoard } from '@/lib/kanban-store';

export async function GET() {
  try {
    const board = await readKanbanBoard();
    return NextResponse.json(board, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to read Kanban board data' },
      { status: 500 }
    );
  }
}
