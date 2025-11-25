import { useMemo } from "react";
import L from "leaflet";

export function useMapMarker(): L.DivIcon {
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
  
    return marker;
}