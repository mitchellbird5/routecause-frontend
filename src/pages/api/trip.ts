import type { NextApiRequest, NextApiResponse } from "next";

interface TripRequest {
  vehicle_id: number;
  make: string;
  model: string;
  model_year: string;
  locations: string[];
  overview?: "full" | "simplified" | "false";
}

interface TripResponse {
  distance_km: number;
  est_time_hr: number;
  fuel_liters: number | null;
  fuel_cost: number | null;
  co2_kg: number | null;
  route?: [number, number][]; // [lng, lat]
}

// Haversine distance in kilometers
function haversineKm(a: [number, number], b: [number, number]) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function parseLatLng(s: string): [number, number] | null {
  const parts = s.split(",").map((p) => p.trim());
  if (parts.length !== 2) return null;
  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  // Return [lng, lat] to match TripPlanner expectations
  return [lng, lat];
}

export default function handler(req: NextApiRequest, res: NextApiResponse<TripResponse | { error: string }>) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return;
  }

  let body: TripRequest;
  try {
    body = req.body as TripRequest;
  } catch (e) {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  const rawLocs = Array.isArray(body.locations) ? body.locations : [];
  const coords = rawLocs.map((s) => parseLatLng(s)).filter(Boolean) as [number, number][];

  if (coords.length < 2) {
    // Not enough coordinates; return zeros and no route so UI remains stable
    res.status(200).json({ distance_km: 0, est_time_hr: 0, fuel_liters: null, fuel_cost: null, co2_kg: null });
    return;
  }

  let distance = 0;
  for (let i = 1; i < coords.length; i++) {
    distance += haversineKm(coords[i - 1], coords[i]);
  }

  // Assume average speed 80km/h for ETA
  const est_time_hr = distance / 80;

  // Fuel consumption: expect client to have selectedVehicle in localStorage.
  // If not available server-side, we approximate with 8.5 L/100km unless EV.
  const isElectric = /tesla|electric/i.test(`${body.make} ${body.model}`);
  const L_per_100km = isElectric ? 0 : 8.5;
  const fuel_liters = L_per_100km ? (distance * L_per_100km) / 100 : 0;

  // Simple cost and CO2 estimates
  const fuel_cost_per_liter = 1.7; // CAD sample
  const fuel_cost = L_per_100km ? fuel_liters * fuel_cost_per_liter : 0;
  const co2_kg_per_liter = 2.31; // gasoline approx
  const co2_kg = L_per_100km ? fuel_liters * co2_kg_per_liter : 0;

  res.status(200).json({
    distance_km: Number(distance.toFixed(1)),
    est_time_hr: Number(est_time_hr.toFixed(2)),
    fuel_liters: Number(fuel_liters.toFixed(1)),
    fuel_cost: Number(fuel_cost.toFixed(2)),
    co2_kg: Number(co2_kg.toFixed(1)),
    route: coords,
  });
}
