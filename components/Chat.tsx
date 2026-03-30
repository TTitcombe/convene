'use client'

import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { useEffect, useRef, useState } from 'react'

interface ToolResult {
  toolName: string
  result: unknown
}

interface Props {
  onToolResult: (result: ToolResult) => void
}

export default function Chat({ onToolResult }: Props) {
  const [input, setInput] = useState('')
  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  })

  const isLoading = status === 'streaming' || status === 'submitted'
  const bottomRef = useRef<HTMLDivElement>(null)

  // Detect tool results in assistant messages and bubble them up
  useEffect(() => {
    for (const msg of messages) {
      if (msg.role !== 'assistant' || !msg.parts) continue
      for (const part of msg.parts) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const p = part as any
        if (p.type?.startsWith('tool-') && p.state === 'output' && p.toolName && p.output != null) {
          onToolResult({ toolName: p.toolName, result: p.output })
        }
      }
    }
  }, [messages, onToolResult])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim() || isLoading) return
    sendMessage({ text: input })
    setInput('')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-zinc-400 text-sm mt-16">
            <p className="text-2xl mb-3">🎪</p>
            <p className="font-medium text-zinc-600 mb-1">Plan your next tech event</p>
            <p>Tell me about your community and what kind of event you have in mind.</p>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id}>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {(msg.parts as any[])?.map((part: any, i: number) => {
              if (part.type === 'text' && part.text) {
                return (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-zinc-900 text-white rounded-br-sm'
                          : 'bg-white border border-zinc-200 text-zinc-800 rounded-bl-sm shadow-sm'
                      }`}
                    >
                      {part.text}
                    </div>
                  </div>
                )
              }

              if (part.type?.startsWith('tool-') && part.toolName) {
                const { toolName, state } = part
                const labelMap: Record<string, string> = {
                  create_event: '📋 Creating your event...',
                  generate_tasks: '✅ Generating task list...',
                  update_task: '✏️ Updating task...',
                }
                const label = labelMap[toolName]

                if (!label) {
                  return state === 'input-streaming' || state === 'input' ? (
                    <div key={i} className="flex justify-start">
                      <div className="text-xs text-zinc-400 italic px-1">
                        🌐 Scanning Luma for trending events...
                      </div>
                    </div>
                  ) : null
                }

                return (
                  <div key={i} className="flex justify-start">
                    <div className="text-xs text-zinc-400 italic px-1">
                      {state === 'output' ? label.replace('...', ' ✓') : label}
                    </div>
                  </div>
                )
              }

              return null
            })}
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white border border-zinc-200 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-sm">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-zinc-200 bg-white px-4 py-3">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tell me about your community..."
            className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  )
}
