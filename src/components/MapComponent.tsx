"use client";
import { useEffect } from "react";
import { MapContainer, TileLayer, Polyline, useMap } from "react-leaflet";
import { Builder } from "@builder.io/react";
import "leaflet/dist/leaflet.css";

export type OsrmRoute = [number, number][];

interface MapComponentProps {
  routeCoords?: OsrmRoute;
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
  height = "500px",
  width = "100%",
}: MapComponentProps) {
  return (
    <MapContainer
      style={{ height, width }}
      key={routeCoords?.length ?? 0}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <InitialView center={[0, 0]} />
      {routeCoords.length > 0 && (
        <>
          <Polyline positions={routeCoords} pathOptions={{ color: "blue" }} />
          <FitBounds coords={routeCoords} />
        </>
      )}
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
    { name: "height", type: "string", defaultValue: "500px" },
    { name: "width", type: "string", defaultValue: "100%" },
  ],
});
