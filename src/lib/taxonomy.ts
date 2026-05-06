/**
 * Runtime arrays mirroring the literal-union taxonomy types in `types.ts`.
 * Use these to render filter UIs and validate seed data. Keep order stable —
 * it is the presentation order in filter panels.
 */

import type { Community, Era, EventType, Theme } from "./types";

export const ERAS: readonly Era[] = [
  "Pre-1900",
  "1900s-1910s",
  "1920s-1930s",
  "1940s-1950s",
  "1960s-1970s",
  "1980s-1990s",
  "2000s-present",
] as const;

export const THEMES: readonly Theme[] = [
  "Labor & Industry",
  "Immigration & Migration",
  "Civil Rights",
  "Military & War",
  "Environment & Land",
  "Religion & Faith",
  "Arts & Music",
  "Sports & Recreation",
  "Education",
  "Family & Domestic Life",
  "Crime & Justice",
  "Disaster & Tragedy",
] as const;

export const COMMUNITIES: readonly Community[] = [
  "Indigenous / Anishinaabe",
  "Black / African American",
  "Polish American",
  "Finnish American",
  "Dutch American",
  "Arab American",
  "Mexican American",
  "LGBTQ+",
  "Jewish",
  "Deaf community",
  "Appalachian migrants",
  "Other",
] as const;

export const EVENT_TYPES: readonly EventType[] = [
  "Strike or labor action",
  "Natural disaster",
  "Political event",
  "Cultural celebration",
  "Personal milestone",
  "Wartime experience",
  "Workplace experience",
  "Community tradition",
  "Disaster or accident",
  "Everyday life",
] as const;

/**
 * Per-theme pin color token keys — resolved at render time against the
 * Tailwind theme tokens defined in `globals.css`. One hue per theme, pulled
 * from a restrained "field guide" palette (PRD §6).
 */
export const THEME_COLOR_TOKEN: Record<Theme, string> = {
  "Labor & Industry": "--theme-labor",
  "Immigration & Migration": "--theme-immigration",
  "Civil Rights": "--theme-civil-rights",
  "Military & War": "--theme-military",
  "Environment & Land": "--theme-environment",
  "Religion & Faith": "--theme-religion",
  "Arts & Music": "--theme-arts",
  "Sports & Recreation": "--theme-sports",
  Education: "--theme-education",
  "Family & Domestic Life": "--theme-family",
  "Crime & Justice": "--theme-crime",
  "Disaster & Tragedy": "--theme-disaster",
};
