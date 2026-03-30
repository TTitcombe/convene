import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");

function readJSON<T>(filename: string): T[] {
  const file = path.join(DATA_DIR, filename);
  try {
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return [];
  }
}

function ensureFile(filename: string): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const file = path.join(DATA_DIR, filename);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, "[]");
  }
}

function writeJSON<T>(filename: string, data: T[]): void {
  ensureFile(filename);
  const file = path.join(DATA_DIR, filename);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function getEvents() {
  return readJSON<Event>("events.json");
}

export function saveEvent(event: object) {
  const events = readJSON<object>("events.json");
  events.push(event);
  writeJSON("events.json", events);
}

export function getTasks() {
  return readJSON<object>("tasks.json");
}

export function getEventTasks(eventId: string) {
  const tasks = getTasks() as Array<Record<string, unknown>>;
  return tasks.filter((t) => t.eventId === eventId);
}

export function saveTasks(newTasks: object[]) {
  const tasks = readJSON<object>("tasks.json");
  tasks.push(...newTasks);
  writeJSON("tasks.json", tasks);
}

export function getSpeakers(taskId?: string) {
  const all = readJSON<Record<string, unknown>>("speakers.json");
  return taskId ? all.filter((s) => s.taskId === taskId) : all;
}

export function saveSpeakers(taskId: string, speakers: object[]) {
  const all = readJSON<object>("speakers.json");
  const tagged = speakers.map((s) => ({ ...s as object, taskId }));
  all.push(...tagged);
  writeJSON("speakers.json", all);
}

export function updateTask(taskId: string, update: object) {
  const tasks = readJSON<{ id: string } & Record<string, unknown>>(
    "tasks.json",
  );
  const idx = tasks.findIndex((t) => t.id === taskId);
  if (idx !== -1) {
    tasks[idx] = { ...tasks[idx], ...update };
    writeJSON("tasks.json", tasks);
    return true;
  }
  return false;
}
