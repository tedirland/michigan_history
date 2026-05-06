/**
 * Hand-simplified Michigan state boundary as a GeoJSON MultiPolygon.
 *
 * This is a deliberately low-fidelity outline — enough to anchor the map frame
 * as a "this is Michigan" silhouette per PRD §5.1. It is not for geographic
 * analysis; do not use it to point-in-polygon any coordinate.
 *
 * Two polygons: the Lower Peninsula and the Upper Peninsula. Coordinates are
 * `[lng, lat]` tuples, GeoJSON order. Kept inline to avoid an extra network
 * round-trip on the map view.
 */

import type { GeoJSON } from "./types-geo";

/** Lower Peninsula silhouette (rough). */
const LOWER: Array<[number, number]> = [
  [-84.8, 45.85],
  [-84.1, 45.75],
  [-83.5, 45.35],
  [-83.4, 45.0],
  [-83.2, 44.6],
  [-83.3, 44.3],
  [-83.5, 44.05],
  [-83.45, 43.75],
  [-82.9, 43.8],
  [-82.55, 43.5],
  [-82.4, 43.1],
  [-82.45, 42.75],
  [-82.8, 42.35],
  [-83.1, 42.05],
  [-83.45, 41.75],
  [-84.8, 41.76],
  [-86.2, 41.76],
  [-86.7, 42.15],
  [-86.5, 42.8],
  [-86.25, 43.5],
  [-86.4, 44.1],
  [-86.25, 44.75],
  [-85.6, 45.15],
  [-85.0, 45.35],
  [-84.95, 45.7],
  [-84.8, 45.85],
];

/** Upper Peninsula silhouette (rough). */
const UPPER: Array<[number, number]> = [
  [-90.4, 46.6],
  [-89.5, 46.75],
  [-88.7, 47.0],
  [-88.1, 47.45],
  [-87.6, 47.4],
  [-87.4, 47.1],
  [-86.9, 46.9],
  [-86.0, 46.7],
  [-85.0, 46.75],
  [-84.45, 46.5],
  [-84.1, 46.25],
  [-83.9, 46.0],
  [-84.3, 45.9],
  [-84.8, 45.95],
  [-85.6, 46.0],
  [-86.5, 45.9],
  [-87.5, 45.75],
  [-87.8, 45.55],
  [-88.1, 45.8],
  [-88.7, 46.0],
  [-89.4, 46.15],
  [-90.0, 46.35],
  [-90.4, 46.6],
];

export const MICHIGAN_OUTLINE: GeoJSON.FeatureCollection = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Michigan" },
      geometry: {
        type: "MultiPolygon",
        coordinates: [[LOWER], [UPPER]],
      },
    },
  ],
};
