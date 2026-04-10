# Kanban Dashboard

Phase 1 scaffold for a JSON-backed Kanban dashboard.

## Structure
- `src/app`: Next.js app router pages and API routes
- `src/lib`: shared Kanban types and JSON storage helpers
- `data`: source-of-truth JSON data

## Available endpoints
- `GET /api/board` reads the current board from `data/kanban.json`
