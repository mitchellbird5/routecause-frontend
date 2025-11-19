import { Coordinates } from "../types/distance.types";

function haversineDistance(a: Coordinates, b: Coordinates): number {
  const R = 6371; // Earth radius in km
  const toRad = (d: number) => (d * Math.PI) / 180;

  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);

  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Returns the two coordinates that are furthest apart.
 */
export function getFurthestCoordinates(coords: Coordinates[]): [Coordinates, Coordinates] | null {
  if (coords.length === 0) return null;

  let maxDistance = -Infinity;
  let pair: [Coordinates, Coordinates] | null = null;

  for (let i = 0; i < coords.length; i++) {
    for (let j = i + 1; j < coords.length; j++) {
      const dist = haversineDistance(coords[i], coords[j]);
      if (dist > maxDistance) {
        maxDistance = dist;
        pair = [coords[i], coords[j]];
      }
    }
  }

  return pair;
}