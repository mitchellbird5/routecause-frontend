// __tests__/handleRoute.test.ts
import { handleRoute } from "@/lib/handleRoute";
import { Route, CategorisedRoute } from "@/types/trip.types";

describe("handleRoute", () => {
  const mockRoute: Route = [
    { latitude: 0, longitude: 0 },
    { latitude: 1, longitude: 1 },
    { latitude: 2, longitude: 2 },
    { latitude: 3, longitude: 3 },
    { latitude: 4, longitude: 4 },
  ];

  it("should return empty array if wayCategoryValues is empty", () => {
    const result = handleRoute(mockRoute, []);
    expect(result).toEqual([]);
  });

  it("should slice route correctly for valid indices", () => {
    const wayCategoryValues = [
      [0, 2, 10], // indices 0-2
      [3, 4, 20], // indices 3-4
    ];

    const result = handleRoute(mockRoute, wayCategoryValues);

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      coordinates: mockRoute.slice(0, 3),
      wayCategoryValue: 10,
    });
    expect(result[1]).toEqual({
      coordinates: mockRoute.slice(3, 5),
      wayCategoryValue: 20,
    });
  });

  it("should skip invalid indices", () => {
    const wayCategoryValues = [
      [-1, 2, 10],  // startIdx < 0
      [1, 5, 20],   // endIdx >= routeCoords.length
      [3, 2, 30],   // startIdx >= endIdx
      [1, 3, 40],   // valid
    ];

    const result = handleRoute(mockRoute, wayCategoryValues);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      coordinates: mockRoute.slice(1, 4),
      wayCategoryValue: 40,
    });
  });

  it("should handle single-point slices", () => {
    const wayCategoryValues = [
      [2, 2, 15], // startIdx === endIdx
    ];

    const result = handleRoute(mockRoute, wayCategoryValues);

    // According to your function, startIdx >= endIdx is skipped, so result should be empty
    expect(result).toEqual([]);
  });

  it("should handle full route slice", () => {
    const wayCategoryValues = [
      [0, mockRoute.length - 1, 50],
    ];

    const result = handleRoute(mockRoute, wayCategoryValues);

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      coordinates: mockRoute,
      wayCategoryValue: 50,
    });
  });
});
