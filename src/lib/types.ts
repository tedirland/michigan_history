/**
 * Core domain types for the State History Map MVP.
 *
 * Taxonomy values are closed vocabularies per PRD §4.2 — new values require a
 * content decision, not a user input. Keep literal unions in sync with
 * `taxonomy.ts` which exports the runtime arrays used for filter UIs and
 * validation.
 */

/** Decade-level era bucket. Single-select on the filter panel. */
export type Era =
  | "Pre-1900"
  | "1900s-1910s"
  | "1920s-1930s"
  | "1940s-1950s"
  | "1960s-1970s"
  | "1980s-1990s"
  | "2000s-present";

/** Thematic tag. Multi-select. Drives pin color per PRD §6. */
export type Theme =
  | "Labor & Industry"
  | "Immigration & Migration"
  | "Civil Rights"
  | "Military & War"
  | "Environment & Land"
  | "Religion & Faith"
  | "Arts & Music"
  | "Sports & Recreation"
  | "Education"
  | "Family & Domestic Life"
  | "Crime & Justice"
  | "Disaster & Tragedy";

/** Community / identity tag. Multi-select. Michigan-specific per PRD §4.2. */
export type Community =
  | "Indigenous / Anishinaabe"
  | "Black / African American"
  | "Polish American"
  | "Finnish American"
  | "Dutch American"
  | "Arab American"
  | "Mexican American"
  | "LGBTQ+"
  | "Jewish"
  | "Deaf community"
  | "Appalachian migrants"
  | "Other";

/** Event-type tag. Multi-select. */
export type EventType =
  | "Strike or labor action"
  | "Natural disaster"
  | "Political event"
  | "Cultural celebration"
  | "Personal milestone"
  | "Wartime experience"
  | "Workplace experience"
  | "Community tradition"
  | "Disaster or accident"
  | "Everyday life";

/** Narrator metadata bundled on every Story. */
export interface Narrator {
  name: string;
  birthYear?: number;
  portraitUrl?: string;
}

/** Geographic placement of the story on the map. */
export interface StoryLocation {
  lat: number;
  lng: number;
  placeName: string;
}

/** Inline or pull-aside photo attached to a story body. */
export interface Photo {
  url: string;
  caption: string;
  credit: string;
}

/**
 * A single first-person account pinned to a location on the map.
 * Shape matches PRD §4.1 plus the transcript field resolved in §9 open-question #1.
 */
export interface Story {
  id: string;
  title: string;
  narrator: Narrator;
  location: StoryLocation;
  era: Era;
  themes: Theme[];
  communities: Community[];
  eventTypes: EventType[];
  summary: string;
  bodyText: string;
  audioUrl?: string;
  audioDurationSec?: number;
  transcript?: string;
  photos: Photo[];
  recordedDate: string;
  sourceAttribution?: string;
}
