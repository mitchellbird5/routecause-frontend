// tests/unit/results/MapComponent.unit.test.tsx
import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import MapComponent from "@/components/results/MapComponent";
import { Coordinates } from "@/types/distance.types";
import { Stop } from "@/types/trip.types";

// --- Mock react-leaflet (fully ESM-safe) ---
jest.mock("react-leaflet", () => ({
  MapContainer: ({ children }: any) => <div data-testid="map-container">{children}</div>,
  TileLayer: () => <div data-testid="tile-layer" />,
  Polyline: ({ positions }: any) => <div data-testid="polyline">{JSON.stringify(positions)}</div>,
  useMap: () => ({
    flyTo: jest.fn(),
    flyToBounds: jest.fn(),
    getSize: () => ({ x: 500, y: 500 }),
    dragging: { disable: jest.fn(), enable: jest.fn() },
    panBy: jest.fn(),
    mouseEventToContainerPoint: jest.fn(),
    containerPointToLatLng: jest.fn((point: any) => ({ lat: point.y, lng: point.x })),
    whenReady: (fn: Function) => fn(),
  }),
}));

// --- Mock DraggableMarker ---
jest.mock("@/components/results/MapMarker", () => ({
  DraggableMarker: ({ position, extraEventHandlers, keyProp }: any) => (
    <div
      data-testid={`marker-${keyProp}`}
      data-pos={JSON.stringify(position)}
      onMouseOver={extraEventHandlers?.mouseover}
      onMouseOut={extraEventHandlers?.mouseout}
    />
  ),
}));

describe("MapComponent", () => {
  const stops: Stop[] = [
    { address: "A", coords: { latitude: 10, longitude: 20 } as Coordinates },
    { address: "B", coords: { latitude: 30, longitude: 40 } as Coordinates },
  ];
  const routeCoords: Coordinates[] = [
    { latitude: 10, longitude: 20 },
    { latitude: 30, longitude: 40 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders map container", () => {
    render(<MapComponent />);
    expect(screen.getByTestId("map-container")).toBeInTheDocument();
  });

  it("renders stops as DraggableMarker components", () => {
    render(<MapComponent stops={stops} />);
    stops.forEach((_, i) => {
      expect(screen.getByTestId(`marker-${i}`)).toBeInTheDocument();
    });
  });

  it("renders route as Polyline", () => {
    render(<MapComponent routeCoords={routeCoords} />);
    expect(screen.getByTestId("polyline")).toHaveTextContent(JSON.stringify([[10,20],[30,40]]));
  });

  it("displays loading overlay when loading=true", () => {
    render(<MapComponent loading />);
    expect(document.querySelector(".map-loading-overlay")).toBeInTheDocument();
  });

  it("blocks map button interaction when loading", () => {
    const onClearTrip = jest.fn();
    render(<MapComponent loading onClearTrip={onClearTrip} />);

    const resetBtn = document.querySelector(".reset-map-button") as HTMLButtonElement;
    const clearBtn = document.querySelector(".clear-trip-button") as HTMLButtonElement;

    const resetStyle = window.getComputedStyle(resetBtn).pointerEvents;
    const clearStyle = window.getComputedStyle(clearBtn).pointerEvents;

    expect(resetStyle).toBe("none");
    expect(clearStyle).toBe("none");
  });

  it("calls onClearTrip when Clear button is clicked", () => {
    const onClearTrip = jest.fn();
    render(<MapComponent onClearTrip={onClearTrip} />);
    const clearBtn = document.querySelector(".clear-trip-button") as HTMLButtonElement;
    fireEvent.click(clearBtn);
    expect(onClearTrip).toHaveBeenCalled();
  });

  it("renders warnings when appropriate", () => {
    render(<MapComponent shouldShowRouteWarning shouldShowVehicleWarning />);
    expect(document.querySelectorAll(".route-warning").length).toBe(2);
  });

  it("calls setHoveredStopIndex on marker hover", () => {
    const setHoveredStopIndex = jest.fn();
    render(<MapComponent stops={stops} setHoveredStopIndex={setHoveredStopIndex} />);
    const marker = screen.getByTestId("marker-0");
    fireEvent.mouseOver(marker);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(0);
    fireEvent.mouseOut(marker);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(null);
  });

  it("ignores invalid stop coordinates", () => {
    const invalidStops: Stop[] = [
      { address: "Invalid", coords: { latitude: 0, longitude: 0 } as Coordinates },
    ];
    render(<MapComponent stops={invalidStops} />);
    expect(screen.queryByTestId("marker-0")).not.toBeInTheDocument();
  });
});
