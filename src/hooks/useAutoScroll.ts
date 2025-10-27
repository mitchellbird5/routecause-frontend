import { useEffect, useState } from "react";
import { scrollToSection } from "@/utils/scroll";
import { TripResult } from "@/types/trip.types";

interface useAutoScrollProps {
  tripResult: TripResult | null;
  routePlotted: boolean;
  emissionsLoaded: Record<string, boolean>;
  resultsRef: React.RefObject<HTMLDivElement | null>;
  tripVersion: number
}

export function useAutoScroll({
  tripResult,
  routePlotted,
  emissionsLoaded,
  resultsRef,
  tripVersion,
}: useAutoScrollProps) {
  // State is now fully internal to the hook
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);

  useEffect(() => {
    if (!tripResult || !routePlotted) return;

    const allReady =
      Object.values(emissionsLoaded).length > 0 &&
      Object.values(emissionsLoaded).every(Boolean);

    if (allReady && autoScrollEnabled) {
      const timeout = setTimeout(() => {
        scrollToSection(resultsRef.current, { offset: 8, smooth: true });
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [tripResult, routePlotted, emissionsLoaded, autoScrollEnabled, tripVersion, resultsRef]);

  return { autoScrollEnabled, setAutoScrollEnabled };
}