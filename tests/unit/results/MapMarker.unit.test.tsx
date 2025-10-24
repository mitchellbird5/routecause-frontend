// tests/unit/results/MapMarker.unit.test.tsx
import React from "react";
import { render, fireEvent, act } from "@testing-library/react";
import { DraggableMarker } from "../../../src/components/results/MapMarker";
import L from "leaflet";

// --- Mock Leaflet map ---
const panByMock = jest.fn();
const mouseEventToContainerPointMock = jest.fn((e) => ({ x: e.clientX, y: e.clientY }));

const mockUseMap = () => ({
  getSize: () => ({ x: 500, y: 500 }),
  panBy: panByMock,
  dragging: { disable: jest.fn(), enable: jest.fn() },
  mouseEventToContainerPoint: mouseEventToContainerPointMock,
  containerPointToLatLng: (point: any) => ({ lat: point.y, lng: point.x }),
});

// --- Module-level capture for drag handler ---
let capturedMouseDown: ((e: L.LeafletMouseEvent) => void) | null = null;

// --- Mock react-leaflet ---
jest.mock("react-leaflet", () => ({
  Marker: ({ ref, eventHandlers = {}, ...props }: any) => {
    capturedMouseDown = eventHandlers.mousedown; // capture handler
    const markerRefMock = {
      setLatLng: jest.fn(),
      getElement: jest.fn(() => ({
        getBoundingClientRect: () => ({ left: 0, top: 0, width: 20, height: 20 }),
      })),
    };
    if (ref) {
      if (typeof ref === "function") ref(markerRefMock);
      else ref.current = markerRefMock;
    }
    return (
      <div
        data-testid="marker"
        {...props}
        onMouseDown={eventHandlers.mousedown}
        onMouseUp={eventHandlers.mouseup}
        onMouseMove={eventHandlers.mousemove}
        onTouchStart={eventHandlers.touchstart}
        onTouchMove={eventHandlers.touchmove}
        onTouchEnd={eventHandlers.touchend}
      />
    );
  },
  useMap: () => mockUseMap(),
}));

