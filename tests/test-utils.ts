import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { vi } from 'vitest';

const __filename = fileURLToPath(import.meta.url);
const projectRoot = path.resolve(path.dirname(__filename), '..');

export const projectRootPath = projectRoot;
export const seedFilePath = path.join(projectRoot, 'data', 'kanban.seed.json');

export async function createIsolatedWorkspace(prefix: string) {
  const workspaceRoot = await mkdtemp(path.join(os.tmpdir(), `kanban-${prefix}-`));
  await mkdir(path.join(workspaceRoot, 'data'), { recursive: true });
  await copyFile(seedFilePath, path.join(workspaceRoot, 'data', 'kanban.json'));
  return workspaceRoot;
}

export async function withWorkspace<T>(prefix: string, run: (workspaceRoot: string) => Promise<T>) {
  const originalCwd = process.cwd();
  const workspaceRoot = await mkdtemp(path.join(os.tmpdir(), `kanban-${prefix}-`));

  await mkdir(path.join(workspaceRoot, 'data'), { recursive: true });
  await copyFile(seedFilePath, path.join(workspaceRoot, 'data', 'kanban.json'));
  process.chdir(workspaceRoot);
  vi.resetModules();

  try {
    return await run(workspaceRoot);
  } finally {
    process.chdir(originalCwd);
    vi.resetModules();
    await rm(workspaceRoot, { recursive: true, force: true });
  }
}
