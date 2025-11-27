import { fetchTripResults } from "@/services/tripService";
import { showMapWarning } from "@/components/warnings/MapWarning";
import { handleApiError } from "@/lib/handleError";
import { TripResult } from "@/types/trip.types";
import { Coordinates } from "@/types/distance.types";
import polyline from "@mapbox/polyline";

jest.mock("@/components/warnings/MapWarning", () => ({
  showMapWarning: jest.fn(),
}));

jest.mock("@/lib/handleError", () => ({
  handleApiError: jest.fn(),
}));

jest.mock("@mapbox/polyline", () => ({
  decode: jest.fn(),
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

  const mockOrsResponse = {
    routes: [
      {
        geometry: "encoded-polyline",
        summary: { distance: 120000, duration: 5400 },
        extras: { waycategory: { summary: [], values: [] } },
      },
    ],
  };

  const decodedPolyline = [
    { latitude: -36.892045, longitude: 174.846594 },
    { latitude: -36.900000, longitude: 174.850000 },
  ];

  it("returns TripResult for successful API call", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      status: 200,
      ok: true,
      json: jest.fn().mockResolvedValue(mockOrsResponse),
    });
    (polyline.decode as jest.Mock).mockReturnValue([
      [-36.892045, 174.846594],
      [-36.900000, 174.850000],
    ]);
    (handleApiError as jest.Mock).mockResolvedValue(true);

    const result = await fetchTripResults(mockLocations, 1000);

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-api/api/route",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locations: mockLocations,
          radius: 1000,
          options: { extra_info: ["waycategory"] },
        }),
      })
    );

    expect(handleApiError).toHaveBeenCalled();
    expect(result).toEqual({
      hours: 1,
      minutes: 30,
      distance_km: 120,
      route: decodedPolyline,
      wayCategory: { summary: {}, values: [] },
    });
  });

  it("shows map warning and returns null for status 500 ORS snap error", async () => {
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

  it("calls handleApiError for non-500 errors", async () => {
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
