import { useMemo } from "react";
import { Route, CategorisedRoute } from "@/types/trip.types";
import { handleRoute } from "@/lib/handleRoute";

export function useCategorisedRoute(
  routeCoords: Route, 
  wayCategoryValues: number[][] | null
): CategorisedRoute[] | null {
  return useMemo(() => {
    if (!wayCategoryValues?.length) return null;
    if (!routeCoords?.length) return null;
    return handleRoute(routeCoords, wayCategoryValues);
  }, [routeCoords, wayCategoryValues]);
}
