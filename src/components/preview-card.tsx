"use client";

/**
 * Preview card rendered when a pin is clicked (PRD §5.1).
 * Anchored near the pin on desktop, rendered as a bottom sheet on mobile via
 * the wrapping container in `map-view.tsx`.
 *
 * Contents per PRD: portrait thumb, title, narrator, era badge, place name,
 * one-sentence summary, Read/Listen CTA linking to `/story/:id`.
 */

import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";


import { EraBadge } from "./era-badge";
import { cn } from "@/lib/utils";
import type { Story } from "@/lib/types";

export interface PreviewCardProps {
  story: Story;
  onClose: () => void;
  className?: string;
  href: string;
}

export function PreviewCard({ story, onClose, className, href }: PreviewCardProps) {
  const hasAudio = Boolean(story.audioUrl);
  const cta = hasAudio ? "Read or listen" : "Read";
  return (
    <div
      className={cn(
        "pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg border border-rule bg-paper shadow-[0_12px_40px_-12px_rgba(31,29,26,0.35)]",
        className,
      )}
      role="dialog"
      aria-label={`Preview: ${story.title}`}
    >
      <div className="flex items-start gap-3 p-3">
        {story.narrator.portraitUrl ? (
          <Image
            src={story.narrator.portraitUrl}
            alt={`Portrait of ${story.narrator.name}`}
            width={64}
            height={64}
            className="h-16 w-16 flex-none rounded-md object-cover"
          />
        ) : (
          <div className="h-16 w-16 flex-none rounded-md bg-rule" aria-hidden />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="truncate font-serif text-lg leading-tight text-ink">
              {story.title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="-m-1 rounded p-1 text-ink-muted hover:bg-rule/60 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              aria-label="Close preview"
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-0.5 truncate font-sans text-xs text-ink-muted">
            {story.narrator.name}
            {story.narrator.birthYear ? ` \u00b7 b. ${story.narrator.birthYear}` : ""}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <EraBadge era={story.era} />
            <span className="truncate font-sans text-xs text-ink-muted">
              {story.location.placeName}
            </span>
          </div>
        </div>
      </div>
      <p className="px-3 pb-3 font-sans text-sm leading-snug text-ink">
        {firstSentence(story.summary)}
      </p>
      <Link
        href={href}
        className="block w-full bg-accent px-3 py-2.5 text-center font-sans text-sm font-medium text-paper transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {cta}
      </Link>
    </div>
  );
}

/** Return the first sentence of a short summary, best-effort. */
function firstSentence(text: string): string {
  const m = text.match(/^[^.!?]*[.!?]/);
  return (m?.[0] ?? text).trim();
}
