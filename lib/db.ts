import fs from 'fs'
import path from 'path'

const DATA_DIR = path.join(process.cwd(), 'data')

function readJSON<T>(filename: string): T[] {
  const file = path.join(DATA_DIR, filename)
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'))
  } catch {
    return []
  }
}

function writeJSON<T>(filename: string, data: T[]): void {
  const file = path.join(DATA_DIR, filename)
  fs.writeFileSync(file, JSON.stringify(data, null, 2))
}

export function getEvents() {
  return readJSON<Event>('events.json')
}

export function saveEvent(event: object) {
  const events = readJSON<object>('events.json')
  events.push(event)
  writeJSON('events.json', events)
}

export function getTasks() {
  return readJSON<object>('tasks.json')
}

export function saveTasks(newTasks: object[]) {
  const tasks = readJSON<object>('tasks.json')
  tasks.push(...newTasks)
  writeJSON('tasks.json', tasks)
}

export function updateTask(taskId: string, update: object) {
  const tasks = readJSON<{ id: string } & Record<string, unknown>>('tasks.json')
  const idx = tasks.findIndex(t => t.id === taskId)
  if (idx !== -1) {
    tasks[idx] = { ...tasks[idx], ...update }
    writeJSON('tasks.json', tasks)
    return true
  }
  return false
}
