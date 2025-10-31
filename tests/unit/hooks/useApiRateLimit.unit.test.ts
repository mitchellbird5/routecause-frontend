import { renderHook, act } from "@testing-library/react";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";

describe("useApiRateLimit", () => {
  it("should start with no rate limit", () => {
    const { result } = renderHook(() => useApiRateLimit());
    expect(result.current.rateLimitExceeded).toBe(false);
    expect(result.current.rateLimitType).toBeNull();
  });

  it("should trigger a rate limit correctly", () => {
    const { result } = renderHook(() => useApiRateLimit());

    act(() => {
      result.current.triggerRateLimit("minute");
    });

    expect(result.current.rateLimitExceeded).toBe(true);
    expect(result.current.rateLimitType).toBe("minute");
  });

  it("should clear a rate limit correctly", () => {
    const { result } = renderHook(() => useApiRateLimit());

    act(() => {
      result.current.triggerRateLimit("daily");
    });

    act(() => {
      result.current.clearRateLimit();
    });

    expect(result.current.rateLimitExceeded).toBe(false);
    expect(result.current.rateLimitType).toBe("daily"); // stays but doesn't matter since not exceeded
  });
});
