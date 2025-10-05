import { TripResult, Coordinate } from "../types/trip.type";


export const fetchTripResults = async(
    locations: string[],
    make: string,
    model: string,
    model_year: string,
    id: number
): Promise<TripResult> => {
    const res = await fetch(`/api/trip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locations,
          overview: "full",
          make: make,
          model: model,
          model_year: model_year,
          vehicle_id: id,
        }),
    });

    return res.json();
};

export const fetchGeocode = async (
  address: string
): Promise<Coordinate> => {
  const geoRes = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);
  if (!geoRes.ok) {
    console.error("Failed to fetch geocode for", address);
    return [0, 0]; // fallback coordinates
  }
  const coords = await geoRes.json();
  if (!coords || !coords.latitude || !coords.longitude) {
    console.error("Invalid geocode response for", address, coords);
    return [0, 0];
  }
  return [
    parseFloat(coords.latitude), 
    parseFloat(coords.longitude)
  ];
};

export const fetchReverseGeocode = async (
  lat: number,
  lon: number
): Promise<string> => {
  const res = await fetch(
    `/api/reverse-geocode?lat=${lat}&lon=${lon}`
  );

  if (!res.ok) {
    console.error("Failed to reverse geocode coordinates", lat, lon);
    return "";
  }

  const data = await res.json();
  return data.address || "";
};