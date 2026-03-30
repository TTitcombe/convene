'use client'

import { useState } from 'react'

interface Task {
  id: string
  title: string
  priority: 'high' | 'medium' | 'low'
  dueOffset: string
  status: 'todo' | 'in-progress' | 'done' | 'blocked'
  starterContent: string | null
}

const priorityStyles: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-zinc-100 text-zinc-600',
}

const statusStyles: Record<string, string> = {
  todo: 'border-zinc-200',
  'in-progress': 'border-blue-300 bg-blue-50/40',
  done: 'border-emerald-200 bg-emerald-50/40 opacity-60',
  blocked: 'border-red-200 bg-red-50/40',
}

export default function TaskPanel({ tasks }: { tasks: Task[] }) {
  const [expanded, setExpanded] = useState<string | null>(null)

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wide mb-3">
        Event Tasks ({tasks.length})
      </h3>
      <div className="space-y-2">
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`rounded-lg border p-3 transition-colors ${statusStyles[task.status]}`}
          >
            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${priorityStyles[task.priority]}`}>
                    {task.priority}
                  </span>
                  <span className="text-[10px] text-zinc-400">{task.dueOffset}</span>
                </div>
                <p className="text-sm text-zinc-800 font-medium leading-snug">{task.title}</p>
              </div>
              {task.starterContent && (
                <button
                  onClick={() => setExpanded(expanded === task.id ? null : task.id)}
                  className="shrink-0 text-[11px] text-blue-600 hover:text-blue-800 font-medium mt-0.5"
                >
                  {expanded === task.id ? 'Hide' : 'Starter ↓'}
                </button>
              )}
            </div>

            {expanded === task.id && task.starterContent && (
              <pre className="mt-3 rounded-md bg-white border border-zinc-100 p-3 text-[11px] text-zinc-600 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {task.starterContent}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
