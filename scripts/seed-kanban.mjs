import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const sourcePath = path.join(rootDir, "data", "kanban.seed.json");
const targetPath = path.join(rootDir, "data", "kanban.json");

await mkdir(path.dirname(targetPath), { recursive: true });
await copyFile(sourcePath, targetPath);
console.log("Seed data copied to data/kanban.json");
