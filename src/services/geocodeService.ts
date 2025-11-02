import { 
  AddressCoordinates, 
  GeocodeResult,
  ReverseGeocodeResult 
} from "../types/distance.types";
import { OrsApiRateLimit } from "@/types/api.type";

export const fetchGeocode = async (
  address: string
): Promise<GeocodeResult> => {
  const res = await fetch(`/api/geocode?address=${encodeURIComponent(address)}`);

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: OrsApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return { coordinates: [0, 0], rateLimit: rateLimit };
  }

  if (!res.ok) {
    console.error("Failed to fetch geocode for", address);
    return { coordinates: [0, 0] };
  }
  const coords = await res.json();
  if (!coords || !coords.latitude || !coords.longitude) {
    console.error("Invalid geocode response for", address, coords);
    return { coordinates: [0, 0] };
  }
  return { coordinates: [
    parseFloat(coords.latitude), 
    parseFloat(coords.longitude)
  ]};
};

export const fetchGeocodeMulti = async (
  address: string,
  limit: number
): Promise<AddressCoordinates[]> => {
  const res = await fetch(
    `/api/geocode-multi?address=${encodeURIComponent(address)}&limit=${limit}`
  );

  if (true) {
    const rateLimit: OrsApiRateLimit = {
      limitFreq: "minute",
      timeToResetMs: 3000,
    }
    return [{ address: "", coordinates: [0, 0], rateLimit: rateLimit }];
  }

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: OrsApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return [{ address: "", coordinates: [0, 0], rateLimit: rateLimit }];
  }

  if (!res.ok) {
    console.error("Failed to fetch geocode for", address);
    return [{ address: "", coordinates: [0, 0] }];
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    console.error("Invalid geocode-multi response (not an array):", data);
    return [{ address: "", coordinates: [0, 0] }];
  }

  const formatted = data
    .map((item: any) => {
      const { address, coordinates } = item;

      if (
        !address ||
        typeof coordinates.latitude !== "number" ||
        typeof coordinates.longitude !== "number"
      ) {
        console.error("Invalid item in geocode-multi:", item);
        return { address: "", coordinates: [0, 0] as [number, number] };
      }

      return {
        address,
        coordinates: [coordinates.latitude, coordinates.longitude] as [number, number],
      };
    });

  return formatted;
};

export const fetchReverseGeocode = async (
  lat: number,
  lon: number
): Promise<ReverseGeocodeResult> => {
  const res = await fetch(
    `/api/reverse-geocode?lat=${lat}&lon=${lon}`
  );

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: OrsApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return { address: "", rateLimit: rateLimit };
  }

  if (!res.ok) {
    console.error("Failed to reverse geocode coordinates", lat, lon);
    return { address: "" };
  }

  const data = await res.json();
  return { address: data.address }
};