import { useState, useEffect } from "react";
import L from "leaflet";
import { CategorisedRoute } from "@/types/trip.types";

export function useRouteHoverUIState(
  mapRef: React.MutableRefObject<L.Map | null>,
  categorisedRouteCoords: CategorisedRoute[] | null,
  useCategories: boolean,
) {
  const [routeHover, setRouteHover] = useState(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number} | null>(null);

  useEffect(() => {
    if (!mapRef.current || !categorisedRouteCoords) return;
    const map = mapRef.current;

    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      const tolerance = 10; // pixels
      const point = map.latLngToContainerPoint(e.latlng);

      const isNearRoute = categorisedRouteCoords.some(seg =>
        seg.coordinates.some((coord, i) => {
          if (i === seg.coordinates.length - 1) return false;
          const next = seg.coordinates[i + 1];
          const p1 = map.latLngToContainerPoint([coord.latitude, coord.longitude]);
          const p2 = map.latLngToContainerPoint([next.latitude, next.longitude]);
          const dist = L.LineUtil.pointToSegmentDistance(point, p1, p2);
          return dist <= tolerance;
        })
      );

      if (isNearRoute) setRouteHover(true);
      else setRouteHover(false);
    };

    map.on("mousemove", handleMouseMove);
    map.on("mouseout", () => setRouteHover(false));

    return () => {
      map.off("mousemove", handleMouseMove);
      map.off("mouseout", () => setRouteHover(false));
    };
  }, [mapRef, categorisedRouteCoords, useCategories]);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = mapRef.current;

    const close = () => setRouteHover(false);
    
    map.on("click", close);

    return () => {
      map.off("click", close);
    };
  }, [mapRef]);

  return {
    routeHover,
    setRouteHover,
    mousePos,
    setMousePos
  };
}
