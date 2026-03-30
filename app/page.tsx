"use client";

import { useCallback, useState } from "react";
import Chat from "@/components/Chat";
import EventPanel from "@/components/EventPanel";
import TaskPanel from "@/components/TaskPanel";

interface Event {
  id: string;
  title: string;
  tagline: string;
  description: string;
  format: "in-person" | "virtual" | "hybrid";
  targetAudience: string;
  suggestedDate: string;
  location?: string;
  whyThisWorks: string;
}

interface Task {
  id: string;
  eventId: string;
  title: string;
  priority: "high" | "medium" | "low";
  dueOffset: string;
  status: "todo" | "in-progress" | "done" | "blocked";
  starterContent: string | null;
}

interface Speaker {
  taskId: string;
  name: string;
  role: string;
  profileUrl?: string;
  whyAGoodFit: string;
  draftEmail: string;
  emailAddress?: string;
}

async function fetchData() {
  const res = await fetch("/api/data");
  return res.json() as Promise<{
    event: Event | null;
    tasks: Task[];
    speakers: Speaker[];
  }>;
}

export default function Home() {
  const [event, setEvent] = useState<Event | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [speakers, setSpeakers] = useState<Speaker[]>([]);

  const handleStatusChange = useCallback(async (status: string) => {
    if (status !== "ready") return;
    const data = await fetchData();
    if (data.event) setEvent(data.event);
    if (data.tasks.length > 0) setTasks(data.tasks);
    if (data.speakers.length > 0) setSpeakers(data.speakers);
  }, []);

  return (
    <div className="flex h-screen bg-zinc-50 font-sans">
      {/* Left: Chat */}
      <div className="flex flex-col w-[60%] border-r border-zinc-200 bg-white">
        <div className="px-6 py-4 border-b border-zinc-100">
          <h1 className="text-base font-semibold text-zinc-900">
            Event Planner
          </h1>
          <p className="text-xs text-zinc-400">status: wip</p>
        </div>
        <div className="flex-1 overflow-hidden">
          <Chat onStatusChange={handleStatusChange} />
        </div>
      </div>

      {/* Right: Event + Tasks */}
      <div className="flex flex-col w-[40%] overflow-y-auto px-6 py-6">
        <div className="flex justify-end mb-3">
          <button
            onClick={async () => {
              const data = await fetchData();
              if (data.event) setEvent(data.event);
              if (data.tasks.length > 0) setTasks(data.tasks);
              if (data.speakers.length > 0) setSpeakers(data.speakers);
            }}
            className="text-xs text-zinc-400 hover:text-zinc-700 flex items-center gap-1"
          >
            ↻ Refresh
          </button>
        </div>
        {!event ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-zinc-300">
            <div className="text-5xl mb-4">📅</div>
            <p className="text-sm font-medium text-zinc-400">
              Your event will appear here
            </p>
            <p className="text-xs text-zinc-300 mt-1">
              Start a conversation to get going
            </p>
          </div>
        ) : (
          <>
            <EventPanel event={event} />
            {tasks.length > 0 && (
              <TaskPanel
                tasks={tasks}
                speakers={speakers}
                onSpeakersFound={(newSpeakers) =>
                  setSpeakers((prev) => [...prev, ...newSpeakers])
                }
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
