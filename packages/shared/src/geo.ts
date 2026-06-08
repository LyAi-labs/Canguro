/** Utilidades geográficas puras (la búsqueda real usa PostGIS en la BD). */

export interface LatLng {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_M = 6_371_000;
const toRad = (d: number) => (d * Math.PI) / 180;

/** Distancia Haversine en metros. */
export function haversine(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(h));
}

/**
 * Difumina un punto a la rejilla de `gridMeters` (privacidad del mapa).
 * Reproduce ST_SnapToGrid del lado cliente para previsualización.
 */
export function blurToGrid(point: LatLng, gridMeters = 400): LatLng {
  const degPerMeter = 1 / 111_320;
  const grid = gridMeters * degPerMeter;
  return {
    lat: Math.round(point.lat / grid) * grid,
    lng: Math.round(point.lng / grid) * grid,
  };
}

/** Bounding box aproximado para un radio (para prefiltrar en cliente). */
export function boundingBox(center: LatLng, radiusMeters: number) {
  const latDelta = radiusMeters / 111_320;
  const lngDelta = radiusMeters / (111_320 * Math.cos(toRad(center.lat)));
  return {
    minLat: center.lat - latDelta,
    maxLat: center.lat + latDelta,
    minLng: center.lng - lngDelta,
    maxLng: center.lng + lngDelta,
  };
}

/** Centro aproximado de Cataluña (Barcelona) para defaults del mapa. */
export const BARCELONA: LatLng = { lat: 41.3874, lng: 2.1686 };
