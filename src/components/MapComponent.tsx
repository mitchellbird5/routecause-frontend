import { useEffect } from "react";
import { MapContainer, TileLayer, Polyline, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

type OsrmRoute = [number, number][];

function FitBounds({ coords }: { coords: OsrmRoute }) {
  const map = useMap();

  useEffect(() => {
    if (coords.length > 0) {
      map.fitBounds(coords as any); // Leaflet expects LatLng tuples
    }
  }, [coords, map]);

  return null;
}

export default function MapComponent({ routeCoords }: { routeCoords: OsrmRoute }) {
  return (
    <MapContainer
      style={{ height: "500px", width: "100%" }}
      key={routeCoords.length} // Force remount when routeCoords changes
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {routeCoords.length > 0 && (
        <>
          <Polyline positions={routeCoords} pathOptions={{ color: "blue" }} />
          <FitBounds coords={routeCoords} />
        </>
      )}
    </MapContainer>
  );
}
