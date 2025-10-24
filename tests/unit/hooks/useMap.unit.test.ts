// __tests__/useMapState.test.tsx
import { renderHook, act } from "@testing-library/react";
import { useMapState } from "@/components/hooks/useMap";

describe("useMapState", () => {
  it("returns the correct initial state", () => {
    const { result } = renderHook(() => useMapState());

    expect(result.current.hoveredStopIndex).toBeNull();
    expect(result.current.isDraggingMarker).toBe(false);
    expect(result.current.routeValid).toBe(true);
    expect(result.current.routePlotted).toBe(false);
  });

  it("updates hoveredStopIndex correctly", () => {
    const { result } = renderHook(() => useMapState());

    act(() => {
      result.current.setHoveredStopIndex(2);
    });

    expect(result.current.hoveredStopIndex).toBe(2);
  });

  it("updates isDraggingMarker correctly", () => {
    const { result } = renderHook(() => useMapState());

    act(() => {
      result.current.setIsDraggingMarker(true);
    });

    expect(result.current.isDraggingMarker).toBe(true);
  });

  it("updates routeValid correctly", () => {
    const { result } = renderHook(() => useMapState());

    act(() => {
      result.current.setRouteValid(false);
    });

    expect(result.current.routeValid).toBe(false);
  });

  it("updates routePlotted correctly", () => {
    const { result } = renderHook(() => useMapState());

    act(() => {
      result.current.setRoutePlotted(true);
    });

    expect(result.current.routePlotted).toBe(true);
  });

  it("can handle multiple state updates together", () => {
    const { result } = renderHook(() => useMapState());

    act(() => {
      result.current.setHoveredStopIndex(1);
      result.current.setIsDraggingMarker(true);
      result.current.setRouteValid(false);
      result.current.setRoutePlotted(true);
    });

    expect(result.current.hoveredStopIndex).toBe(1);
    expect(result.current.isDraggingMarker).toBe(true);
    expect(result.current.routeValid).toBe(false);
    expect(result.current.routePlotted).toBe(true);
  });
});
