// src/lib/tripHandlers.ts
import { Coordinates } from "@/types/distance.types";
import { Vehicle } from "@/types/vehicle.types";
import { Stops } from "@/types/trip.types";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { OrsApiRateLimit } from "@/types/api.type";

export type SetStopsFn = (updater: (prev: Stops) => Stops) => void;
export type SetShouldRecalculateFn = (v: boolean) => void;
export type ClearTripResultsFn = () => void;

export function createClearStopResults(
  clearStop: (index: number) => void,
  clearTripResults: ClearTripResultsFn,
  setEmissionsLoaded: (val: Record<string, boolean>) => void
) {
  return (index: number) => {
    clearStop(index);
    clearTripResults();
    setEmissionsLoaded({ Food: false, Travel: false, Appliance: false });
  };
}

export function createClearTrip(
  clearTripInputs: () => void,
  clearTripResults: ClearTripResultsFn
) {
  return () => {
    clearTripInputs();
    clearTripResults();
  };
}

export function createHandleMarkerDragEnd(
  setStops: SetStopsFn,
  setShouldRecalculate: SetShouldRecalculateFn,
  onRateLimitExceeded?: (limitType: OrsApiRateLimit) => void
) {
  return async (newPos: Coordinates, index: number): Promise<void> => {
    try {
      const result = await fetchReverseGeocode(newPos[0], newPos[1]);

      if (result.rateLimit) {
        onRateLimitExceeded?.(result.rateLimit);
        return;
      }

      const newAddress = result.address
      setStops(prev => {
        const newStops = [...prev];
        newStops[index] = { address: newAddress, coords: newPos };
        return newStops;
      });
      setShouldRecalculate(true);
    } catch (err) {
      console.error("Reverse geocode failed", err);
    }
  };
}

export function createPlanTripInvoker(
  planTrip: (stops: Stops, vehicle: Vehicle) => Promise<void> | void,
  setLoading: (v: boolean) => void
) {
  return async (stops: Stops, vehicle: Vehicle) => {
    setLoading(true);
    try {
      await planTrip(stops, vehicle);
    } finally {
      setLoading(false);
    }
  };
}
