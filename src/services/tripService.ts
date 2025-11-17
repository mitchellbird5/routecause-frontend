import { TripResult } from "../types/trip.types";
import { Coordinates } from "../types/distance.types";
import { ApiRateLimit } from "@/types/api.type";

export const fetchTripResults = async(
    locations: Coordinates[],
): Promise<TripResult> => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locations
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
        route: [], 
        snapError: data.error 
      };
    }

    if (!res.ok) {
      return { 
        hours: 0, 
        minutes: 0, 
        distance_km: 0, 
        route: [] 
      };
    }

    return res.json();
};

