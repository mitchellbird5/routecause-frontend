// __tests__/useTripPlanner.test.tsx
import { renderHook, act } from "@testing-library/react";
import { useTripPlanner } from "@/components/hooks/useTripPlanner";
import { fetchTripResults } from "@/services/tripService";
import { Vehicle } from "@/types/vehicle.types";
import { Stops } from "@/types/trip.types";

jest.mock("@/services/tripService", () => ({
  fetchTripResults: jest.fn(),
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
    { address: "A", coords: [1, 1] },
    { address: "B", coords: [2, 2] },
  ];

  beforeEach(() => {
    (fetchTripResults as jest.Mock).mockReset();
  });

  it("initial state is correct", () => {
    const { result } = renderHook(() => useTripPlanner());
    expect(result.current.tripResult).toBeNull();
    expect(result.current.loading).toBe(false);
    expect(result.current.tripVersion).toBe(0);
  });

  it("planTrip sets loading, fetches results, updates tripResult and tripVersion", async () => {
    const mockResult = { distance: 100, duration: 60 };
    (fetchTripResults as jest.Mock).mockResolvedValue(mockResult);

    const { result } = renderHook(() => useTripPlanner());

    await act(async () => {
      await result.current.planTrip(mockStops, mockVehicle);
    });

    expect(fetchTripResults).toHaveBeenCalledWith(
      ["A", "B"],
      "Toyota",
      "Corolla",
      "2020",
      1
    );
    expect(result.current.tripResult).toEqual(mockResult);
    expect(result.current.tripVersion).toBe(1);
    expect(result.current.loading).toBe(false);
  });

  it("planTrip increments tripVersion each call", async () => {
    (fetchTripResults as jest.Mock).mockResolvedValue({});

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

  it("loading state is true during fetch and false after", async () => {
    let resolveFetch: (val: any) => void;
    const fetchPromise = new Promise((res) => (resolveFetch = res));
    (fetchTripResults as jest.Mock).mockReturnValue(fetchPromise);

    const { result } = renderHook(() => useTripPlanner());

    // Start planTrip
    act(() => {
      result.current.planTrip(mockStops, mockVehicle);
    });

    expect(result.current.loading).toBe(true);

    // Resolve fetch
    await act(async () => {
      resolveFetch!({ distance: 100 });
      await fetchPromise;
    });

    expect(result.current.loading).toBe(false);
  });

  it("clearTripResults resets tripResult", async () => {
    (fetchTripResults as jest.Mock).mockResolvedValue({});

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
    expect(result.current.loading).toBe(false);
    expect(consoleSpy).toHaveBeenCalledWith("Trip planning error:", expect.any(Error));

    consoleSpy.mockRestore();
  });
});
