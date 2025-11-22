"use client";

import { useEffect, useRef, useMemo, useState, useCallback } from "react";
import { MapContainer, TileLayer, Polyline } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Stops, Route } from "../../types/trip.types";
import { Latitude, Longitude } from "../../types/distance.types";
import { RefreshCw, Trash2 } from "lucide-react";
import { DraggableMarker } from "../map/MapMarker";
import { handleRoute } from "@/lib/handleRoute";
import { pickColorForValue } from "../../types/trip.types";
import { ORS_WAYCATEGORY } from "@/types/trip.types";
import Legend from "../map/MapLegend";

interface MapComponentProps {
  routeCoords?: Route;
  wayCategoryValues?: number[][];
  stops?: Stops;
  height?: string;
  width?: string;
  setHoveredStopIndex?: (i: number | null) => void;
  onClearTrip?: () => void;
  isDraggingMarker?: boolean;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: [Latitude, Longitude], index: number) => void;
  tripLoading?: boolean;
  onRoutePlotComplete?: () => void;
}

export default function MapComponent({
  routeCoords = [],
  wayCategoryValues,
  stops = [],
  height = "100%",
  width = "100%",
  setHoveredStopIndex,
  onMarkerDragEnd,
  onClearTrip,
  isDraggingMarker,
  setIsDraggingMarker,
  tripLoading = false,
  onRoutePlotComplete,
}: MapComponentProps) {
  const mapRef = useRef<L.Map | null>(null);

  // --- Interaction & auto-fit state ---
  const userInteractingRef = useRef(false);
  const hoverRef = useRef(false);
  const hasAutoFittedRef = useRef(false);

  const validCoords = useMemo(
    () => stops.map((s) => s.coords).filter((c) => c.latitude !== 0 && c.longitude !== 0),
    [stops]
  );

  const isMobile = /Mobi|Android/i.test(navigator.userAgent);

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

  const [routeComplete, setRouteComplete] = useState(false);

  // --- Fit map bounds ---
  const fitAllBounds = useCallback(() => {
    if (!mapRef.current) return;
    if (userInteractingRef.current || isDraggingMarker || hoverRef.current) return;

    const coords = [...validCoords, ...routeCoords].filter(
      (c) => c.latitude !== 0 && c.longitude !== 0
    );
    if (coords.length === 0) return;

    if (coords.length === 1) {
      mapRef.current.flyTo([coords[0].latitude, coords[0].longitude], 12, { duration: 1.5 });
    } else {
      const boundsCoords: [number, number][] = coords.map((c) => [c.latitude, c.longitude]);
      mapRef.current.flyToBounds(boundsCoords as [number, number][], { padding: [50, 50] });
    }

    hasAutoFittedRef.current = true;
    setRouteComplete(true);
  }, [validCoords, routeCoords, isDraggingMarker]);

  // --- Track map interactions ---
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    const start = () => (userInteractingRef.current = true);
    const end = () => setTimeout(() => (userInteractingRef.current = false), 100);

    map.on("dragstart zoomstart", start);
    map.on("dragend zoomend", end);

    return () => {
      map.off("dragstart zoomstart", start);
      map.off("dragend zoomend", end);
    };
  }, []);

  // --- Auto-fit on route/stops change ---
  useEffect(() => {
    hasAutoFittedRef.current = false;
    fitAllBounds();
  }, [validCoords, routeCoords, tripLoading, fitAllBounds]);

  // --- Callback when route complete ---
  useEffect(() => {
    if (routeComplete) {
      onRoutePlotComplete?.();
    }
  }, [routeComplete, onRoutePlotComplete]);

  const categorisedRouteCoords = useMemo(() => {
    if (!wayCategoryValues || wayCategoryValues.length === 0) return null;
    if (!routeCoords || routeCoords.length === 0) return null;

    return handleRoute(routeCoords, wayCategoryValues);
  }, [routeCoords, wayCategoryValues]);

  return (
    <div className="map-section">
      <div style={{ position: "relative", height, width }}>
        {tripLoading && (
          <div className="map-loading-overlay">
            <div className="map-spinner" aria-label="Map Section Spinner"></div>
            <p className="text-black !important text-center">
              This can sometimes take several minutes...
            </p>
          </div>
        )}

        <div className="map-warning-portal" />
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
          <TileLayer
            className=".leaflet-control-attribution"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openrouteservice.org">OpenRouteService</a> by <a href="https://www.heigit.org/">HeiGIT</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />

          {categorisedRouteCoords && categorisedRouteCoords.map((seg, i) => (
            <Polyline
              key={i}
              positions={seg.coordinates.map(c => [c.latitude, c.longitude] as [number, number])}
              pathOptions={{
                color: pickColorForValue(seg.wayCategoryValue),
                opacity: 0.9
              }}
            />
          ))}

          {/* fallback */}
          {!categorisedRouteCoords && routeCoords.length > 0 && (
            <Polyline
              positions={routeCoords.map(({ latitude, longitude }) => [latitude, longitude] as [number, number])}
              pathOptions={{
                color: "#0070f3"
              }}
            />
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
                      mouseover: () => {
                        hoverRef.current = true;
                        setHoveredStopIndex?.(i);
                      },
                      mouseout: () => {
                        hoverRef.current = false;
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
        </MapContainer>

        {categorisedRouteCoords && (
          <Legend 
            categories={ORS_WAYCATEGORY} 
            values={[
              ...new Set(
                categorisedRouteCoords.map(c => c.wayCategoryValue)
              )
            ]}
          />
        )}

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