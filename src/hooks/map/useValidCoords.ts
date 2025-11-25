"use client"

import { useMemo } from "react";
import { Stops } from "@/types/trip.types";

export function useValidCoords(stops: Stops) {
  return useMemo(
    () =>
      stops
        .map((s) => s.coords)
        .filter((c) => c.latitude !== 0 && c.longitude !== 0),
    [stops]
  );
}