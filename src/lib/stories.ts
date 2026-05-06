/**
 * Read-side access to the seeded story corpus.
 *
 * Stories are shipped as a static JSON file at `seed/stories.json`. Loading is
 * done synchronously via a dynamic-safe import so server components can call
 * `getStoryById` without plumbing data fetchers. Swap for a real data source
 * post-MVP; public API here is stable.
 */

import rawStories from "../../seed/stories.json";
import type { Story } from "./types";

const STORIES = rawStories as Story[];

/** Return every story in seed order. */
export function getAllStories(): Story[] {
  return STORIES;
}

/** Look up a single story by id. Returns `null` if unknown. */
export function getStoryById(id: string): Story | null {
  return STORIES.find((story) => story.id === id) ?? null;
}

/** Return every story id — useful for `generateStaticParams`. */
export function getAllStoryIds(): string[] {
  return STORIES.map((story) => story.id);
}
