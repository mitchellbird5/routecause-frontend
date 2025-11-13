// hooks/useApiRateLimit.ts
import { useState } from "react";

export function useUnexpectedError() {
  const [unexpectedError, setUnexpectedError] = useState<boolean>(false);

  return {
    unexpectedError,
    setUnexpectedError,
  };
}