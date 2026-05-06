/**
 * URL search-param schema shared by the map view and the story detail view.
 *
 * The map owns the authoritative read of these params — this module is the
 * single source of truth for (1) slugging taxonomy values, (2) building the
 * param string for back-to-map links, and (3) building chip-click links that
 * jump into the map filtered by a single tag.
 *
 * Schema (confirmed with `map`):
 *   era       — single value, slugged Era  (e.g. `1960s-1970s`)
 *   theme     — comma-separated slugged Theme values
 *   community — comma-separated slugged Community values
 *   event     — comma-separated slugged EventType values
 *   q         — free text search
 *   v         — viewport as `lat,lng,zoom`
 */

import {
  COMMUNITIES,
  ERAS,
  EVENT_TYPES,
  THEMES,
} from "./taxonomy";
import type { Community, Era, EventType, Story, Theme } from "./types";

/** Slugify a taxonomy label: lowercase, strip `&`, non-alphanumerics → hyphen. */
export function slugifyTag(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Filter dimension names mirrored in the URL. */
export type FilterKey = "era" | "theme" | "community" | "event";

/** Build a search string that opens the map filtered by a single tag. */
export function chipHref(key: FilterKey, label: string): string {
  const params = new URLSearchParams();
  params.set(key, slugifyTag(label));
  return `/?${params.toString()}`;
}

/** Type helper — literal unions accepted by chip builders. */
export type ChipValue = Era | Theme | Community | EventType;

/**
 * Decoded, typed filter selection. Empty arrays / `null` mean "no constraint".
 * Mirrors the URL schema above but gives the map a strongly-typed handle.
 */
export interface FilterSelection {
  era: Era | null;
  themes: Theme[];
  communities: Community[];
  eventTypes: EventType[];
}

export const EMPTY_SELECTION: FilterSelection = {
  era: null,
  themes: [],
  communities: [],
  eventTypes: [],
};

function indexBySlug<T extends string>(values: readonly T[]): Map<string, T> {
  const m = new Map<string, T>();
  for (const v of values) m.set(slugifyTag(v), v);
  return m;
}

const ERA_INDEX = indexBySlug(ERAS);
const THEME_INDEX = indexBySlug(THEMES);
const COMMUNITY_INDEX = indexBySlug(COMMUNITIES);
const EVENT_INDEX = indexBySlug(EVENT_TYPES);

/**
 * Decode a URLSearchParams snapshot into a typed FilterSelection. Unknown or
 * malformed slugs are silently dropped — URL-robustness over strictness.
 */
export function selectionFromSearchParams(params: {
  get(name: string): string | null;
}): FilterSelection {
  const multi = (key: string): string[] =>
    (params.get(key) ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

  const eraSlug = params.get("era");
  const era = eraSlug ? ERA_INDEX.get(eraSlug) ?? null : null;
  const themes = multi("theme")
    .map((s) => THEME_INDEX.get(s))
    .filter((t): t is Theme => Boolean(t));
  const communities = multi("community")
    .map((s) => COMMUNITY_INDEX.get(s))
    .filter((c): c is Community => Boolean(c));
  const eventTypes = multi("event")
    .map((s) => EVENT_INDEX.get(s))
    .filter((e): e is EventType => Boolean(e));
  return { era, themes, communities, eventTypes };
}

/** Encode a FilterSelection into a URLSearchParams snapshot. */
export function selectionToSearchParams(f: FilterSelection): URLSearchParams {
  const p = new URLSearchParams();
  if (f.era) p.set("era", slugifyTag(f.era));
  if (f.themes.length > 0) p.set("theme", f.themes.map(slugifyTag).join(","));
  if (f.communities.length > 0) {
    p.set("community", f.communities.map(slugifyTag).join(","));
  }
  if (f.eventTypes.length > 0) {
    p.set("event", f.eventTypes.map(slugifyTag).join(","));
  }
  return p;
}

/** True if any filter group is populated. */
export function hasActiveSelection(f: FilterSelection): boolean {
  return (
    f.era !== null ||
    f.themes.length > 0 ||
    f.communities.length > 0 ||
    f.eventTypes.length > 0
  );
}

/**
 * Apply the PRD §5.1 match rule — within-group OR, across-group AND.
 * era matches (or any) AND any selected theme matches (or no themes selected)
 * AND any selected community (or none) AND any selected eventType (or none).
 */
export function matchesSelection(story: Story, f: FilterSelection): boolean {
  if (f.era !== null && story.era !== f.era) return false;
  if (f.themes.length > 0 && !story.themes.some((t) => f.themes.includes(t))) {
    return false;
  }
  if (
    f.communities.length > 0 &&
    !story.communities.some((c) => f.communities.includes(c))
  ) {
    return false;
  }
  if (
    f.eventTypes.length > 0 &&
    !story.eventTypes.some((e) => f.eventTypes.includes(e))
  ) {
    return false;
  }
  return true;
}
