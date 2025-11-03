// hooks/useApiRateLimit.ts
import { useState, useCallback } from "react";
import { ApiRateLimit } from "@/types/api.type";

export function useApiRateLimit() {
  const [rateLimit, setRateLimit] = useState<ApiRateLimit | null>(null);

  /**
   * Trigger a rate limit warning using the full ORS rate limit info
   */
  const triggerRateLimit = useCallback((limit: ApiRateLimit) => {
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