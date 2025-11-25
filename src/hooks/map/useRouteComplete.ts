import { useState, useEffect } from "react";

export function useRouteComplete(
  onRoutePlotComplete?: () => void
) {
  const [routeComplete, setRouteComplete] = useState(false); 

  useEffect(() => {
    if (routeComplete) {
      onRoutePlotComplete?.();
    }
  }, [routeComplete, onRoutePlotComplete]);

  return setRouteComplete
}