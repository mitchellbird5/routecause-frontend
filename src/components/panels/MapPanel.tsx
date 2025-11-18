"use client";

import { useEffect, useRef, useMemo, useState } from "react";
import { MapContainer, TileLayer, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Stops, OsrmRoute } from "../../types/trip.types";
import { Coordinates, Latitude, Longitude } from "../../types/distance.types";
import { RefreshCw, Trash2 } from "lucide-react";
import { DraggableMarker } from "../map/MapMarker";

interface MapComponentProps {
  routeCoords?: OsrmRoute;
  stops?: Stops;
  height?: string;
  width?: string;
  shouldShowRouteWarning?: boolean;
  shouldShowVehicleWarning?: boolean;
  outOfBoundsMessage?: string | null;
  setHoveredStopIndex?: (i: number | null) => void;
  onClearTrip?: () => void;
  isDraggingMarker?: boolean;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: [Latitude, Longitude], index: number) => void;
  tripLoading?: boolean;
  onRoutePlotComplete?: () => void; // <-- new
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
      prevCoordsRef.current.every(
        (c, i) =>
          c.latitude === coords[i].latitude &&
          c.longitude === coords[i].longitude
      );

    if (sameCoords) {
      onComplete?.();
      return;
    }

    prevCoordsRef.current = coords;

    const toTuple = (c: Coordinates): [Latitude, Longitude] => [c.latitude, c.longitude];

    const fly = () => {
      // Defensive: ensure array has at least 1 element
      if (coords.length === 0) return;

      // Single point
      if (coords.length === 1) {
        const point = toTuple(coords[0]);
        map.flyTo(point, 12, { duration: 1.5 });
        const timeout = setTimeout(() => onComplete?.(), 1500);
        return () => clearTimeout(timeout);
      }

      // Multiple points: at least 2
      if (coords.length >= 2) {
        const start = toTuple(coords[0]);
        const end = toTuple(coords[coords.length - 1]);

        // Defensive: check for undefined coordinates
        if (!start || !end || start.some((n) => n === undefined) || end.some((n) => n === undefined))
          return;

        const bounds = L.latLngBounds([start, end]);
        map.flyToBounds(bounds, { padding: [50, 50] });
        const timeout = setTimeout(() => onComplete?.(), 500);
        return () => clearTimeout(timeout);
      }
    };

    map.whenReady(fly);
  }, [coords, map, disabled, onComplete]);

  return null;
}



// --- Main Map Component ---
export default function MapComponent({
  routeCoords = [],
  stops = [],
  height = "100%",
  width = "100%",
  shouldShowRouteWarning,
  shouldShowVehicleWarning,
  outOfBoundsMessage,
  setHoveredStopIndex,
  onMarkerDragEnd,
  onClearTrip,
  isDraggingMarker,
  setIsDraggingMarker,
  tripLoading = false,
  onRoutePlotComplete,
}: MapComponentProps) {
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
    () => stops.map((s) => s.coords).filter((c) => c.latitude !== 0 && c.longitude !== 0),
    [stops]
  );

  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

  // track if route & stops are plotted
  const [routeComplete, setRouteComplete] = useState(false);
  const [stopsComplete] = useState(false);

  useEffect(() => {
    if (routeComplete && stopsComplete) {
      onRoutePlotComplete?.();
    }
  }, [routeComplete, stopsComplete, onRoutePlotComplete]);

  const fitAllBounds = () => {
    if (!mapRef.current) return;
    const coords = [...validCoords, ...routeCoords].filter((c) => c.latitude !== 0 && c.longitude !== 0);
    if (coords.length === 0) return;

    if (coords.length === 1) mapRef.current.flyTo([coords[0].latitude, coords[0].longitude], 12, { duration: 1.5 });
    else {
      const boundsCoords: [number, number][] = coords.map(c => [c.latitude, c.longitude]);
      mapRef.current.flyToBounds(boundsCoords as [number, number][], { padding: [50, 50] });
    } 
  };

  const validStopCoordinates: Coordinates[] = stops
  .map((stop) => stop.coords)
  .filter(
    (coord) => coord.latitude !== 0 || coord.longitude !== 0
  );

  return (
    <div className="map-section">
      <div style={{ position: "relative", height, width }}>
        {tripLoading && (
          <div className="map-loading-overlay">
            <div 
            className="map-spinner"
            aria-label = "Map Section Spinner"
            >
            </div>
            <p className="text-black !important text-center">
              This can sometimes take several minutes...
            </p>
          </div>
        )}

        <MapContainer
          ref={mapRef}
          style={{ height: "100%", width: "100%" }}
          center={[0, 0]}
          zoom={2}
          dragging={!tripLoading}
          touchZoom={!tripLoading}
          scrollWheelZoom={!tripLoading}
          zoomControl={false}
        >
          <TileLayer className=".leaflet-control-attribution"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openrouteservice.org">OpenRouteService</a> by <a href="https://www.heigit.org/">HeiGIT</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {routeCoords.length==0 &&
            <FitBounds
              coords={validStopCoordinates}
              disabled={isDraggingMarker || tripLoading}
              onComplete={() => setRouteComplete(true)}
            />
          }
          

          {routeCoords.length > 0 && (
            <>
              <Polyline
                positions={routeCoords.map(({ latitude, longitude }) => [latitude, longitude] as [number, number])}
                pathOptions={{ color: "#0070f3" }}
              />
              <FitBounds
                coords={routeCoords}
                disabled={isDraggingMarker || tripLoading}
                onComplete={() => setRouteComplete(true)}
              />
            </>
          )}

          {validCoords.map((coord, i) => (
            <DraggableMarker
              key={i}
              keyProp={i}
              position={[coord.latitude, coord.longitude]}
              icon={marker}
              extraEventHandlers={
                !isMobile
                  ? {
                      mouseover: () => setHoveredStopIndex?.(i),
                      mouseout: () => {
                        if (!isDraggingMarker) setHoveredStopIndex?.(null);
                      },
                    }
                  : {}
              }
              setHoveredStopIndex={setHoveredStopIndex}
              setIsDraggingMarker={setIsDraggingMarker}
              onMarkerDragEnd={!isMobile ? onMarkerDragEnd : undefined}
              draggable={!isMobile}
            />
          ))}

          <div className="map-warnings">
            {shouldShowRouteWarning && !tripLoading && (
              <div className="route-warning">⚠ Cannot plot route: missing or invalid stop.</div>
            )}
            {shouldShowVehicleWarning && !tripLoading && (
              <div className="route-warning">⚠ Cannot plot route: select a vehicle.</div>
            )}
            {outOfBoundsMessage && !tripLoading && (
              <div className="route-warning">⚠ {outOfBoundsMessage}.</div>
            )}
          </div>
          
        </MapContainer>

        {/* Reset View Button OVERLAYED on top-right of map */}
        <div className="map-button-overlay" style={{ pointerEvents: tripLoading ? "none" : "auto" }}>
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
