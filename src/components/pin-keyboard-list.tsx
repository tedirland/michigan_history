"use client";

/**
 * Visually-hidden (but focusable) keyboard-driven list of pins.
 * Lets tab-users step through every visible story without having to hit the
 * map canvas (PRD §8 accessibility). Arrow Up/Down move within the list,
 * Enter opens the story.
 */

import { useRef } from "react";
import type { Story } from "@/lib/types";

export interface PinKeyboardListProps {
  stories: Story[];
  onFocus: (story: Story) => void;
  onOpen: (story: Story) => void;
}

export function PinKeyboardList({
  stories,
  onFocus,
  onOpen,
}: PinKeyboardListProps) {
  // Sorted north-to-south so the tab order is geographically intuitive.
  const sorted = [...stories].sort((a, b) => b.location.lat - a.location.lat);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  return (
    <ul className="sr-only" aria-label="Story pins (use arrow keys to navigate)">
      {sorted.map((story, i) => (
        <li key={story.id}>
          <button
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            onFocus={() => onFocus(story)}
            onClick={() => onOpen(story)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                refs.current[Math.min(i + 1, sorted.length - 1)]?.focus();
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                refs.current[Math.max(i - 1, 0)]?.focus();
              } else if (e.key === "Enter") {
                e.preventDefault();
                onOpen(story);
              }
            }}
          >
            {story.title} — {story.location.placeName}
          </button>
        </li>
      ))}
    </ul>
  );
}
