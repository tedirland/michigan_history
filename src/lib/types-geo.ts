/**
 * Minimal GeoJSON type subset used by the map boundary overlay. Avoids pulling
 * in the full `@types/geojson` dep for one shape.
 */

export namespace GeoJSON {
  export interface FeatureCollection {
    type: "FeatureCollection";
    features: Feature[];
  }

  export interface Feature {
    type: "Feature";
    properties: Record<string, unknown>;
    geometry: MultiPolygon | Polygon;
  }

  export interface Polygon {
    type: "Polygon";
    coordinates: Array<Array<[number, number]>>;
  }

  export interface MultiPolygon {
    type: "MultiPolygon";
    coordinates: Array<Array<Array<[number, number]>>>;
  }
}
