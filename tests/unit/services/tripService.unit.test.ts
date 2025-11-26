import { fetchTripResults } from "@/services/tripService";
import { showMapWarning } from "@/components/warnings/MapWarning";
import { handleApiError } from "@/lib/handleError";
import { TripResult } from "@/types/trip.types";
import { Coordinates } from "@/types/distance.types";

jest.mock("@/components/warnings/MapWarning", () => ({
  showMapWarning: jest.fn(),
}));

jest.mock("@/lib/handleError", () => ({
  handleApiError: jest.fn(),
}));

describe("fetchTripResults", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    process.env = { ...OLD_ENV, NEXT_PUBLIC_API_URL: "http://mock-api" };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  const mockLocations: Coordinates[] = [
    { latitude: -36.892045, longitude: 174.846594 },
    { latitude: -36.900000, longitude: 174.850000 },
  ];

  const mockTripResult: TripResult = {
    hours: 1,
    minutes: 30,
    distance_km: 120,
    route: [
      { latitude: -36.892045, longitude: 174.846594 },
      { latitude: -36.900000, longitude: 174.850000 },
    ],
    wayCategory: {
      summary: {},
      values: [],
    },
    
  };

  it("returns TripResult for successful API call", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 200,
      ok: true,
      json: jest.fn().mockResolvedValue(mockTripResult),
    });

    const result = await fetchTripResults(mockLocations, 1000);

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-api/api/route",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          locations: mockLocations,
          radius: 1000 
        }),
      })
    );

    expect(handleApiError).toHaveBeenCalled();
    expect(result).toEqual(mockTripResult);
  });

  it("shows map warning and returns null for status 500", async () => {
    const errorData = { error: "ORS snap request failed 25km" };
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 500,
      json: jest.fn().mockResolvedValue(errorData),
    });

    const result = await fetchTripResults(mockLocations, 1000);

    expect(showMapWarning).toHaveBeenCalledWith("⚠ ORS snap request failed 25km");
    expect(result).toBeNull();
    expect(handleApiError).not.toHaveBeenCalled();
  });

  it("calls handleApiError for non-520 errors", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 400,
      ok: false,
      json: jest.fn().mockResolvedValue({}),
    });

    await fetchTripResults(mockLocations, 1000);

    expect(handleApiError).toHaveBeenCalled();
  });

  it("handles fetch rejection gracefully", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

    await expect(fetchTripResults(mockLocations, 1000)).rejects.toThrow("Network error");
  });
});
