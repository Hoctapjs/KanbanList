import { readKanbanBoard } from '@/lib/kanban-store';
import { KanbanDashboard } from '@/components/kanban-dashboard';

export default async function HomePage() {
  const initialBoard = await readKanbanBoard();

  return <KanbanDashboard initialBoard={initialBoard} />;
}
