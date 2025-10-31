// hooks/useApiRateLimit.ts
import { useState, useCallback } from "react";

export function useApiRateLimit() {
  const [rateLimitExceeded, setRateLimitExceeded] = useState(false);
  const [rateLimitType, setRateLimitType] = useState<"minute" | "daily" | null>(null);

  const triggerRateLimit = useCallback((type: "minute" | "daily") => {
    setRateLimitType(type);
    setRateLimitExceeded(true);
  }, []);

  const clearRateLimit = useCallback(() => setRateLimitExceeded(false), []);

  return {
    rateLimitExceeded,
    rateLimitType,
    triggerRateLimit,
    clearRateLimit,
  };
}
