// src/hooks/__tests__/useAutoRecalculate.test.ts
import { renderHook } from "@testing-library/react";
import { useAutoRecalculate } from "@/hooks/useAutoRecalculate";
import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";

describe("useAutoRecalculate", () => {
  let stops: Stops;
  let selectedVehicle: Vehicle;
  let setShouldRecalculate: jest.Mock;
  let setRouteValid: jest.Mock;
  let setTripLoading: jest.Mock;
  let planTrip: jest.Mock;

  beforeEach(() => {
    stops = [
      { address: "Stop 1", coords: { latitude: 1, longitude: 1 } },
      { address: "Stop 2", coords: { latitude: 2, longitude: 2 } },
    ];
    selectedVehicle = { 
      id: 1, 
      make: "Toyota",
      model: "Camry", 
      model_year: "2015",
      transmission: "Automatic",
      vehicle_class: "Sedan",
      fuel_type: "Petrol",
      cylinders: 4,
      engine_size: 1.5,
      fuel_consumption_city: 10,
      fuel_consumption_comb: 20,
      fuel_consumption_hwy: 30,
      co2_emissions: 50
    };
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
        selectedVehicle,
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

  it("sets shouldRecalculate to false if no vehicle is selected", () => {
    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: true,
        setShouldRecalculate,
        stops,
        selectedVehicle: undefined,
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setShouldRecalculate).toHaveBeenCalledWith(false);
    expect(setRouteValid).not.toHaveBeenCalled();
    expect(planTrip).not.toHaveBeenCalled();
  });

  it("sets shouldRecalculate to false if there are less than 2 stops", () => {
    renderHook(() =>
      useAutoRecalculate({
        shouldRecalculate: true,
        setShouldRecalculate,
        stops: [{ address: "Only Stop", coords: { latitude: 1, longitude: 1 } }],
        selectedVehicle,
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
        selectedVehicle,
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
        selectedVehicle,
        setRouteValid,
        setTripLoading,
        planTrip,
      })
    );

    expect(setRouteValid).toHaveBeenCalledWith(true);
    expect(setTripLoading).toHaveBeenCalledWith(true);
    expect(planTrip).toHaveBeenCalledWith(stops, selectedVehicle);
    expect(setShouldRecalculate).toHaveBeenCalledWith(false);
  });
});
