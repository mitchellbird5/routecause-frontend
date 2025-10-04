"use client";

import {
  useEffect,
  useState,
  useRef,
  useMemo,
  useCallback,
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
  onLocationUpdate?: (index: number, address: string) => void;
  onMarkerDragEnd?: (newPos: Coordinate, index: number) => void;
}

interface DraggableMarkerProps {
  keyProp: number;
  initialPosition: Coordinate;
  icon: L.DivIcon;
  extraEventHandlers?: { [key: string]: (...args: any[]) => void };
  onPositionChange?: (newPos: Coordinate, index: number) => void;
  onMarkerDragEnd?: (newPos: Coordinate, index: number) => void;
  setHoveredStopIndex?: (i: number | null) => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
}

function FitBounds({ coords }: { coords: OsrmRoute }) {
  const map = useMap();
  useEffect(() => {
    if (coords.length > 0) {
      map.fitBounds(coords as any);
    }
  }, [coords, map]);
  return null;
}

const DraggableMarker: React.FC<DraggableMarkerProps> = ({
  keyProp,
  initialPosition,
  icon,
  extraEventHandlers = {},
  onPositionChange,
  onMarkerDragEnd,
  setHoveredStopIndex,
  setIsDraggingMarker,
}) => {
  const [position, setPosition] = useState<Coordinate>(initialPosition);
  const markerRef = useRef<L.Marker | null>(null);
  const map = useMap();

  const startDrag = useCallback(
    (e: L.LeafletMouseEvent) => {
      e.originalEvent.preventDefault();
      map.dragging.disable();

      setIsDraggingMarker?.(true);

      if (!markerRef.current) return;

      const markerElement = markerRef.current.getElement();
      if (!markerElement) return;

      const rect = markerElement.getBoundingClientRect();
      const offsetX =
        e.originalEvent.clientX - (rect.left + rect.width / 2);
      const offsetY =
        e.originalEvent.clientY - (rect.top + rect.height / 2);

      const panMargin = 50;
      const panSpeed = 10;

      let animationId: number;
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

        if (panX !== 0 || panY !== 0) {
          map.panBy([panX, panY], { animate: false });
        }

        const adjustedPoint = L.point(
          point.x - offsetX,
          point.y - offsetY
        );
        const latlng = map.containerPointToLatLng(adjustedPoint);
        const newPos: Coordinate = [latlng.lat, latlng.lng];
        setPosition(newPos);
        onPositionChange?.(newPos, keyProp);

        animationId = requestAnimationFrame(autoPanAndDrag);
      };

      const onMouseMove = (moveEvent: MouseEvent) => {
        lastMousePos.current = map.mouseEventToContainerPoint(
          moveEvent
        );
      };

      const stopDrag = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", stopDrag);
        cancelAnimationFrame(animationId);
        map.dragging.enable();

        setIsDraggingMarker?.(false);
        setHoveredStopIndex?.(keyProp); // persist hover for dimming
        onMarkerDragEnd?.(position, keyProp);
      };

      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", stopDrag);

      animationId = requestAnimationFrame(autoPanAndDrag);
    },
    [
      map, 
      onPositionChange, 
      keyProp, 
      setHoveredStopIndex, 
      setIsDraggingMarker,
      onMarkerDragEnd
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
    html: `<div>
              <img src="/images/map-marker.svg" style="width:30px;height:40px;" />
          </div>`,
    className: "custom-marker",
    iconSize: [50, 50],
    iconAnchor: [25, 40],
    popupAnchor: [0, -40],
  });

  return (
    <div style={{ position: "relative", height, width }}>
      <MapContainer
        style={{ height: "100%", width: "100%" }}
        key={routeCoords?.length ?? 0}
        center={[0, 0]}
        zoom={2}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {routeCoords.length > 0 && (
          <>
            <Polyline
              positions={routeCoords}
              pathOptions={{ color: "blue" }}
            />
            <FitBounds coords={routeCoords} />
          </>
        )}

        {stopCoords.map((coord, i) => (
          <DraggableMarker
            keyProp={i}
            initialPosition={coord}
            icon={marker}
            extraEventHandlers={{
              mouseover: () => setHoveredStopIndex?.(i),
              mouseout: () => {
                if (!isDraggingMarker) setHoveredStopIndex?.(null);
              },
            }}
            setHoveredStopIndex={setHoveredStopIndex}
            setIsDraggingMarker={setIsDraggingMarker}
            onPositionChange={(pos, index) => {
              if (setStopCoords) {
                setStopCoords((prev) => {
                  const updated = [...prev];
                  updated[index] = pos;
                  return updated;
                });
              }
            }}
            onMarkerDragEnd={onMarkerDragEnd}
          />
        ))}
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
