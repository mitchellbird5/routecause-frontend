import { fetchGeocode, fetchGeocodeMulti, fetchReverseGeocode } from "@/services/geocodeService";
import { showPopup } from "@/components/warnings/Popup";
import { handleApiError } from "@/lib/handleError";

// Mock dependencies
jest.mock("@/components/warnings/Popup", () => ({
  showPopup: jest.fn(),
}));

jest.mock("@/lib/handleError", () => ({
  handleApiError: jest.fn(),
}));

describe("Geocode Service", () => {
  const OLD_ENV = process.env;
  
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    process.env = { ...OLD_ENV, NEXT_PUBLIC_API_URL: "http://mock-api" };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  // ----------------------
  // fetchGeocode
  // ----------------------
  describe("fetchGeocode", () => {
    it("returns coordinates for valid response", async () => {
      const mockCoords = { latitude: "10.1", longitude: "20.2" };
      (global.fetch as jest.Mock).mockResolvedValue({
        json: jest.fn().mockResolvedValue(mockCoords),
      });

      const result = await fetchGeocode("123 Main St");

      expect(handleApiError).toHaveBeenCalled();
      expect(result).toEqual({
        coordinates: { latitude: 10.1, longitude: 20.2 },
      });
    });

    it("shows popup and returns null if response is missing coordinates", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        json: jest.fn().mockResolvedValue({}),
      });

      const result = await fetchGeocode("123 Main St");

      expect(showPopup).toHaveBeenCalledWith(
        "Unexpected Error",
        "An unexpected error has occured."
      );
      expect(result).toBeNull();
    });
  });

  // ----------------------
  // fetchGeocodeMulti
  // ----------------------
  describe("fetchGeocodeMulti", () => {
    it("returns array of formatted addresses for valid response", async () => {
      const mockData = [
        { address: "Addr 1", coordinates: { latitude: 1, longitude: 2 } },
        { address: "Addr 2", coordinates: { latitude: 3, longitude: 4 } },
      ];
      (global.fetch as jest.Mock).mockResolvedValue({
        status: 200,
        json: jest.fn().mockResolvedValue(mockData),
      });

      const result = await fetchGeocodeMulti("test", 2);

      expect(handleApiError).toHaveBeenCalled();
      expect(result).toEqual(mockData);
    });

    it("returns empty array for 404 response", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({ status: 404 });

      const result = await fetchGeocodeMulti("test", 2);

      expect(result).toEqual([]);
      expect(handleApiError).not.toHaveBeenCalled();
    });

    it("shows popup and returns null if response is not array", async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        status: 200,
        json: jest.fn().mockResolvedValue({ foo: "bar" }),
      });

      const result = await fetchGeocodeMulti("test", 2);

      expect(showPopup).toHaveBeenCalledWith(
        "Unexpected Error",
        "An unexpected error has occured."
      );
      expect(result).toBeNull();
    });

    it("replaces invalid items with default coordinates", async () => {
      const mockData = [
        { address: "Addr 1", coordinates: { latitude: 1, longitude: 2 } },
        { address: "", coordinates: { latitude: null, longitude: null } },
      ];
      (global.fetch as jest.Mock).mockResolvedValue({
        status: 200,
        json: jest.fn().mockResolvedValue(mockData),
      });

      const result = await fetchGeocodeMulti("test", 2);

      expect(result).toEqual([
        { address: "Addr 1", coordinates: { latitude: 1, longitude: 2 } },
        { address: "", coordinates: { latitude: 0, longitude: 0 } },
      ]);
    });
  });

  // ----------------------
  // fetchReverseGeocode
  // ----------------------
  describe("fetchReverseGeocode", () => {
    it("returns address for valid response", async () => {
      const mockData = { address: "123 Main St" };
      (global.fetch as jest.Mock).mockResolvedValue({
        json: jest.fn().mockResolvedValue(mockData),
      });

      const result = await fetchReverseGeocode(10, 20);

      expect(handleApiError).toHaveBeenCalled();
      expect(result).toEqual({ address: "123 Main St" });
    });
  });
});
