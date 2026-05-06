/**
 * SVG builder for story map pins.
 *
 * The pin is a circle with a small bottom notch, colored by the story's
 * dominant theme. Serialized as a data URI so Google Maps can consume it as
 * a Marker icon without extra fetches.
 */

import { THEME_COLOR_TOKEN } from "@/lib/taxonomy";
import type { Theme } from "@/lib/types";

const PAPER = "#f7f4ee";

/** Pin intrinsic dimensions in SVG units. Width/height tuned to read at z7. */
export const PIN_WIDTH = 28;
export const PIN_HEIGHT = 34;
/** Anchor point (tip of the notch) in pixel coordinates for Google Maps. */
export const PIN_ANCHOR = { x: PIN_WIDTH / 2, y: PIN_HEIGHT };

/**
 * Resolve a theme's color token to a concrete hex. Runs on the server at
 * marker-render time where CSS custom properties aren't resolvable, so we
 * maintain a parallel lookup of raw hex values to mirror `globals.css`.
 */
const THEME_HEX: Record<string, string> = {
  "--theme-labor": "#8b5a2b",
  "--theme-immigration": "#3d6b6f",
  "--theme-civil-rights": "#9c3a2e",
  "--theme-military": "#4a5240",
  "--theme-environment": "#5e7a3a",
  "--theme-religion": "#6b4e8a",
  "--theme-arts": "#b5822a",
  "--theme-sports": "#2f6aa0",
  "--theme-education": "#3a5a7a",
  "--theme-family": "#c26a70",
  "--theme-crime": "#3a3a40",
  "--theme-disaster": "#7a2e2e",
};

export function themeHex(theme: Theme): string {
  const token = THEME_COLOR_TOKEN[theme];
  return THEME_HEX[token] ?? "#444";
}

/**
 * Render the pin SVG for a theme. `scale` > 1 nudges the hover animation; the
 * viewBox stays fixed so the pin visually grows without re-anchoring.
 */
export function pinSvg(theme: Theme, opts: { scale?: number; shadow?: boolean } = {}): string {
  const fill = themeHex(theme);
  const scale = opts.scale ?? 1;
  const shadow = opts.shadow ?? false;
  const w = PIN_WIDTH;
  const h = PIN_HEIGHT;
  const cx = w / 2;
  const cy = 13;
  const r = 10;
  const notchY = h - 1;
  // Circle body + triangular notch pointing down to the tip.
  const shadowLayer = shadow
    ? `<ellipse cx="${cx}" cy="${h - 1}" rx="${r * 0.8}" ry="2.2" fill="rgba(0,0,0,0.25)"/>`
    : "";
  const body = `
    <g transform="translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})">
      <path d="M ${cx - 3.5} ${cy + r - 1} L ${cx} ${notchY} L ${cx + 3.5} ${cy + r - 1} Z" fill="${fill}"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${PAPER}" stroke-width="2"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="${PAPER}" opacity="0.25"/>
    </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${shadowLayer}${body}</svg>`;
}

/** Turn an SVG string into a `data:` URL consumable by Google Maps icon.url. */
export function pinSvgDataUrl(theme: Theme, opts?: { scale?: number; shadow?: boolean }): string {
  const svg = pinSvg(theme, opts);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Cluster marker SVG — a larger circular mark in accent color with a count
 * glyph. Rendered by the markerclusterer callback.
 */
export function clusterSvgDataUrl(count: number): string {
  const size = count > 50 ? 52 : count > 10 ? 44 : 36;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="#c2541b" stroke="#f7f4ee" stroke-width="2"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
