// hooks/useApiRateLimit.ts
import { useState, useCallback } from "react";
import { OrsApiRateLimit } from "@/types/api.type";

export function useApiRateLimit() {
  const [rateLimit, setRateLimit] = useState<OrsApiRateLimit | null>(null);

  /**
   * Trigger a rate limit warning using the full ORS rate limit info
   */
  const triggerRateLimit = useCallback((limit: OrsApiRateLimit) => {
    setRateLimit(limit);
  }, []);

  /**
   * Clear the rate limit warning
   */
  const clearRateLimit = useCallback(() => setRateLimit(null), []);

  return {
    rateLimit,
    triggerRateLimit,
    clearRateLimit,
  };
}