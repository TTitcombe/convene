'use client'

import { useState } from 'react'

interface Task {
  id: string
  eventId: string
  title: string
  priority: 'high' | 'medium' | 'low'
  dueOffset: string
  status: 'todo' | 'in-progress' | 'done' | 'blocked'
  starterContent: string | null
}

interface Speaker {
  taskId: string
  name: string
  role: string
  profileUrl?: string
  whyAGoodFit: string
  draftEmail: string
}

interface Props {
  tasks: Task[]
  speakers: Speaker[]
  onSpeakersFound: (speakers: Speaker[]) => void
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

function isSpeakerTask(task: Task) {
  return task.title.toLowerCase().includes('speaker') || task.title.toLowerCase().includes('outreach')
}

function SpeakerCard({ speaker }: { speaker: Speaker }) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copyEmail() {
    await navigator.clipboard.writeText(speaker.draftEmail)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3 mt-2">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-zinc-900">{speaker.name}</p>
          <p className="text-[11px] text-zinc-500">{speaker.role}</p>
        </div>
        {speaker.profileUrl && (
          <a href={speaker.profileUrl} target="_blank" rel="noopener noreferrer"
            className="shrink-0 text-[11px] text-blue-600 hover:underline">
            Profile ↗
          </a>
        )}
      </div>
      <p className="text-[11px] text-zinc-600 mt-1.5 leading-relaxed">{speaker.whyAGoodFit}</p>
      <div className="flex items-center gap-3 mt-2">
        <button onClick={() => setExpanded(!expanded)}
          className="text-[11px] text-zinc-500 hover:text-zinc-800 font-medium">
          {expanded ? 'Hide email ↑' : 'View draft email ↓'}
        </button>
        <button onClick={copyEmail}
          className="text-[11px] text-blue-600 hover:text-blue-800 font-medium">
          {copied ? 'Copied!' : 'Copy email'}
        </button>
      </div>
      {expanded && (
        <pre className="mt-2 rounded-md bg-zinc-50 border border-zinc-100 p-2.5 text-[11px] text-zinc-700 whitespace-pre-wrap leading-relaxed">
          {speaker.draftEmail}
        </pre>
      )}
    </div>
  )
}

export default function TaskPanel({ tasks, speakers, onSpeakersFound }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null)
  const [findingFor, setFindingFor] = useState<string | null>(null)

  async function findSpeakers(task: Task) {
    setFindingFor(task.id)
    try {
      const res = await fetch('/api/speakers/find', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: task.eventId }),
      })
      const data = await res.json()
      const tagged = (data.speakers as Speaker[]).map((s) => ({ ...s, taskId: task.id }))
      onSpeakersFound(tagged)
    } finally {
      setFindingFor(null)
    }
  }

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wide mb-3">
        Event Tasks ({tasks.length})
      </h3>
      <div className="space-y-2">
        {tasks.map((task) => {
          const taskSpeakers = speakers.filter((s) => s.taskId === task.id)
          const hasSpeakers = taskSpeakers.length > 0

          return (
            <div key={task.id} className={`rounded-lg border p-3 transition-colors ${statusStyles[task.status]}`}>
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
                <div className="flex items-center gap-2 shrink-0">
                  {isSpeakerTask(task) && !hasSpeakers && (
                    <button
                      onClick={() => findSpeakers(task)}
                      disabled={findingFor === task.id}
                      className="text-[11px] bg-violet-600 text-white px-2 py-0.5 rounded-full font-medium hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {findingFor === task.id ? 'Finding...' : '✦ Find speakers'}
                    </button>
                  )}
                  {task.starterContent && (
                    <button
                      onClick={() => setExpanded(expanded === task.id ? null : task.id)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-medium"
                    >
                      {expanded === task.id ? 'Hide' : 'Starter ↓'}
                    </button>
                  )}
                </div>
              </div>

              {expanded === task.id && task.starterContent && (
                <pre className="mt-3 rounded-md bg-white border border-zinc-100 p-3 text-[11px] text-zinc-600 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {task.starterContent}
                </pre>
              )}

              {findingFor === task.id && (
                <div className="mt-3 text-[11px] text-violet-600 italic flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 bg-violet-500 rounded-full animate-bounce [animation-delay:300ms]" />
                  <span className="ml-1">Searching the web for speakers...</span>
                </div>
              )}

              {hasSpeakers && taskSpeakers.map((s, i) => (
                <SpeakerCard key={i} speaker={s} />
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
