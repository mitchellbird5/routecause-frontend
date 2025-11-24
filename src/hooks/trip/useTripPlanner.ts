// src/components/hooks/useTripPlanner.ts
import { useState, useCallback } from "react";
import { fetchTripResults } from "@/services/tripService";
import { TripResult } from "@/types/trip.types";
import { Stops } from "@/types/trip.types";
import { showPopup } from "@/components/warnings/Popup";

export function useTripPlanner() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [tripLoading, setTripLoading] = useState(false);
  const [tripVersion, setTripVersion] = useState(0);
  const [emissionsLoaded, setEmissionsLoaded] = useState<Record<string, boolean>>({});

  const planTrip = useCallback(
    async (stops: Stops) => {
      setTripLoading(true);
      try {
        const data = await fetchTripResults(
          stops.map((s) => s.coords),
        );
        setTripResult(data);
        setTripVersion((v) => v + 1);
      } catch {
        showPopup(
          "Route Error",
          "Unable to provide route for current locations."
        )
        setTripResult(null)
      } finally {
        setTripLoading(false);
      }
    },
    []
  );

  const clearTripResults = () => setTripResult(null);

  return { 
    tripResult, 
    tripLoading, 
    tripVersion, 
    planTrip, 
    clearTripResults, 
    setTripLoading,
    emissionsLoaded,
    setEmissionsLoaded,
  };
}
