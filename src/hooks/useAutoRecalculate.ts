// src/hooks/useAutoRecalculate.ts
"use client";

import { useEffect } from "react";
import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";

interface UseAutoRecalculateProps {
  shouldRecalculate: boolean;
  setShouldRecalculate: (v: boolean) => void;
  stops: Stops;
  selectedVehicle?: Vehicle;
  setRouteValid: (v: boolean) => void;
  setTripLoading: (v: boolean) => void;
  planTrip: (stops: Stops, vehicle: Vehicle) => Promise<void> | void;
}

export function useAutoRecalculate({
  shouldRecalculate,
  setShouldRecalculate,
  stops,
  selectedVehicle,
  setRouteValid,
  setTripLoading,
  planTrip,
}: UseAutoRecalculateProps) {
  useEffect(() => {
    if (!shouldRecalculate) return;
    if (!selectedVehicle || stops.length <= 1) {
      setShouldRecalculate(false);
      return;
    }

    const allValid = stops.every(s => s.coords.latitude !== 0 && s.coords.longitude !== 0);
    setRouteValid(allValid);

    if (allValid) {
      setTripLoading(true);
      void planTrip(stops, selectedVehicle);
    }

    setShouldRecalculate(false);
  }, [shouldRecalculate, stops, selectedVehicle, planTrip, setRouteValid, setTripLoading, setShouldRecalculate]);
}
