import { Latitude, Longitude } from "../../types/distance.types";
import { useEffect, useRef, useMemo } from "react";
import { useMap, Marker } from "react-leaflet";
import L from "leaflet";

export interface DraggableMarkerProps {
  keyProp: number;
  position: [Latitude, Longitude];
  icon: L.DivIcon;
  extraEventHandlers?: Record<string, (event: L.LeafletEvent) => void>;
  onMarkerDragEnd?: (newPos: [Latitude, Longitude], index: number) => void;
  setHoveredStopIndex?: (i: number | null) => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
  draggable?: boolean;
}

// --- Draggable Marker ---
export const DraggableMarker: React.FC<DraggableMarkerProps> = ({
  keyProp,
  position,
  icon,
  extraEventHandlers = {},
  onMarkerDragEnd,
  setHoveredStopIndex,
  setIsDraggingMarker,
  draggable = true,
}) => {
  const markerRef = useRef<L.Marker | null>(null);
  const map = useMap();
  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

  useEffect(() => {
    if (markerRef.current) markerRef.current.setLatLng(position);
  }, [position]);

  const startDrag = useMemo(
    () => (e: L.LeafletMouseEvent) => {
      e.originalEvent.preventDefault();
      map.dragging.disable();
      setIsDraggingMarker?.(true);

      if (!markerRef.current) return;
      const markerElement = markerRef.current.getElement();
      if (!markerElement) return;

      const rect = markerElement.getBoundingClientRect();
      const offsetX = e.originalEvent.clientX - (rect.left + rect.width / 2);
      const offsetY = e.originalEvent.clientY - (rect.top + rect.height / 2);

      const panMargin = 50;
      const panSpeed = 10;
      let animationId: number;
      let currentLatLng: [Latitude, Longitude] = position;

      const lastMousePos = { current: map.mouseEventToContainerPoint(e.originalEvent) };

      const autoPanAndDrag = () => {
        if (!lastMousePos.current) return;

        const point = lastMousePos.current;
        const mapSize = map.getSize();

        let panX = 0;
        let panY = 0;
        if (point.x < panMargin) panX = -panSpeed;
        else if (point.x > mapSize.x - panMargin) panX = panSpeed;
        if (point.y < panMargin) panY = -panSpeed;
        else if (point.y > mapSize.y - panMargin) panY = panSpeed;

        if (panX !== 0 || panY !== 0) map.panBy([panX, panY], { animate: false });

        const adjustedPoint = L.point(point.x - offsetX, point.y - offsetY);
        const latlng = map.containerPointToLatLng(adjustedPoint);
        currentLatLng = [latlng.lat, latlng.lng];

        markerRef.current?.setLatLng(latlng);
        animationId = requestAnimationFrame(autoPanAndDrag);
      };

      const onMouseMove = (moveEvent: MouseEvent) => {
        lastMousePos.current = map.mouseEventToContainerPoint(moveEvent);
      };

      const stopDrag = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", stopDrag);
        cancelAnimationFrame(animationId);
        map.dragging.enable();
        setIsDraggingMarker?.(false);
        setHoveredStopIndex?.(keyProp);
        onMarkerDragEnd?.(currentLatLng, keyProp);
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", stopDrag);
      animationId = requestAnimationFrame(autoPanAndDrag);
    },
    [map, keyProp, setHoveredStopIndex, setIsDraggingMarker, onMarkerDragEnd, position]
  );

  const mergedEventHandlers = useMemo(
    () => ({ mousedown: startDrag, ...extraEventHandlers }),
    [startDrag, extraEventHandlers]
  );

  if (isMobile || !draggable) {
    return <Marker key={keyProp} position={position} icon={icon} ref={markerRef} />;
  }

  return (
    <Marker
      key={keyProp}
      draggable={false}
      position={position}
      ref={markerRef}
      icon={icon}
      eventHandlers={mergedEventHandlers}
    />
  );
};