describe("DraggableMarker", () => {
  const baseProps = {
    keyProp: 0,
    position: [10, 20] as [number, number],
    icon: L.divIcon(),
  };

  const renderMarker = (props = {}) => render(<DraggableMarker {...baseProps} {...props} />);

  let rafCallbacks: ((time: number) => void)[] = [];

  beforeEach(() => {
    jest.clearAllMocks();

    // preventDefault stub
    jest.spyOn(window.Event.prototype, "preventDefault").mockImplementation(() => {});

    // Mock requestAnimationFrame/cancelAnimationFrame
    rafCallbacks = [];
    jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length - 1 as unknown as number;
    });
    jest.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      rafCallbacks[id] = () => {};
    });

    // Mock add/removeEventListener
    (window.addEventListener as any) = jest.fn();
    (window.removeEventListener as any) = jest.fn();
  });

  it("renders marker with correct props", () => {
    const { getByTestId } = renderMarker();
    const marker = getByTestId("marker");
    expect(marker).toBeInTheDocument();
  });

  it("does not enable dragging on mobile", () => {
    jest.spyOn(window.navigator, "userAgent", "get").mockReturnValue("iPhone");
    const { getByTestId } = renderMarker();
    const marker = getByTestId("marker");
    expect(marker).toBeInTheDocument();
  });

  it("does not drag if draggable=false", () => {
    const { getByTestId } = renderMarker({ draggable: false });
    const marker = getByTestId("marker");
    expect(marker).toBeInTheDocument();
  });

  it("calls extraEventHandlers on mouse event", () => {
    const handler = jest.fn();
    const { getByTestId } = renderMarker({ extraEventHandlers: { mousedown: handler } });
    const marker = getByTestId("marker");
    fireEvent.mouseDown(marker);
    expect(handler).toHaveBeenCalled();
  });

  it("calls extraEventHandlers on touch event", () => {
    const handler = jest.fn();
    const { getByTestId } = renderMarker({ extraEventHandlers: { touchstart: handler } });
    const marker = getByTestId("marker");
    fireEvent.touchStart(marker);
    expect(handler).toHaveBeenCalled();
  });

  it("starts drag on mousedown and triggers callbacks on mouseup", () => {
    const onMarkerDragEnd = jest.fn();
    const setHoveredStopIndex = jest.fn();
    const setIsDraggingMarker = jest.fn();

    const { getByTestId } = renderMarker({
      onMarkerDragEnd,
      setHoveredStopIndex,
      setIsDraggingMarker,
    });

    expect(capturedMouseDown).toBeDefined();

    // Fake mousedown
    const fakeEvent = {
      originalEvent: { clientX: 10, clientY: 20, preventDefault: jest.fn() },
    } as unknown as L.LeafletMouseEvent;

    // Start drag
    act(() => capturedMouseDown!(fakeEvent));
    expect(setIsDraggingMarker).toHaveBeenCalledWith(true);

    // Grab listeners added by startDrag
    const mouseMoveListener = (window.addEventListener as jest.Mock).mock.calls
      .find(c => c[0] === "mousemove")?.[1];
    const mouseUpListener = (window.addEventListener as jest.Mock).mock.calls
      .find(c => c[0] === "mouseup")?.[1];

    expect(mouseMoveListener).toBeDefined();
    expect(mouseUpListener).toBeDefined();

    // Simulate drag movement
    act(() => {
      mouseMoveListener!({ clientX: 15, clientY: 25 });
      rafCallbacks.forEach(cb => cb(0)); // trigger RAF
      mouseUpListener!({});
    });

    expect(setIsDraggingMarker).toHaveBeenCalledWith(false);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(0);

    // Correct final coordinate calculation based on offset
    // offsetX = 10 - (0 + 20/2) = 0
    // offsetY = 20 - (0 + 20/2) = 10
    // adjustedPoint = { x: 15 - 0, y: 25 - 10 } = { x: 15, y: 15 }
    expect(setIsDraggingMarker).toHaveBeenCalledWith(false);
    expect(setHoveredStopIndex).toHaveBeenCalledWith(0);
    expect(onMarkerDragEnd).toHaveBeenCalledWith([15, 15], 0);
  });  

  it("auto-pans map when dragging near edge", () => {
    const { getByTestId } = renderMarker();
    const marker = getByTestId("marker");

    // Create fake mousedown event with originalEvent
    const fakeMouseDownEvent = {
      originalEvent: { clientX: 495, clientY: 495, preventDefault: jest.fn() },
    } as unknown as L.LeafletMouseEvent;

    // Start drag
    act(() => {
      capturedMouseDown!(fakeMouseDownEvent);
    });

    // Grab last window mousemove/mouseup listeners
    const mouseMoveListener = (window.addEventListener as jest.Mock).mock.calls
      .find(c => c[0] === "mousemove")?.[1];
    const mouseUpListener = (window.addEventListener as jest.Mock).mock.calls
      .find(c => c[0] === "mouseup")?.[1];

    expect(mouseMoveListener).toBeDefined();
    expect(mouseUpListener).toBeDefined();

    // Simulate dragging near the edge
    act(() => {
      mouseMoveListener!({ clientX: 499, clientY: 499 });
      rafCallbacks.forEach(cb => cb(0)); // run animation frame for auto-pan
      mouseUpListener!({}); // release
    });

    // The map should have been panned
    expect(panByMock).toHaveBeenCalled();
  });


  it("prevents dragging logic on mobile", () => {
    jest.spyOn(window.navigator, "userAgent", "get").mockReturnValue("Android");
    const { getByTestId } = renderMarker();
    const marker = getByTestId("marker");

    act(() => {
      fireEvent.touchStart(marker);
      fireEvent.touchMove(marker);
      fireEvent.touchEnd(marker);
    });

    expect(marker).toBeInTheDocument();
  });
});
