import { Coordinates, AddressCoordinates } from "../types/distance.types";

export const fetchGeocode = async (
  address: string
): Promise<Coordinates> => {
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

export const fetchGeocodeMulti = async (
  address: string,
  limit: number
): Promise<AddressCoordinates[]> => {
  const geoRes = await fetch(`/api/geocode-multi?address=${encodeURIComponent(address)}&limit=${limit}`);
  if (!geoRes.ok) {
    console.error("Failed to fetch geocode for", address);
    return [
        { address: "Failed", coordinates: [0, 0] },
      ];
  }
  const coords = await geoRes.json();
  if (!coords || !coords.latitude || !coords.longitude) {
    console.error("Invalid geocode response for", address, coords);
    return [
        { address: "Invalid response", coordinates: [0, 0] },
      ];
  }
  const data = await geoRes.json();

  if (!Array.isArray(data)) {
    console.error("Invalid geocode-multi response (not an array):", data);
    return [
        { address: "Invalid response", coordinates: [0, 0] },
      ];
  }

  return data;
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