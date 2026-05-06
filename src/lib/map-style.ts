/**
 * Muted, paper-map Google Maps style.
 *
 * Strategy (PRD §5.1):
 *   - Hide POI, transit, business labels globally.
 *   - Keep administrative labels (state/county/city) visible.
 *   - Desaturate land greens, mute water blues so story pins pop.
 *
 * Applied via the `styles` prop on the <Map> element. Legacy map styles still
 * work alongside AdvancedMarker as long as we do not set `mapId` (custom
 * `mapId` styles would override these). Post-MVP we can migrate to cloud
 * styling but this keeps the MVP self-contained.
 */

/** Google Maps legacy style array type. Avoids a direct google.maps reference. */
type MapStyleElement = {
  featureType?: string;
  elementType?: string;
  stylers: Array<Record<string, string | number>>;
};

export const MAP_STYLE: MapStyleElement[] = [
  { elementType: "geometry", stylers: [{ color: "#eee7d6" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#5a544b" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#f7f4ee" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#e8dfc8" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#ddd1b2" }] },
  { featureType: "landscape.natural", stylers: [{ color: "#e6e1cc" }] },
  { featureType: "landscape.man_made", stylers: [{ visibility: "off" }] },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#c9bfa3" }],
  },
  {
    featureType: "administrative.locality",
    elementType: "labels.text.fill",
    stylers: [{ color: "#3a3a35" }],
  },
  {
    featureType: "administrative.province",
    elementType: "labels.text.fill",
    stylers: [{ color: "#2a2a25" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#b9cfd6" }],
  },
  {
    featureType: "water",
    elementType: "labels.text.fill",
    stylers: [{ color: "#4a6a75" }],
  },
];
