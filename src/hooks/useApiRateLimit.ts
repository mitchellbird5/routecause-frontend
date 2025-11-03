// hooks/useApiRateLimit.ts
import { useState, useCallback } from "react";
import { ApiRateLimit } from "@/types/api.type";

export function useApiRateLimit() {
  const [rateLimit, setRateLimit] = useState<ApiRateLimit | null>(null);
  
  const triggerRateLimit = useCallback((limit: ApiRateLimit) => {
    setRateLimit(limit);
  }, []);

  const clearRateLimit = useCallback(() => setRateLimit(null), []);

  return {
    rateLimit,
    triggerRateLimit,
    clearRateLimit,
  };
}