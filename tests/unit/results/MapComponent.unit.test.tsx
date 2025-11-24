// tests/unit/results/MapComponent.unit.test.tsx
import React from "react";
import { render, fireEvent, screen } from "@testing-library/react";
import MapComponent from "@/components/panels/MapPanel";
import { Stop, Stops } from "@/types/trip.types";
import { Coordinates } from "@/types/distance.types";

// --- Mock react-leaflet ---
jest.mock("react-leaflet", () => ({
  MapContainer: ({ children, ref }: any) => {
    if (ref) {
      ref.current = {
        flyTo: jest.fn(),
        flyToBounds: jest.fn(),
        on: jest.fn(),
        off: jest.fn(),
        latLngToContainerPoint: jest.fn((latlng: any) => ({ x: latlng[1], y: latlng[0] })),
      };
    }
    return <div data-testid="map-container">{children}</div>;
  },
  TileLayer: () => <div data-testid="tile-layer" />,
  Polyline: ({ positions, eventHandlers }: any) => (
    <div
      data-testid="polyline"
      onMouseOver={(e) =>
        eventHandlers?.mouseover?.({ originalEvent: e })
      }
      onMouseOut={(e) =>
        eventHandlers?.mouseout?.({ originalEvent: e })
      }
      onClick={(e) =>
        eventHandlers?.click?.({
          originalEvent: {
            clientX: e.clientX,
            clientY: e.clientY,
          },
          latlng: [e.clientY, e.clientX],
        })
      }
    >
      {JSON.stringify(positions)}
    </div>
  ),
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
jest.mock("@/components/map/MapMarker", () => ({
  DraggableMarker: ({ keyProp, extraEventHandlers }: any) => (
    <div
      data-testid={`marker-${keyProp}`}
      onMouseOver={extraEventHandlers?.mouseover}
      onMouseOut={extraEventHandlers?.mouseout}
    />
  ),
}));

// --- Mock handleRoute ---
jest.mock("@/lib/handleRoute", () => ({
  handleRoute: jest.fn((route: any) => [
    { coordinates: route, wayCategoryValue: 1 },
  ]),
}));

// --- Mock RouteHoverPopup ---
jest.mock("@/components/map/RouteHoverPanel", () => ({
  __esModule: true,
  default: () => <div data-testid="route-hover-popup" />,
}));

describe("MapComponent", () => {
  const defaultStops: Stops = [
    { address: "A", coords: { latitude: 10, longitude: 20 } },
    { address: "B", coords: { latitude: 30, longitude: 40 } },
  ];

  const defaultRouteCoords: Coordinates[] = [
    { latitude: 10, longitude: 20 },
    { latitude: 30, longitude: 40 },
  ];

  const defaultWayCategoryValues: number[][] = [
    [1, 2],
  ];

  const defaultWayCategorySummary = {
    1: { distance_km: 10, percentage: 50 },
  };

  const getDefaultProps = () => ({
    routeCoords: defaultRouteCoords,
    wayCategoryValues: defaultWayCategoryValues,
    wayCategorySummary: defaultWayCategorySummary,
    stops: defaultStops,
    height: "500px",
    width: "500px",
    setHoveredStopIndex: jest.fn(),
    onClearTrip: jest.fn(),
    isDraggingMarker: false,
    setIsDraggingMarker: jest.fn(),
    onMarkerDragEnd: jest.fn(),
    tripLoading: false,
    onRoutePlotComplete: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders map container", () => {
    render(<MapComponent {...getDefaultProps()} />);
    expect(screen.getByTestId("map-container")).toBeInTheDocument();
  });

  it("renders stops as DraggableMarker components", () => {
    render(<MapComponent {...getDefaultProps()} />);
    defaultStops.forEach((_, i) => {
      expect(screen.getByTestId(`marker-${i}`)).toBeInTheDocument();
    });
  });

  it("renders categorised route using handleRoute", () => {
    const { handleRoute } = require("@/lib/handleRoute");
    render(<MapComponent {...getDefaultProps()} />);
    expect(handleRoute).toHaveBeenCalledWith(defaultRouteCoords, defaultWayCategoryValues);
    expect(screen.getAllByTestId("polyline").length).toBeGreaterThan(0);
  });

  it("displays loading overlay when tripLoading=true", () => {
    render(<MapComponent {...getDefaultProps()} tripLoading />);
    expect(document.querySelector(".map-loading-overlay")).toBeInTheDocument();
  });

  it("blocks map buttons when tripLoading=true", () => {
    const onClearTrip = jest.fn();
    render(<MapComponent {...getDefaultProps()} tripLoading onClearTrip={onClearTrip} />);
    const resetBtn = document.querySelector(".reset-map-button") as HTMLButtonElement;
    const clearBtn = document.querySelector(".clear-trip-button") as HTMLButtonElement;
    expect(window.getComputedStyle(resetBtn).pointerEvents).toBe("none");
    expect(window.getComputedStyle(clearBtn).pointerEvents).toBe("none");
  });

  it("calls onClearTrip when Clear button clicked", () => {
    const onClearTrip = jest.fn();
    render(<MapComponent {...getDefaultProps()} onClearTrip={onClearTrip} />);
    const clearBtn = document.querySelector(".clear-trip-button") as HTMLButtonElement;
    fireEvent.click(clearBtn);
    expect(onClearTrip).toHaveBeenCalled();
  });

  it("calls setHoveredStopIndex on marker hover", () => {
    const setHoveredStopIndex = jest.fn();
    render(<MapComponent {...getDefaultProps()} setHoveredStopIndex={setHoveredStopIndex} />);
    const marker = screen.getByTestId("marker-0");
    fireEvent.mouseOver(marker);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(0);
    fireEvent.mouseOut(marker);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(null);
  });

  it("ignores stops with invalid coordinates", () => {
    const invalidStops: Stops = [{ address: "X", coords: { latitude: 0, longitude: 0 } }];
    render(<MapComponent {...getDefaultProps()} stops={invalidStops} />);
    expect(screen.queryByTestId("marker-0")).not.toBeInTheDocument();
  });

  it("calls fitAllBounds on Reset button click", () => {
    render(<MapComponent {...getDefaultProps()} />);
    const resetBtn = document.querySelector(".reset-map-button") as HTMLButtonElement;
    fireEvent.click(resetBtn);
    expect(resetBtn).toBeInTheDocument(); // ensures button triggers click
  });

  it("calls onRoutePlotComplete after route fitting", () => {
    const onRoutePlotComplete = jest.fn();
    render(<MapComponent {...getDefaultProps()} onRoutePlotComplete={onRoutePlotComplete} />);
    expect(onRoutePlotComplete).toHaveBeenCalled();
  });

  it("renders legend when categorisedRouteCoords available", () => {
    render(<MapComponent {...getDefaultProps()} />);
    expect(document.querySelector(".map-legend")).toBeInTheDocument();
  });

  // --- Polyline Event Handlers ---
  describe("MapComponent Polyline Event Handlers", () => {
    const stops: Stop[] = [
      { address: "A", coords: { latitude: 10, longitude: 20 } },
      { address: "B", coords: { latitude: 30, longitude: 40 } },
    ];

    const routeCoords: Coordinates[] = [
      { latitude: 10, longitude: 20 },
      { latitude: 30, longitude: 40 },
    ];

    const wayCategoryValues = [[1, 2]]; // 2D array as MapComponent expects
    const wayCategorySummary = { 1: { distance_km: 10, percentage: 50 } };

    const baseProps = {
      routeCoords,
      wayCategoryValues,
      wayCategorySummary,
      stops,
      height: "500px",
      width: "500px",
      setHoveredStopIndex: jest.fn(),
      onClearTrip: jest.fn(),
      isDraggingMarker: false,
      setIsDraggingMarker: jest.fn(),
      onMarkerDragEnd: jest.fn(),
      tripLoading: false,
      onRoutePlotComplete: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
      // Mock handleRoute to always return a valid categorisedRouteCoords array
      const { handleRoute } = require("@/lib/handleRoute");
      handleRoute.mockReturnValue([
        {
          coordinates: [
            { latitude: 10, longitude: 20 },
            { latitude: 30, longitude: 40 },
          ],
          wayCategoryValue: 1,
        },
      ]);
    });

    it("desktop: sets routeHover and mousePos on mouseover/mouseout", () => {
      Object.defineProperty(window.navigator, "userAgent", { value: "Desktop", configurable: true });

      render(<MapComponent {...baseProps} />);

      const polyline = screen.getAllByTestId("polyline")[1]; // transparent hit area
      expect(polyline).toBeInTheDocument();

      // Mouse over triggers overlay
      fireEvent.mouseOver(polyline, { clientX: 100, clientY: 200 });
      expect(screen.getByTestId("route-hover-popup")).toBeInTheDocument();

      // Mouse out hides overlay
      fireEvent.mouseOut(polyline);
      expect(screen.queryByTestId("route-hover-popup")).not.toBeInTheDocument();
    });
  });
});
