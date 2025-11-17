// src/components/hooks/useTripPlanner.ts
import { useState, useCallback } from "react";
import { fetchTripResults } from "@/services/tripService";
import { TripResult } from "@/types/trip.types";
import { Stops } from "@/types/trip.types";
import { useApiRateLimit } from "./useApiRateLimit";
import { useUnexpectedError } from "./useUnexpectedError";

export function useTripPlanner() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [tripLoading, setTripLoading] = useState(false);
  const [tripVersion, setTripVersion] = useState(0);
  const [emissionsLoaded, setEmissionsLoaded] = useState<Record<string, boolean>>({});
  const [outOfBoundsMessage, setOutOfBoundsMessage] = useState<string | null>(null);

  const {
      rateLimit: tripRateLimit,
      triggerRateLimit: triggerTripRateLimit,
      clearRateLimit: clearTripRateLimit,
    } = useApiRateLimit();

  const {
    unexpectedError,
    setUnexpectedError,
  } = useUnexpectedError();


  const planTrip = useCallback(
    async (stops: Stops) => {
      setTripLoading(true);
      try {
        const data = await fetchTripResults(
          stops.map((s) => s.coords),
        );
        if (data.rateLimit) {
          triggerTripRateLimit(data.rateLimit);
          setOutOfBoundsMessage(null)
          return;
        }
        if (data.snapError) {
          setOutOfBoundsMessage(data.snapError);
          setTripResult(null)
          return;
        }
        if (data.route.length === 0) {
          setUnexpectedError(true);
          setTripResult(null)
          return;
        }
        setOutOfBoundsMessage(null)
        setUnexpectedError(false)
        setTripResult(data);
        setTripVersion((v) => v + 1);
      } catch (err) {
        console.error("Trip planning error:", err);
        setUnexpectedError(true);
        setTripResult(null)
      } finally {
        setTripLoading(false);
      }
    },
    [triggerTripRateLimit, setUnexpectedError]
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
    tripRateLimit,
    clearTripRateLimit, 
    outOfBoundsMessage,
    unexpectedError,
    setUnexpectedError,
  };
}
