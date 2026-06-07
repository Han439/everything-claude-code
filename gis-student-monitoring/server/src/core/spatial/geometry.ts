/**
 * Pure spatial helpers used by the analytics use-case.
 *
 * These implement the academic GIS primitives on the server side so the
 * topology (containment) and spatial analysis can be reasoned about without
 * relying on the client. They operate on the `lngs[] / lats[]` arrays stored
 * on {@link PositionEntity}, which describe a polygon ring (area) or a
 * poly-line (route) depending on the position `type`.
 */

export interface LngLat {
  lng: number;
  lat: number;
}

/**
 * Geometric centroid (average of the ring vertices).
 *
 * Good enough to drop a representative marker for an area; for convex-ish
 * campus footprints it lands inside the polygon.
 */
export function centroid(lngs: number[], lats: number[]): LngLat | null {
  if (!lngs?.length || !lats?.length || lngs.length !== lats.length) {
    return null;
  }
  const n = lngs.length;
  let sumLng = 0;
  let sumLat = 0;
  for (let i = 0; i < n; i++) {
    sumLng += lngs[i];
    sumLat += lats[i];
  }
  return { lng: sumLng / n, lat: sumLat / n };
}

/**
 * Point-in-Polygon test (ray-casting / even-odd rule).
 *
 * Returns true when the point (lng, lat) falls inside the polygon described
 * by the parallel `lngs` / `lats` vertex arrays. This is the core topological
 * "containment" operation: it answers "which area is this student inside?".
 */
export function pointInPolygon(
  point: LngLat,
  lngs: number[],
  lats: number[],
): boolean {
  if (!lngs?.length || lngs.length !== lats?.length) return false;

  const x = point.lng;
  const y = point.lat;
  let inside = false;

  for (let i = 0, j = lngs.length - 1; i < lngs.length; j = i++) {
    const xi = lngs[i];
    const yi = lats[i];
    const xj = lngs[j];
    const yj = lats[j];

    const intersect =
      yi > y !== yj > y &&
      x < ((xj - xi) * (y - yi)) / (yj - yi + Number.EPSILON) + xi;
    if (intersect) inside = !inside;
  }

  return inside;
}
