import { useEffect } from "react";

export function useMapInteractionGuards(
  mapRef: React.MutableRefObject<L.Map | null>,
  setUserInteractingRef: (v: boolean) => void
) {
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const start = () => setUserInteractingRef(true);
    const end   = () => setTimeout(() => setUserInteractingRef(false), 100);

    map.on("dragstart zoomstart", start);
    map.on("dragend zoomend", end);

    return () => {
      map.off("dragstart zoomstart", start);
      map.off("dragend zoomend", end);
    };
  }, [mapRef, setUserInteractingRef]);
}