// __tests__/useTripPlanner.test.tsx
import { renderHook, act } from "@testing-library/react";
import { useTripPlanner } from "@/hooks/trip/useTripPlanner";
import { fetchTripResults } from "@/services/tripService";
import { Stops, TripResult } from "@/types/trip.types";

jest.mock("@/services/tripService", () => ({
  fetchTripResults: jest.fn(),
}));

describe("useTripPlanner", () => {
  const mockStops: Stops = [
    { address: "A", coords: {latitude:1, longitude:1} },
    { address: "B", coords: {latitude:2, longitude:2} },
  ];

  beforeEach(() => {
    (fetchTripResults as jest.Mock).mockReset();
  });

  it("initial state is correct", () => {
    const { result } = renderHook(() => useTripPlanner());
    expect(result.current.tripResult).toBeNull();
    expect(result.current.tripLoading).toBe(false);
    expect(result.current.tripVersion).toBe(0);
  });

  it("planTrip sets tripLoading, fetches results, updates tripResult and tripVersion", async () => {
    const mockResult = { 
      distance_km: 100, 
      hours: 1, 
      minutes: 40, 
      fuel_used_l: 10, 
      co2_kg: 25, 
      route: [{ latitude: 1, longitude: 1 }], 
      wayCategory: {
        summary: {},
        values: [],
      },
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops);
    });

    expect(fetchTripResults).toHaveBeenCalledWith(
      [
        { latitude: 1, longitude: 1 }, 
        { latitude: 2, longitude: 2 }
      ],
      1000
    );
    expect(result.current.tripResult).toEqual(mockResult);
    expect(result.current.tripVersion).toBe(1);
    expect(result.current.tripLoading).toBe(false);
  });

  it("planTrip increments tripVersion each call", async () => {
    const mockResult = { 
      distance_km: 100, 
      hours: 1, 
      minutes: 40, 
      fuel_used_l: 10, 
      co2_kg: 25, 
      route: [{ latitude: 1, longitude: 1 }], 
      wayCategory: {
        summary: {},
        values: [],
      },
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops);
    });
    expect(result.current.tripVersion).toBe(1);

    await act(async () => {
      await result.current.planTrip(mockStops);
    });
    expect(result.current.tripVersion).toBe(2);
  });

  it("tripLoading state is true during fetch and false after", async () => {
    let resolveFetch: (val: TripResult) => void;
    const fetchPromise = new Promise((res) => (resolveFetch = res));
    (fetchTripResults as jest.Mock).mockReturnValue(fetchPromise);

    const { result } = renderHook(() => useTripPlanner());

    // Start planTrip
    act(() => {
      result.current.planTrip(mockStops);
    });

    expect(result.current.tripLoading).toBe(true);

    // Resolve fetch
    await act(async () => {
      resolveFetch!({ 
        hours: 1, 
        minutes: 40, 
        distance_km: 100,
        route: [],
        wayCategory: {
          summary: {},
          values: [],
        },
      });
      await fetchPromise;
    });

    expect(result.current.tripLoading).toBe(false);
  });

  it("clearTripResults resets tripResult", async () => {
    const mockResult = { 
      distance_km: 100, 
      hours: 1, 
      minutes: 40, 
      route: [{ latitude: 1, longitude: 1 }], 
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops);
    });
    expect(result.current.tripResult).not.toBeNull();

    act(() => {
      result.current.clearTripResults();
    });

    expect(result.current.tripResult).toBeNull();
  });

  it("handles fetch errors without crashing", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    (fetchTripResults as jest.Mock).mockRejectedValue(new Error("Fetch failed"));

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops);
    });

    expect(result.current.tripResult).toBeNull();
    expect(result.current.tripLoading).toBe(false);

    consoleSpy.mockRestore();
  });

});
