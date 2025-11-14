// __tests__/useTripPlanner.test.tsx
import { renderHook, act } from "@testing-library/react";
import { useTripPlanner } from "@/hooks/useTripPlanner";
import { fetchTripResults } from "@/services/tripService";
import { Vehicle } from "@/types/vehicle.types";
import { Stops, TripResult } from "@/types/trip.types";

jest.mock("@/services/tripService", () => ({
  fetchTripResults: jest.fn(),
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

describe("useTripPlanner", () => {
  const mockVehicle: Vehicle = {
    id: 1,
    make: "Toyota",
    model: "Corolla",
    model_year: "2020",
    fuel_type: "Gasoline",
    transmission: "Automatic",
    cylinders: 4,
    engine_size: 1.8,
    vehicle_class: "Sedan",
    fuel_consumption_city: 20,
    fuel_consumption_hwy: 30,
    fuel_consumption_comb: 25,
    co2_emissions: 40
  };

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
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(fetchTripResults).toHaveBeenCalledWith(
      [
        { latitude: 1, longitude: 1 }, 
        { latitude: 2, longitude: 2 }
      ],
      "Toyota",
      "Corolla",
      "2020",
      1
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
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });
    expect(result.current.tripVersion).toBe(1);

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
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
      result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.tripLoading).toBe(true);

    // Resolve fetch
    await act(async () => {
      resolveFetch!({ 
        hours: 1, 
        minutes: 40, 
        fuel_used_l: 10, 
        co2_kg: 25,
        distance_km: 100,
        route: [] 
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
      fuel_used_l: 10, 
      co2_kg: 25, 
      route: [{ latitude: 1, longitude: 1 }], 
    } as TripResult;
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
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
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.tripResult).toBeNull();
    expect(result.current.tripLoading).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith("Trip planning error:", expect.any(Error));

    consoleSpy.mockRestore();
  });

  it("triggers rate limit when fetchTrip returns rateLimited", async () => {
    (fetchTripResults as jest.Mock).mockResolvedValue({ rateLimit: {
      limitFreq: "minute",
      timeToResetMs: 1000
    } }); // simulate API rate limit

    const { result } = renderHook(() => useTripPlanner());

    const stops = [
      { address: "A", coords: {latitude:1, longitude:1} },
      { address: "B", coords: {latitude:2, longitude:2} },
    ]

    const vehicle: Vehicle = { 
      id: 1, 
      make: "Toyota", 
      model: "Corolla", 
      model_year: "2020", 
      fuel_type: "Gasoline", 
      transmission: "Automatic", 
      cylinders: 4, 
      engine_size: 1.8, 
      vehicle_class: "Sedan", 
      fuel_consumption_city: 20, 
      fuel_consumption_hwy: 30, 
      fuel_consumption_comb: 25, 
      co2_emissions: 40 
    };

    act(() => {
      result.current.planTrip(stops, vehicle);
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
    const { result } = renderHook(() => useTripPlanner());

    act(() => {
      result.current.clearTripRateLimit();
    });

    expect(mockClearRateLimit).toHaveBeenCalled();
  });

  it("sets unexpectedError true when route is empty", async () => {
    const mockResult = { 
      distance_km: 100, 
      hours: 1, 
      minutes: 40, 
      fuel_used_l: 10, 
      co2_kg: 25, 
      route: [] // <-- empty route triggers unexpectedError
    } as TripResult;

    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.unexpectedError).toBe(true);
    expect(result.current.tripResult).toBeNull();
  });

  it("sets unexpectedError true when fetchTripResults throws", async () => {
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    (fetchTripResults as jest.Mock).mockRejectedValue(new Error("Network failure"));

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.unexpectedError).toBe(true);
    expect(result.current.tripResult).toBeNull();
    expect(consoleSpy).toHaveBeenCalledWith(
      "Trip planning error:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it("resets unexpectedError to false when a valid trip result is returned", async () => {
    // first call triggers error
    (fetchTripResults as jest.Mock).mockResolvedValueOnce({
      route: [], // causes unexpectedError
    });

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });
    expect(result.current.unexpectedError).toBe(true);

    // next call returns valid data, should clear error
    const validResult = { 
      distance_km: 100, 
      hours: 1, 
      minutes: 40, 
      fuel_used_l: 10, 
      co2_kg: 25, 
      route: [{ latitude: 1, longitude: 1 }],
    } as TripResult;

    (fetchTripResults as jest.Mock).mockResolvedValueOnce(validResult);

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.unexpectedError).toBe(false);
    expect(result.current.tripResult).toEqual(validResult);
  });

});
