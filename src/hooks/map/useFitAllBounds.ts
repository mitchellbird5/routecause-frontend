import { useCallback, useEffect, useState } from "react";
import { Route } from "@/types/trip.types";
import { useMapInteractionGuards } from "./useMapInteractionGuards";
import { useRouteComplete } from "./useRouteComplete";

export function useFitAllBounds(
  mapRef: React.MutableRefObject<L.Map | null>,
  validCoords: {latitude:number;longitude:number}[],
  routeCoords: Route,
  tripLoading: boolean,
  onRoutePlotComplete?: () => void,
  isDraggingMarker?: boolean,
) {
  const [hoverRef, setHoverRef] = useState(false);
  const [userInteractingRef, setUserInteractingRef] = useState(false);

  const setRouteComplete = useRouteComplete(onRoutePlotComplete)

  const fitAllBounds = useCallback(() => {
    if (!mapRef.current) return;
    if (userInteractingRef || isDraggingMarker || hoverRef) return;

    const coords = [...validCoords, ...routeCoords].filter(
      c => c.latitude !== 0 && c.longitude !== 0
    );

    if (coords.length === 0) return;

    const map = mapRef.current;

    if (coords.length === 1) {
      map.flyTo([coords[0].latitude, coords[0].longitude], 12, { duration: 1.5 });
    } else {
      map.flyToBounds(
        coords.map(c => [c.latitude, c.longitude]),
        { padding:[50,50] }
      );
    }

    setRouteComplete(true);
  }, [
    validCoords, 
    routeCoords, 
    isDraggingMarker,
    mapRef, 
    hoverRef,
    userInteractingRef,
    setRouteComplete, 
  ]);

  // --- Auto-fit on route/stops change ---
  useEffect(() => {
    fitAllBounds();
  }, [validCoords, routeCoords, tripLoading, fitAllBounds]);

  // --- Track map interactions ---
  useMapInteractionGuards(mapRef, setUserInteractingRef)

  return {
    fitAllBounds,
    setHoverRef
  };
}
