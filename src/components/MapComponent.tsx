"use client";
import { useEffect } from "react";
import { 
  MapContainer, 
  TileLayer,
  Polyline, 
  useMap,
  Marker,
  Popup 
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import {
  OsrmRoute,
  StopCoords
} from "../types/trip.type";

interface MapComponentProps {
  routeCoords?: OsrmRoute;
  stopCoords?: StopCoords;
  height?: string;
  width?: string;
  hoveredStopIndex?: number | null;
  setHoveredStopIndex?: (i: number | null) => void;
  onPlanTrip?: () => void;
  onClearTrip?: () => void;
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

export default function MapComponent({
  routeCoords = [],
  stopCoords = [],
  height = "100%",
  width = "100%",
  hoveredStopIndex,
  setHoveredStopIndex,
  onPlanTrip,
  onClearTrip,
}: MapComponentProps) {
  const createSvgIcon = (colorClass: string) => {
    return new L.Icon({
      iconUrl: "/images/map-marker.svg", // your SVG file
      iconSize: [30, 40], // fixed size
      iconAnchor: [15, 40], // bottom center
      popupAnchor: [0, -40],
      className: colorClass,
    });
  };

  const markerIcons = {
    first: createSvgIcon("marker-green"),
    middle: createSvgIcon("marker-blue"),
    last: createSvgIcon("marker-red"),
  };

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
            <Polyline positions={routeCoords} pathOptions={{ color: "blue" }} />
            <FitBounds coords={routeCoords} />
          </>
        )}

        {stopCoords.map((coord, i) => (
          <Marker
            key={i}
            position={coord}
            icon={
              i === 0
                ? markerIcons.first
                : i === stopCoords.length - 1
                ? markerIcons.last
                : markerIcons.middle
            }
            eventHandlers={{
              mouseover: () => setHoveredStopIndex?.(i),
              mouseout: () => setHoveredStopIndex?.(null),
            }}
          >
            <Popup>
              {i === 0 ? "Start" : i === stopCoords.length - 1 ? "End" : `Stop ${i}`}
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Buttons overlay inside map */}
      <div
        style={{
          position: "absolute",
          bottom: "10px",
          left: "10px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          zIndex: 1000,
        }}
      >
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
