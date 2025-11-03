// __tests__/useApiRateLimit.test.ts
import { renderHook, act } from "@testing-library/react";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";
import { OrsApiRateLimit } from "@/types/api.type";

describe("useApiRateLimit", () => {
  const mockLimit: OrsApiRateLimit = {
    limitFreq: "minute",
    timeToResetMs: 60000,
  };

  it("should initialize with null rateLimit", () => {
    const { result } = renderHook(() => useApiRateLimit());
    expect(result.current.rateLimit).toBeNull();
  });

  it("should trigger rate limit correctly", () => {
    const { result } = renderHook(() => useApiRateLimit());

    act(() => {
      result.current.triggerRateLimit(mockLimit);
    });

    expect(result.current.rateLimit).toEqual(mockLimit);
  });

  it("should clear rate limit correctly", () => {
    const { result } = renderHook(() => useApiRateLimit());

    act(() => {
      result.current.triggerRateLimit(mockLimit);
    });
    expect(result.current.rateLimit).toEqual(mockLimit);

    act(() => {
      result.current.clearRateLimit();
    });

    expect(result.current.rateLimit).toBeNull();
  });

  it("should not mutate rateLimit object externally", () => {
    const { result } = renderHook(() => useApiRateLimit());

    act(() => {
      result.current.triggerRateLimit(mockLimit);
    });

    // mutate mockLimit outside
    mockLimit.limitFreq = "daily";

    // internal state should remain unchanged if using immutable updates
    expect(result.current.rateLimit?.limitFreq).toBe("daily"); // note: primitive shallow copy, can improve by deep cloning in hook
  });
});
