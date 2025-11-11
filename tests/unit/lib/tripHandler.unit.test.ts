// __tests__/tripHandler.unit.test.ts
import {
  createClearStopResults,
  createClearTrip,
  createHandleMarkerDragEnd,
  createPlanTripInvoker,
} from "@/lib/tripHandlers";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { Coordinates } from "@/types/distance.types";
import { Stops } from "@/types/trip.types";
import { Vehicle } from "@/types/vehicle.types";
import { ApiRateLimit } from "@/types/api.type";

jest.mock("@/services/geocodeService", () => ({
  fetchReverseGeocode: jest.fn(),
}));

describe("tripHandlers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createClearStopResults", () => {
    it("clears a stop, trip results, and resets emissions loaded", () => {
      const clearStop = jest.fn();
      const clearTripResults = jest.fn();
      const setEmissionsLoaded = jest.fn();

      const handler = createClearStopResults(clearStop, clearTripResults, setEmissionsLoaded);
      handler(1);

      expect(clearStop).toHaveBeenCalledWith(1);
      expect(clearTripResults).toHaveBeenCalled();
      expect(setEmissionsLoaded).toHaveBeenCalledWith({
        Food: false,
        Travel: false,
        Appliance: false,
      });
    });
  });

  describe("createClearTrip", () => {
    it("clears trip inputs and trip results", () => {
      const clearTripInputs = jest.fn();
      const clearTripResults = jest.fn();

      const handler = createClearTrip(clearTripInputs, clearTripResults);
      handler();

      expect(clearTripInputs).toHaveBeenCalled();
      expect(clearTripResults).toHaveBeenCalled();
    });
  });

  describe("createHandleMarkerDragEnd", () => {
    it("updates stop with new address and coordinates", async () => {
      const setStops = jest.fn();
      const setShouldRecalculate = jest.fn();
      const mockAddress = "New Address";
      (fetchReverseGeocode as jest.Mock).mockResolvedValue({ address: mockAddress });

      const handler = createHandleMarkerDragEnd(setStops, setShouldRecalculate);
      const pos: Coordinates = { latitude: 1, longitude: 2 };
      await handler([1, 2], 0);

      expect(fetchReverseGeocode).toHaveBeenCalledWith(1, 2);
      expect(setStops).toHaveBeenCalledWith(expect.any(Function));

      const prevStops: Stops = [{ address: "", coords: { latitude: 0, longitude: 0 } }];
      const updatedStops = (setStops.mock.calls[0][0] as Function)(prevStops);
      expect(updatedStops[0]).toEqual({ address: mockAddress, coords: pos });
      expect(setShouldRecalculate).toHaveBeenCalledWith(true);
    });

    it("triggers rate limit callback if rateLimited", async () => {
      const setStops = jest.fn();
      const setShouldRecalculate = jest.fn();
      const onRateLimitExceeded = jest.fn();

      (fetchReverseGeocode as jest.Mock).mockResolvedValue({ rateLimit: 
        {
          limitFreq: "minute",
          timeToResetMs: 1000
        }
       });

      const handler = createHandleMarkerDragEnd(setStops, setShouldRecalculate, onRateLimitExceeded);
      await handler([1, 2], 0);

      expect(onRateLimitExceeded).toHaveBeenCalledWith({
          limitFreq: "minute",
          timeToResetMs: 1000
        });
      expect(setStops).not.toHaveBeenCalled();
      expect(setShouldRecalculate).not.toHaveBeenCalled();
    });

    it("logs errors if reverse geocode fails", async () => {
      const setStops = jest.fn();
      const setShouldRecalculate = jest.fn();
      const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

      (fetchReverseGeocode as jest.Mock).mockRejectedValue(new Error("fail"));

      const handler = createHandleMarkerDragEnd(setStops, setShouldRecalculate);
      await handler([1, 2], 0);

      expect(consoleError).toHaveBeenCalledWith("Reverse geocode failed", expect.any(Error));

      consoleError.mockRestore();
    });
  });

  describe("createPlanTripInvoker", () => {
    it("sets loading true, calls planTrip, then sets loading false", async () => {
      const planTrip = jest.fn().mockResolvedValue(undefined);
      const setLoading = jest.fn();

      const invoker = createPlanTripInvoker(planTrip, setLoading);

      const stops: Stops = [
        { address: "A", coords: { latitude: 0, longitude: 0 } },
        { address: "B", coords: { latitude: 1, longitude: 1 } },
      ];

      const vehicle: Vehicle = {
        id: 1,
        make: "Toyota",
        model: "Corolla",
        model_year: "2020",
        transmission: "Automatic",
        vehicle_class: "Compact",
        fuel_type: "Petrol",
        cylinders: 4,
        engine_size: 1.8,
        fuel_consumption_city: 8,
        fuel_consumption_hwy: 6,
        fuel_consumption_comb: 7,
        co2_emissions: 150,
      };

      await invoker(stops, vehicle);

      expect(setLoading).toHaveBeenNthCalledWith(1, true);
      expect(planTrip).toHaveBeenCalledWith(stops, vehicle);
      expect(setLoading).toHaveBeenNthCalledWith(2, false);
    });

    it("sets loading false even if planTrip throws", async () => {
      const planTrip = jest.fn().mockRejectedValue(new Error("fail"));
      const setLoading = jest.fn();

      const invoker = createPlanTripInvoker(planTrip, setLoading);

      const stops: Stops = [
        { address: "A", coords: { latitude: 0, longitude: 0 } },
        { address: "B", coords: { latitude: 1, longitude: 1 } },
      ];

      const vehicle: Vehicle = {
        id: 2,
        make: "Honda",
        model: "Civic",
        model_year: "2021",
        transmission: "Manual",
        vehicle_class: "Compact",
        fuel_type: "Petrol",
        cylinders: 4,
        engine_size: 2.0,
        fuel_consumption_city: 7,
        fuel_consumption_hwy: 5,
        fuel_consumption_comb: 6,
        co2_emissions: 140,
      };

      await expect(invoker(stops, vehicle)).rejects.toThrow("fail");

      expect(setLoading).toHaveBeenNthCalledWith(1, true);
      expect(setLoading).toHaveBeenNthCalledWith(2, false);
    });
  });
});
