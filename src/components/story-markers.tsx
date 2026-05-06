"use client";

/**
 * Renders story pins + marker clusterer on a `@vis.gl/react-google-maps` map.
 * Kept in its own client component so the map container can be rendered with
 * a dynamic import without pulling the clusterer into the scaffold chunk.
 *
 * PRD §5.1:
 *   - Custom SVG circular-with-notch pins, colored by dominant theme
 *     (story's first theme).
 *   - Cluster at ~8 pins per viewport — default algorithm is fine for the
 *     ~30-pin corpus; we expose `maxZoom` so pins don't aggregate once the
 *     user is reading in detail.
 *   - Hover scale 1.15x + shadow (desktop only; no-op on touch).
 *   - Cluster click zooms in (open-question #3 resolved in PRD).
 */

import { MarkerClusterer } from "@googlemaps/markerclusterer";
import { useMap } from "@vis.gl/react-google-maps";
import { useEffect, useMemo, useRef } from "react";

import {
  PIN_ANCHOR,
  PIN_HEIGHT,
  PIN_WIDTH,
  clusterSvgDataUrl,
  pinSvgDataUrl,
} from "./pin-svg";
import type { Story } from "@/lib/types";

export interface StoryMarkersProps {
  stories: Story[];
  selectedId: string | null;
  onPinClick: (story: Story) => void;
}

export function StoryMarkers({ stories, selectedId, onPinClick }: StoryMarkersProps) {
  const map = useMap();
  const clustererRef = useRef<MarkerClusterer | null>(null);
  const markersRef = useRef<Map<string, google.maps.Marker>>(new Map());

  const icons = useMemo(() => {
    const out = new Map<string, string>();
    for (const s of stories) {
      const t = s.themes[0];
      if (t && !out.has(t)) out.set(t, pinSvgDataUrl(t));
    }
    return out;
  }, [stories]);

  // Build / rebuild markers whenever the set of visible stories changes.
  useEffect(() => {
    if (!map) return;

    // Clear previous render.
    clustererRef.current?.clearMarkers();
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current.clear();

    const fresh = stories.map((story) => {
      const theme = story.themes[0];
      const iconUrl = theme ? icons.get(theme) ?? pinSvgDataUrl(theme) : "";
      const marker = new google.maps.Marker({
        position: { lat: story.location.lat, lng: story.location.lng },
        title: story.title,
        icon: {
          url: iconUrl,
          scaledSize: new google.maps.Size(PIN_WIDTH, PIN_HEIGHT),
          anchor: new google.maps.Point(PIN_ANCHOR.x, PIN_ANCHOR.y),
        },
      });
      marker.addListener("click", () => onPinClick(story));
      // Desktop hover: scale 1.15x + shadow.
      marker.addListener("mouseover", () => {
        if (!theme) return;
        marker.setIcon({
          url: pinSvgDataUrl(theme, { scale: 1.15, shadow: true }),
          scaledSize: new google.maps.Size(PIN_WIDTH, PIN_HEIGHT),
          anchor: new google.maps.Point(PIN_ANCHOR.x, PIN_ANCHOR.y),
        });
      });
      marker.addListener("mouseout", () => {
        if (!theme) return;
        marker.setIcon({
          url: icons.get(theme) ?? pinSvgDataUrl(theme),
          scaledSize: new google.maps.Size(PIN_WIDTH, PIN_HEIGHT),
          anchor: new google.maps.Point(PIN_ANCHOR.x, PIN_ANCHOR.y),
        });
      });
      markersRef.current.set(story.id, marker);
      return marker;
    });

    clustererRef.current = new MarkerClusterer({
      map,
      markers: fresh,
      renderer: {
        render: ({ count, position }) => {
          const url = clusterSvgDataUrl(count);
          const size = count > 50 ? 52 : count > 10 ? 44 : 36;
          return new google.maps.Marker({
            position,
            icon: {
              url,
              scaledSize: new google.maps.Size(size, size),
              anchor: new google.maps.Point(size / 2, size / 2),
            },
            label: {
              text: String(count),
              color: "#f7f4ee",
              fontFamily: "Inter, system-ui, sans-serif",
              fontSize: "12px",
              fontWeight: "600",
            },
            zIndex: 1000 + count,
          });
        },
      },
    });

    return () => {
      clustererRef.current?.clearMarkers();
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current.clear();
    };
  }, [map, stories, icons, onPinClick]);

  // Highlight the selected pin by nudging it to the top.
  useEffect(() => {
    if (!selectedId) return;
    const m = markersRef.current.get(selectedId);
    if (m) m.setZIndex(9999);
  }, [selectedId]);

  return null;
}
