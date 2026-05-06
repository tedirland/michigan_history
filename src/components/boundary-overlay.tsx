"use client";

/**
 * Renders the Michigan state boundary as a GeoJSON overlay on the active
 * Google map. Uses the Data layer so we can style it once at mount.
 */

import { useMap } from "@vis.gl/react-google-maps";
import { useEffect } from "react";

import { MICHIGAN_OUTLINE } from "@/lib/michigan-outline";

export function BoundaryOverlay() {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const layer = new google.maps.Data({ map });
    layer.addGeoJson(MICHIGAN_OUTLINE as object);
    layer.setStyle({
      fillColor: "#c9bfa3",
      fillOpacity: 0.08,
      strokeColor: "#8c7a52",
      strokeOpacity: 0.6,
      strokeWeight: 1.2,
      clickable: false,
    });
    return () => {
      layer.setMap(null);
    };
  }, [map]);

  return null;
}
