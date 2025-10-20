import { TripResult } from "../types/trip.types";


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

