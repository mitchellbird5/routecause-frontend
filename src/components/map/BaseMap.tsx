import { MapContainer, TileLayer } from "react-leaflet";
import { useMapMarker } from "@/hooks/map/useMapMarker";
import { useIsMobile } from "@/hooks/utils/useIsMobile";
import { Latitude, Longitude } from "@/types/distance.types";
import { Route, CategorisedRoute } from "@/types/trip.types";

import MapCategorisedRoute from "./MapCategorisedRoute";
import { DraggableMarker } from "./MapMarker";

interface BaseMapProps {
  mapRef: React.MutableRefObject<L.Map | null>;
  routeCoords: Route | [];
  validCoords: Route | [];
  showCategorisedRoute: boolean;
  categorisedRouteCoords: CategorisedRoute[] | null;
  setMousePos: (pos: { x: number; y: number} | null) => void;
  setRouteHover: (v: boolean) => void;
  setHoverRef: (v: boolean) => void;
  setHoveredStopIndex?: (i: number | null) => void;
  isDraggingMarker?: boolean;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: [Latitude, Longitude], index: number) => void;
  tripLoading?: boolean;
}

export default function BaseMap({
  mapRef,
  routeCoords,
  validCoords,
  showCategorisedRoute,
  categorisedRouteCoords,
  setMousePos,
  setRouteHover,
  setHoverRef,
  setHoveredStopIndex,
  onMarkerDragEnd,
  isDraggingMarker,
  setIsDraggingMarker,
  tripLoading,
} : BaseMapProps) {
  const isMobile = useIsMobile();
  const marker = useMapMarker();

  return (
    <>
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

        <MapCategorisedRoute
          routeCoords={routeCoords}
          showCategorisedRoute={showCategorisedRoute}
          categorisedRouteCoords={categorisedRouteCoords}
          setMousePos={setMousePos}
          setRouteHover={setRouteHover}
        />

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
                      setHoverRef(true);
                      setHoveredStopIndex?.(i);
                    },
                    mouseout: () => {
                      setHoverRef(false);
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
    </>
  )
}