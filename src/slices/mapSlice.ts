export interface MapSlice {
  hoveredStopIndex: number | null;
  isDraggingMarker: boolean;
  routeValid: boolean;
  routePlotted: boolean;
  setHoveredStopIndex: (index: number | null) => void;
  setIsDraggingMarker: (dragging: boolean) => void;
  setRouteValid: (valid: boolean) => void;
  setRoutePlotted: (plotted: boolean) => void;
}

export const createMapSlice = (set: any): MapSlice => ({
  hoveredStopIndex: null,
  isDraggingMarker: false,
  routeValid: false,
  routePlotted: false,

  setHoveredStopIndex: (hoveredStopIndex) => set({ hoveredStopIndex }),
  setIsDraggingMarker: (isDraggingMarker) => set({ isDraggingMarker }),
  setRouteValid: (routeValid) => set({ routeValid }),
  setRoutePlotted: (routePlotted) => set({ routePlotted }),
});
