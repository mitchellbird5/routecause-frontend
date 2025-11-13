import { TripResult } from "../types/trip.types";
import { Coordinates } from "../types/distance.types";
import { ApiRateLimit } from "@/types/api.type";

export const fetchTripResults = async(
    locations: Coordinates[],
    make: string,
    model: string,
    model_year: string,
    id: number
): Promise<TripResult> => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locations,
          make: make,
          model: model,
          model_year: model_year,
          vehicle_id: id,
        }),
    });

    if (res.status === 429) {
      const data = await res.json();
      const rateLimit: ApiRateLimit = {
        limitFreq: data.limitFreq,
        timeToResetMs: data.timeToResetMs,
      }
      return { 
        hours: 0, 
        minutes: 0, 
        distance_km: 0, 
        fuel_used_l: 0, 
        co2_kg: 0,
        route: [], 
        rateLimit: rateLimit 
      };
    }

    if (res.status === 520) { 
      const data = await res.json();
      return { 
        hours: 0, 
        minutes: 0, 
        distance_km: 0, 
        fuel_used_l: 0, 
        co2_kg: 0,
        route: [], 
        snapError: data.error 
      };
    }

    if (!res.ok) {
      return { 
        hours: 0, 
        minutes: 0, 
        distance_km: 0, 
        fuel_used_l: 0, 
        co2_kg: 0,
        route: [] 
      };
    }

    return res.json();
};

