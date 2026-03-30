"use client";

import { useState } from "react";

interface Speaker {
  name: string;
  role: string;
  profileUrl?: string;
  whyAGoodFit: string;
  draftEmail: string;
}

export default function SpeakerResults({ speakers }: { speakers: Speaker[] }) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  async function copyEmail(i: number, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="mt-4">
      <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-wide mb-3">
        Suggested Speakers ({speakers.length})
      </h3>
      <div className="space-y-3">
        {speakers.map((speaker, i) => (
          <div
            key={i}
            className="rounded-lg border border-zinc-200 bg-white p-4"
          >
            <div className="flex items-start justify-between gap-2 mb-1">
              <div>
                <p className="text-sm font-semibold text-zinc-900">
                  {speaker.name}
                </p>
                <p className="text-xs text-zinc-500">{speaker.role}</p>
              </div>
              {speaker.profileUrl && (
                <a
                  href={speaker.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 text-[11px] text-blue-600 hover:underline"
                >
                  Profile ↗
                </a>
              )}
            </div>

            <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
              {speaker.whyAGoodFit}
            </p>

            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={() => setExpanded(expanded === i ? null : i)}
                className="text-[11px] text-zinc-500 hover:text-zinc-800 font-medium"
              >
                {expanded === i ? "Hide email ↑" : "View draft email ↓"}
              </button>
              <button
                onClick={() => copyEmail(i, speaker.draftEmail)}
                className="text-[11px] text-blue-600 hover:text-blue-800 font-medium"
              >
                {copied === i ? "Copied!" : "Copy email"}
              </button>
            </div>

            {expanded === i && (
              <pre className="mt-3 rounded-md bg-zinc-50 border border-zinc-100 p-3 text-[11px] text-zinc-700 whitespace-pre-wrap leading-relaxed">
                {speaker.draftEmail}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
