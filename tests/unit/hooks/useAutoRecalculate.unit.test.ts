// src/hooks/__tests__/useAutoRecalculate.test.ts
import { renderHook } from "@testing-library/react";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";
import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";

describe("useAutoRecalculate", () => {
  let stops: Stops;
  let setShouldRecalculate: jest.Mock;
  let setRouteValid: jest.Mock;
  let setTripLoading: jest.Mock;
  let planTrip: jest.Mock;

  beforeEach(() => {
    stops = [
      { address: "Stop 1", coords: { latitude: 1, longitude: 1 } },
      { address: "Stop 2", coords: { latitude: 2, longitude: 2 } },
    ];
    setShouldRecalculate = jest.fn();
    setRouteValid = jest.fn();
    setTripLoading = jest.fn();
    planTrip = jest.fn();
  });

  it("does nothing if shouldRecalculate is false", () => {
    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: false,
        setShouldRecalculate,
        stops,
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setShouldRecalculate).not.toHaveBeenCalled();
    expect(setRouteValid).not.toHaveBeenCalled();
    expect(setTripLoading).not.toHaveBeenCalled();
    expect(planTrip).not.toHaveBeenCalled();
  });

  it("sets shouldRecalculate to false if there are less than 2 stops", () => {
    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: true,
        setShouldRecalculate,
        stops: [{ address: "Only Stop", coords: { latitude: 1, longitude: 1 } }],
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setShouldRecalculate).toHaveBeenCalledWith(false);
    expect(planTrip).not.toHaveBeenCalled();
  });

  it("marks route invalid if any stop has coords [0,0]", () => {
    const invalidStops = [
      { address: "Stop 1", coords: { latitude: 0, longitude: 0 } },
      { address: "Stop 2", coords: { latitude: 2, longitude: 2 } },
    ] as Stops;

    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: true,
        setShouldRecalculate,
        stops: invalidStops,
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setRouteValid).toHaveBeenCalledWith(false);
    expect(setTripLoading).not.toHaveBeenCalled();
    expect(planTrip).not.toHaveBeenCalled();
    expect(setShouldRecalculate).toHaveBeenCalledWith(false);
  });

  it("plans trip if all stops are valid", async () => {
    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: true,
        setShouldRecalculate,
        stops,
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setRouteValid).toHaveBeenCalledWith(true);
    expect(setTripLoading).toHaveBeenCalledWith(true);
    expect(planTrip).toHaveBeenCalledWith(stops);
    expect(setShouldRecalculate).toHaveBeenCalledWith(false);
  });
});
