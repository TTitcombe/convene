'use client'

import { useCallback, useState } from 'react'
import Chat from '@/components/Chat'
import EventPanel from '@/components/EventPanel'
import TaskPanel from '@/components/TaskPanel'

interface Event {
  id: string
  title: string
  tagline: string
  description: string
  format: 'in-person' | 'virtual' | 'hybrid'
  targetAudience: string
  suggestedDate: string
  location?: string
  whyThisWorks: string
}

interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  dueOffset: string
  status: 'todo' | 'in-progress' | 'done' | 'blocked'
  starterContent: string | null
}

export default function Home() {
  const [event, setEvent] = useState<Event | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])

  const handleToolResult = useCallback(({ toolName, result }: { toolName: string; result: unknown }) => {
    const r = result as Record<string, unknown>
    if (toolName === 'create_event' && r?.event) {
      setEvent(r.event as Event)
    }
    if (toolName === 'generate_tasks' && Array.isArray(r?.tasks)) {
      setTasks(r.tasks as Task[])
    }
  }, [])

  return (
    <div className="flex h-screen bg-zinc-50 font-sans">
      {/* Left: Chat */}
      <div className="flex flex-col w-[60%] border-r border-zinc-200 bg-white">
        <div className="px-6 py-4 border-b border-zinc-100">
          <h1 className="text-base font-semibold text-zinc-900">Event Planner</h1>
          <p className="text-xs text-zinc-400">Powered by Claude + Luma</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <Chat onToolResult={handleToolResult} />
        </div>
      </div>

      {/* Right: Event + Tasks */}
      <div className="flex flex-col w-[40%] overflow-y-auto px-6 py-6">
        {!event ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-300">
            <div className="text-5xl mb-4">📅</div>
            <p className="text-sm font-medium text-zinc-400">Your event will appear here</p>
            <p className="text-xs text-zinc-300 mt-1">Start a conversation to get going</p>
          </div>
        ) : (
          <>
            <EventPanel event={event} />
            {tasks.length > 0 && <TaskPanel tasks={tasks} />}
          </>
        )}
      </div>
    </div>
  )
}
