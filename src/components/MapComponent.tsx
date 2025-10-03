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

function InitialView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 2);
  }, [map, center]);
  return null;
}

export default function MapComponent({
  routeCoords = [],
  stopCoords = [],
  height = "100%",
  width = "100%",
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
    <MapContainer
      style={{ height, width }}
      key={routeCoords?.length ?? 0}
    >
      <TileLayer 
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" 
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />

      <InitialView center={[0, 0]} />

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
        >
          <Popup>
            {i === 0 ? "Start" : i === stopCoords.length - 1 ? "End" : `Stop ${i}`}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
