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
import { Builder } from "@builder.io/react";
import "leaflet/dist/leaflet.css";
import L from "leaflet"
import {
  OsrmRoute,
  StopCoords
} from "../types/trip.type"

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
    map.setView(center, 2); // zoom level = 2
  }, [map, center]);
  return null;
}

export default function MapComponent({
  routeCoords = [],
  stopCoords = [],
  height = "100%",
  width = "100%",
}: MapComponentProps) {

  const markerIcons = {
    first: new L.Icon({
      iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x-green.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    }),
    last: new L.Icon({
      iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x-red.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    }),
    middle: new L.Icon({
      iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x-blue.png",
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    }),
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
            {i === 0
              ? "Start"
              : i === stopCoords.length - 1
              ? "End"
              : `Stop ${i}`}
          </Popup>
        </Marker>
      ))}

    </MapContainer>
  );
}

Builder.registerComponent(MapComponent, {
  name: "Map Component",
  inputs: [
    {
      name: "routeCoords",
      type: "array",
      subFields: [
        { name: "0", type: "number" },
        { name: "1", type: "number" },
      ],
    },
    { name: "height", type: "string", defaultValue: "100%" },
    { name: "width", type: "string", defaultValue: "100%" },
  ],
});
