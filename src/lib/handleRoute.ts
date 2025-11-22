import { Route, CategorisedRoute } from "@/types/trip.types"

export function handleRoute(
  routeCoords: Route,
  wayCategoryValues: number[][]
): CategorisedRoute[] {

  const result: { coordinates: Route; wayCategoryValue: number }[] = [];

  for (const [startIdx, endIdx, value] of wayCategoryValues) {
    if (
      startIdx < 0 ||
      endIdx >= routeCoords.length ||
      startIdx >= endIdx
    ) {
      continue;
    }

    const coordsSlice = routeCoords.slice(startIdx, endIdx + 1);

    result.push({
      coordinates: coordsSlice,
      wayCategoryValue: value,
    });
  }

  return result;
}