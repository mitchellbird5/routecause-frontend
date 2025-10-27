import { useTripStore } from "./useTripStore";

export const useMapStore = () => ({
  hoveredStopIndex: useTripStore((state) => state.hoveredStopIndex),
  setHoveredStopIndex: useTripStore((state) => state.setHoveredStopIndex),
  isDraggingMarker: useTripStore((state) => state.isDraggingMarker),
  setIsDraggingMarker: useTripStore((state) => state.setIsDraggingMarker),
  routeValid: useTripStore((state) => state.routeValid),
  setRouteValid: useTripStore((state) => state.setRouteValid),
  routePlotted: useTripStore((state) => state.routePlotted),
  setRoutePlotted: useTripStore((state) => state.setRoutePlotted),
});
