"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { MapContainer, TileLayer, Polyline, useMap, Marker } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Stops, OsrmRoute } from "../types/trip.types";
import { Coordinates } from "../types/distance.types";
import { RefreshCw, MapPin, Trash2 } from "lucide-react";

interface MapComponentProps {
  routeCoords?: OsrmRoute;
  stops?: Stops;
  height?: string;
  width?: string;
  shouldShowRouteWarning?: boolean;
  shouldShowVehicleWarning?: boolean;
  setHoveredStopIndex?: (i: number | null) => void;
  onClearTrip?: () => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: Coordinates, index: number) => void;
  loading?: boolean;
  onRoutePlotComplete?: () => void; // <-- new
}

interface DraggableMarkerProps {
  keyProp: number;
  position: Coordinates;
  icon: L.DivIcon;
  extraEventHandlers?: Record<string, (...args: any[]) => void>;
  onMarkerDragEnd?: (newPos: Coordinates, index: number) => void;
  setHoveredStopIndex?: (i: number | null) => void;
  setIsDraggingMarker?: (dragging: boolean) => void;
  draggable?: boolean;
}

// --- FitBounds only reacts to changes in coords ---
interface FitBoundsProps {
  coords: Coordinates[];
  disabled?: boolean;
  onComplete?: () => void;
}

function FitBounds({ coords, disabled, onComplete }: FitBoundsProps) {
  const map = useMap();
  const prevCoordsRef = useRef<Coordinates[] | null>(null);

  useEffect(() => {
    if (!map || disabled || coords.length === 0) return;

    const sameCoords =
      prevCoordsRef.current &&
      prevCoordsRef.current.length === coords.length &&
      prevCoordsRef.current.every((c, i) => c[0] === coords[i][0] && c[1] === coords[i][1]);

    if (sameCoords) {
      onComplete?.();
      return;
    }

    prevCoordsRef.current = coords;

    if (coords.length === 1) {
      map.flyTo(coords[0], 12, { duration: 1.5 });
      setTimeout(() => onComplete?.(), 1500);
    } else {
      map.flyToBounds(coords as any, { padding: [50, 50] });
      setTimeout(() => onComplete?.(), 500);
    }
  }, [coords, map, disabled, onComplete]);

  return null;
}

// --- Draggable Marker ---
const DraggableMarker: React.FC<DraggableMarkerProps> = ({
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

  if (isMobile || !draggable) {
    return <Marker key={keyProp} position={position} icon={icon} ref={markerRef} />;
  }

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
      let currentLatLng: Coordinates = position;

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

// --- Main Map Component ---
export default function MapComponent({
  routeCoords = [],
  stops = [],
  height = "100%",
  width = "100%",
  shouldShowRouteWarning,
  shouldShowVehicleWarning,
  setHoveredStopIndex,
  onMarkerDragEnd,
  onClearTrip,
  setIsDraggingMarker,
  loading = false,
  onRoutePlotComplete,
}: MapComponentProps) {
  const [isDraggingMarkerState, setIsDraggingMarkerState] = useState(false);
  const mapRef = useRef<L.Map | null>(null);

  const marker: L.DivIcon = useMemo(
    () =>
      L.divIcon({
        html: `<div><img src="/images/map-marker.svg" style="width:30px;height:40px;" /></div>`,
        className: "custom-marker",
        iconSize: [50, 50],
        iconAnchor: [25, 40],
        popupAnchor: [0, -40],
      }),
    []
  );

  const validCoords = useMemo(
    () => stops.map((s) => s.coords).filter((c) => c[0] !== 0 && c[1] !== 0),
    [stops]
  );

  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

  // track if route & stops are plotted
  const [routeComplete, setRouteComplete] = useState(false);
  const [stopsComplete, setStopsComplete] = useState(false);

  useEffect(() => {
    if (routeComplete && stopsComplete) {
      onRoutePlotComplete?.();
    }
  }, [routeComplete, stopsComplete, onRoutePlotComplete]);

  const fitAllBounds = () => {
    if (!mapRef.current) return;
    const coords = [...validCoords, ...routeCoords].filter((c) => c[0] !== 0 && c[1] !== 0);
    if (coords.length === 0) return;

    if (coords.length === 1) mapRef.current.flyTo(coords[0], 12, { duration: 1.5 });
    else mapRef.current.flyToBounds(coords as any, { padding: [50, 50] });
  };

  return (
    <div className="map-section">
      <div style={{ position: "relative", height, width }}>
        {loading && (
          <div className="map-loading-overlay">
            <div className="spinner"></div>
          </div>
        )}

        <MapContainer
          ref={mapRef}
          style={{ height: "100%", width: "100%" }}
          center={[0, 0]}
          zoom={2}
          dragging={!loading}
          touchZoom={!loading}
          scrollWheelZoom={!loading}
          zoomControl={false}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {routeCoords.length > 0 && (
            <>
              <Polyline positions={routeCoords} pathOptions={{ color: "#0070f3" }} />
              <FitBounds
                coords={routeCoords}
                disabled={isDraggingMarkerState || loading}
                onComplete={() => setRouteComplete(true)}
              />
            </>
          )}

          {validCoords.map((coord, i) => (
            <DraggableMarker
              key={i}
              keyProp={i}
              position={coord}
              icon={marker}
              extraEventHandlers={
                !isMobile
                  ? {
                      mouseover: () => setHoveredStopIndex?.(i),
                      mouseout: () => {
                        if (!isDraggingMarkerState) setHoveredStopIndex?.(null);
                      },
                    }
                  : {}
              }
              setHoveredStopIndex={setHoveredStopIndex}
              setIsDraggingMarker={setIsDraggingMarkerState}
              onMarkerDragEnd={!isMobile ? onMarkerDragEnd : undefined}
              draggable={!isMobile}
            />
          ))}

          {validCoords.length > 0 && (
            <FitBounds
              coords={validCoords}
              disabled={isDraggingMarkerState || loading}
              onComplete={() => setStopsComplete(true)}
            />
          )}

          <div className="map-warnings">
            {shouldShowRouteWarning && !loading && (
              <div className="route-warning">⚠ Cannot plot route: missing or invalid stop.</div>
            )}
            {shouldShowVehicleWarning && !loading && (
              <div className="route-warning">⚠ Cannot plot route: select a vehicle.</div>
            )}
          </div>
          
        </MapContainer>

        {/* Reset View Button OVERLAYED on top-right of map */}
        <div className="map-button-overlay" style={{ pointerEvents: loading ? "none" : "auto" }}>
          <button className="map-button reset-map-button" onClick={fitAllBounds}>
            <RefreshCw size={20} strokeWidth={2} />
          </button>

          <button className="map-button clear-trip-button" onClick={onClearTrip}>
            <Trash2 size={20} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
