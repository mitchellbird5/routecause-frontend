import { useEffect } from "react";
import { scrollToSection } from "@/utils/scroll";

export function useAutoScroll({
  tripResult,
  routePlotted,
  emissionsLoaded,
  autoScrollEnabled,
  resultsRef,
  tripVersion,
}: any) {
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
}
