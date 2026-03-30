'use client'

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

const formatBadge: Record<string, string> = {
  'in-person': 'bg-emerald-100 text-emerald-800',
  virtual: 'bg-blue-100 text-blue-800',
  hybrid: 'bg-purple-100 text-purple-800',
}

export default function EventPanel({ event }: { event: Event }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-3">
        <h2 className="text-xl font-bold text-zinc-900 leading-tight">{event.title}</h2>
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${formatBadge[event.format]}`}>
          {event.format}
        </span>
      </div>

      <p className="text-sm font-medium text-zinc-500 mb-4 italic">{event.tagline}</p>

      <p className="text-sm text-zinc-700 leading-relaxed mb-5">{event.description}</p>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg bg-zinc-50 px-3 py-2">
          <span className="block text-zinc-400 mb-0.5">Audience</span>
          <span className="text-zinc-700 font-medium">{event.targetAudience}</span>
        </div>
        <div className="rounded-lg bg-zinc-50 px-3 py-2">
          <span className="block text-zinc-400 mb-0.5">When</span>
          <span className="text-zinc-700 font-medium">{event.suggestedDate}</span>
        </div>
        {event.location && (
          <div className="rounded-lg bg-zinc-50 px-3 py-2 col-span-2">
            <span className="block text-zinc-400 mb-0.5">Location</span>
            <span className="text-zinc-700 font-medium">{event.location}</span>
          </div>
        )}
      </div>

      <div className="mt-4 rounded-lg bg-amber-50 border border-amber-100 px-3 py-2">
        <span className="block text-xs text-amber-600 font-medium mb-0.5">Why this works</span>
        <span className="text-xs text-amber-800">{event.whyThisWorks}</span>
      </div>
    </div>
  )
}
