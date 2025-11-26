import { TripResult } from "../types/trip.types";
import { Coordinates } from "../types/distance.types";
import { showMapWarning } from "@/components/warnings/MapWarning";
import { handleApiError } from "@/lib/handleError";


export const fetchTripResults = async(
    locations: Coordinates[],
    radius: number
): Promise<TripResult | null> => {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/route`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locations,
        radius
      }),
  });

  if (res.status === 500) { 
    const data = await res.json();
    if (typeof data.error === "string" && data.error.includes("ORS snap request failed")){
      showMapWarning(`⚠ ${data.error}`)
      return null;
    }
  }

  const errorResult = await handleApiError(res);
  if (errorResult === null) return null;

  return res.json();
};

