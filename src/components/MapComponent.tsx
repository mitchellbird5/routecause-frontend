"use client";

import {
  useEffect,
  useRef,
  useMemo,
  useState,
} from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  useMap,
  Marker,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  OsrmRoute,
  StopCoords,
  Coordinate,
} from "../types/trip.type";

interface MapComponentProps {
  routeCoords?: OsrmRoute;
  stopCoords?: StopCoords;
  height?: string;
  width?: string;
  hoveredStopIndex?: number | null;
  setHoveredStopIndex?: (i: number | null) => void;
  setStopCoords?: React.Dispatch<React.SetStateAction<StopCoords>>;
  onPlanTrip?: () => void;
  onClearTrip?: () => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: Coordinate, index: number) => void;
}

interface DraggableMarkerProps {
  keyProp: number;
  position: Coordinate;
  icon: L.DivIcon;
  extraEventHandlers?: Record<string, (...args: any[]) => void>;
  onMarkerDragEnd?: (newPos: Coordinate, index: number) => void;
  setHoveredStopIndex?: (i: number | null) => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
}

function FitBounds({ coords }: { coords: Coordinate[] }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length === 0) return;

    if (coords.length === 1) {
      map.flyTo(coords[0], 12, { duration: 1.5 }); // zoom level 12 for one marker
    } else {
      map.flyToBounds(coords as any, {
        padding: [50, 50],
      });
    }
  }, [coords, map]);

  return null;
}


const DraggableMarker: React.FC<DraggableMarkerProps> = ({
  keyProp,
  position,
  icon,
  extraEventHandlers = {},
  onMarkerDragEnd,
  setHoveredStopIndex,
  setIsDraggingMarker,
}) => {
  const markerRef = useRef<L.Marker | null>(null);
  const map = useMap();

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
      let currentLatLng: Coordinate = position;

      const lastMousePos = {
        current: map.mouseEventToContainerPoint(e.originalEvent),
      };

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
    [
      map,
      keyProp,
      setHoveredStopIndex,
      setIsDraggingMarker,
      onMarkerDragEnd,
      position,
    ]
  );

  const mergedEventHandlers = useMemo(
    () => ({
      mousedown: startDrag,
      ...extraEventHandlers,
    }),
    [startDrag, extraEventHandlers]
  );

  return (
    <Marker
      key={keyProp}
      draggable={false}
      eventHandlers={mergedEventHandlers}
      position={position}
      ref={markerRef}
      icon={icon}
    />
  );
};

export default function MapComponent({
  routeCoords = [],
  stopCoords = [],
  height = "100%",
  width = "100%",
  hoveredStopIndex,
  setHoveredStopIndex,
  setStopCoords,
  onMarkerDragEnd,
  onPlanTrip,
  onClearTrip,
}: MapComponentProps) {
  const [isDraggingMarker, setIsDraggingMarker] = useState(false);

  const marker: L.DivIcon = L.divIcon({
    html: `<div><img src="/images/map-marker.svg" style="width:30px;height:40px;" /></div>`,
    className: "custom-marker",
    iconSize: [50, 50],
    iconAnchor: [25, 40],
    popupAnchor: [0, -40],
  });

  // Auto recenter when stopCoords change
  const validCoords = stopCoords.filter(
    (coord) => coord[0] !== 0 && coord[1] !== 0
  );

  return (
    <div style={{ position: "relative", height, width }}>
      <MapContainer
        style={{ height: "100%", width: "100%" }}
        center={[0, 0]}
        zoom={2}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {routeCoords.length > 0 && (
          <>
            <Polyline positions={routeCoords} pathOptions={{ color: "blue" }} />
            <FitBounds coords={routeCoords} />
          </>
        )}

        {validCoords.map((coord, i) => (
          <DraggableMarker
            key={i}
            keyProp={i}
            position={coord}
            icon={marker}
            extraEventHandlers={{
              mouseover: () => setHoveredStopIndex?.(i),
              mouseout: () => {
                if (!isDraggingMarker) setHoveredStopIndex?.(null);
              },
            }}
            setHoveredStopIndex={setHoveredStopIndex}
            setIsDraggingMarker={setIsDraggingMarker}
            onMarkerDragEnd={onMarkerDragEnd}
          />
        ))}

        {validCoords.length > 0 && <FitBounds coords={validCoords} />}
      </MapContainer>

      <div className="map-button-overlay">
        <button
          className="route-button button plan-trip-button"
          onClick={onPlanTrip}
        >
          Plan Trip
        </button>
        <button
          className="route-button button clear-trip-button"
          onClick={onClearTrip}
        >
          Clear Trip
        </button>
      </div>
    </div>
  );
}
