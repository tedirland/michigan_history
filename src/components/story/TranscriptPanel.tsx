"use client";

/**
 * Collapsible transcript panel. Uses the native <details> element so it works
 * without JS and gets correct semantics + keyboard support for free.
 */

import { ChevronDown } from "lucide-react";

interface TranscriptPanelProps {
  transcript: string;
}

export function TranscriptPanel({ transcript }: TranscriptPanelProps) {
  return (
    <details className="group rounded-lg border border-rule bg-paper/40 open:bg-paper/70">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 font-sans text-sm text-ink">
        <span>Read transcript</span>
        <ChevronDown
          className="h-4 w-4 text-ink-muted transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="border-t border-rule px-4 py-4 font-serif text-sm leading-relaxed text-ink">
        {transcript.split(/\n{2,}/).map((p, i) => (
          <p key={i} className={i === 0 ? "" : "mt-4"}>
            {p}
          </p>
        ))}
      </div>
    </details>
  );
}
