// __tests__/useStops.test.tsx
import { renderHook, act } from "@testing-library/react";
import { useStops } from "@/hooks/useStops";
import { fetchGeocode } from "@/services/geocodeService";

// Mock fetchGeocode
jest.mock("@/services/geocodeService", () => ({
  fetchGeocode: jest.fn(),
}));

const mockTriggerRateLimit = jest.fn();
const mockClearRateLimit = jest.fn();

jest.mock("@/hooks/useApiRateLimit", () => ({
  useApiRateLimit: jest.fn(() => ({
    rateLimitExceeded: false,
    rateLimitType: "minute", // or "daily" depending on your useApiRateLimit
    triggerRateLimit: mockTriggerRateLimit,
    clearRateLimit: mockClearRateLimit,
  })),
}));

describe("useStops", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    (fetchGeocode as jest.Mock).mockReset();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  // --- Existing tests ---
  it("initializes with default stops", () => {
    const { result } = renderHook(() => useStops());
    expect(result.current.stops).toEqual([
      { address: "", coords: {latitude:0, longitude:0} },
      { address: "", coords: {latitude:0, longitude:0} },
    ]);
    expect(result.current.shouldRecalculate).toBe(false);
  });

  it("updateStop with coordinates skips geocode and sets shouldRecalculate", () => {
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.updateStop(0, "Test Address", {latitude:1, longitude:2});
    });

    expect(result.current.stops[0]).toEqual({ address: "Test Address", coords: {latitude:1, longitude:2} });
    expect(result.current.shouldRecalculate).toBe(true);
  });

  it("updateStop without coordinates triggers debounce geocode", async () => {
    (fetchGeocode as jest.Mock).mockResolvedValue({ coordinates: {latitude:3, longitude:4} });
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.updateStop(0, "Geo Address");
    });

    jest.advanceTimersByTime(800);

    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchGeocode).toHaveBeenCalledWith("Geo Address");
    expect(result.current.stops[0]).toEqual({ address: "Geo Address", coords: {latitude:3, longitude:4} });
    expect(result.current.shouldRecalculate).toBe(true);
  });

  it("updateStop with empty address resets coords to [0,0]", () => {
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.updateStop(0, "");
    });

    jest.advanceTimersByTime(800);

    expect(result.current.stops[0]).toEqual({ address: "", coords: {latitude:0, longitude:0} });
  });

  it("addStop inserts a new stop before the last one", () => {
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.addStop();
    });

    expect(result.current.stops.length).toBe(3);
    expect(result.current.stops[1]).toEqual({ address: "", coords: {latitude:0, longitude:0} });
  });

  it("removeStop deletes a stop and sets shouldRecalculate", () => {
    const { result } = renderHook(() => useStops([
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "B", coords: {latitude:2, longitude:2} },
      { address: "C", coords: {latitude:3, longitude:3} },
    ]));

    act(() => {
      result.current.removeStop(1);
    });

    expect(result.current.stops).toEqual([
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "C", coords: {latitude:3, longitude:3} },
    ]);
    expect(result.current.shouldRecalculate).toBe(true);
  });

  it("removeStop alerts if only two stops left", () => {
    window.alert = jest.fn();
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.removeStop(0);
    });

    expect(window.alert).toHaveBeenCalledWith("Start and End point required.");
    expect(result.current.stops.length).toBe(2);
  });

  it("clearStop resets a stop and sets shouldRecalculate", () => {
    const { result } = renderHook(() => useStops([
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "B", coords: {latitude:2, longitude:2} },
    ]));

    act(() => {
      result.current.clearStop(0);
    });

    expect(result.current.stops[0]).toEqual({ address: "", coords: {latitude:0, longitude:0} });
    expect(result.current.shouldRecalculate).toBe(true);
  });

  it("reorderStops moves stops and sets shouldRecalculate if all valid", () => {
    const { result } = renderHook(() => useStops([
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "B", coords: {latitude:2, longitude:2} },
      { address: "C", coords: {latitude:3, longitude:3} },
    ]));

    act(() => {
      result.current.reorderStops(0, 2);
    });

    expect(result.current.stops.map(s => s.address)).toEqual(["B", "C", "A"]);
    expect(result.current.shouldRecalculate).toBe(true);
  });

  it("clearTripInputs resets stops and shouldRecalculate", () => {
    const { result } = renderHook(() => useStops([
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "B", coords: {latitude:2, longitude:2} },
    ]));

    act(() => {
      result.current.clearTripInputs();
    });

    expect(result.current.stops).toEqual([
      { address: "", coords: {latitude:0, longitude:0} },
      { address: "", coords: {latitude:0, longitude:0} },
    ]);
    expect(result.current.shouldRecalculate).toBe(false);
  });

  // --- New API Rate Limit tests ---
  it("triggers rate limit when fetchGeocode returns rateLimited", async () => {
    (fetchGeocode as jest.Mock).mockResolvedValue({ rateLimit: {
      limitFreq: "minute",
      timeToResetMs: 1000
    } }); // simulate API rate limit

    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.updateStop(0, "RateLimited Address");
    });

    jest.advanceTimersByTime(800);

    await act(async () => {
      await Promise.resolve();
    });

    expect(mockTriggerRateLimit).toHaveBeenCalledWith({
      limitFreq: "minute",
      timeToResetMs: 1000
    });
  });

  it("clears rate limit when clearGeocodeRateLimit is called", () => {
    const { result } = renderHook(() => useStops());

    act(() => {
      result.current.clearGeocodeRateLimit();
    });

    expect(mockClearRateLimit).toHaveBeenCalled();
  });

  it("sets unexpectedError to true when geocode returns invalid (0,0) coordinates", async () => {
    (fetchGeocode as jest.Mock).mockResolvedValue({
      coordinates: { latitude: 0, longitude: 0 },
    });

    const { result } = renderHook(() => useStops());

    await act(async () => {
      result.current.updateStop(0, "Invalid Address");
    });

    jest.advanceTimersByTime(800);
    await act(async () => Promise.resolve());

    expect(result.current.unexpectedError).toBe(true);
  });

  it("sets unexpectedError to true when geocode throws an error", async () => {
    (fetchGeocode as jest.Mock).mockRejectedValue(new Error("API failure"));

    const { result } = renderHook(() => useStops());

    await act(async () => {
      result.current.updateStop(0, "Error Address");
    });

    jest.advanceTimersByTime(800);
    await act(async () => Promise.resolve());

    expect(result.current.unexpectedError).toBe(true);
  });

  it("resets unexpectedError to false after a valid geocode result", async () => {
    // First simulate error
    (fetchGeocode as jest.Mock).mockResolvedValueOnce({
      coordinates: { latitude: 0, longitude: 0 },
    });

    const { result } = renderHook(() => useStops());

    await act(async () => {
      result.current.updateStop(0, "Invalid Address");
    });

    jest.advanceTimersByTime(800);
    await act(async () => Promise.resolve());
    expect(result.current.unexpectedError).toBe(true);

    // Now return valid coordinates
    (fetchGeocode as jest.Mock).mockResolvedValueOnce({
      coordinates: { latitude: 5, longitude: 10 },
    });

    await act(async () => {
      result.current.updateStop(0, "Valid Address");
    });

    jest.advanceTimersByTime(800);
    await act(async () => Promise.resolve());
    expect(result.current.unexpectedError).toBe(false);
  });


});
