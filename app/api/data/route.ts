import { getEvents, getTasks, getSpeakers } from '@/lib/db'

export async function GET() {
  const events = getEvents()
  const tasks = getTasks()
  const speakers = getSpeakers()
  const latestEvent = events.at(-1) ?? null
  return Response.json({ event: latestEvent, tasks, speakers })
}
