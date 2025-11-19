import { 
  AddressCoordinates, 
  GeocodeResult,
  ReverseGeocodeResult,
  Coordinates 
} from "../types/distance.types";
import { ApiRateLimit } from "@/types/error.types";

export const fetchGeocode = async (
  address: string
): Promise<GeocodeResult> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/geocode?address=${encodeURIComponent(address)}`);

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: ApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return { coordinates: {latitude:0, longitude:0} as Coordinates, rateLimit: rateLimit };
  }

  if (!res.ok) {
    console.error("Failed to fetch geocode for", address);
    return { coordinates: {latitude:0, longitude:0} as Coordinates };
  }
  const coords = await res.json();
  if (!coords || !coords.latitude || !coords.longitude) {
    console.error("Invalid geocode response for", address, coords);
    return { coordinates: {latitude:0, longitude:0} as Coordinates };
  }
  return { coordinates: {
      latitude: parseFloat(coords.latitude), 
      longitude: parseFloat(coords.longitude)
    }
  }
};

export const fetchGeocodeMulti = async (
  address: string,
  limit: number
): Promise<AddressCoordinates[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/geocode-multi?address=${encodeURIComponent(address)}&limit=${limit}`
  );

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: ApiRateLimit = {
      limitFreq: data.limitFreq,
      timeToResetMs: data.timeToResetMs,
    }
    return [{ address: "", coordinates: {latitude:0, longitude:0} as Coordinates, rateLimit: rateLimit }];
  }
  
  if (res.status === 404) {
    return [];
  }

  if (!res.ok) {
    console.error("Failed to fetch geocode for", address);
    return [{ address: "", coordinates: {latitude:0, longitude:0} as Coordinates }];
  }

  const data = await res.json();

  if (!Array.isArray(data)) {
    console.error("Invalid geocode-multi response (not an array):", data);
    return [{ address: "", coordinates: {latitude:0, longitude:0} as Coordinates }];
  }

  const formatted = data
    .map((item: AddressCoordinates) => {
      const { address, coordinates } = item;

      if (
        !address ||
        typeof coordinates.latitude !== "number" ||
        typeof coordinates.longitude !== "number"
      ) {
        console.error("Invalid item in geocode-multi:", item);
        return { address: "", coordinates: {latitude:0, longitude:0} as Coordinates };
      }

      return {
        address,
        coordinates: coordinates as Coordinates,
      };
    });

  return formatted;
};

export const fetchReverseGeocode = async (
  lat: number,
  lon: number
): Promise<ReverseGeocodeResult> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/api/reverse-geocode?lat=${lat}&lon=${lon}`
  );

  if (res.status === 429) {
    const data = await res.json();
    const rateLimit: ApiRateLimit = {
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