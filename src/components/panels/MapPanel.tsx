"use client";

import React, { useRef, } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { Stops, Route, WayCategorySummary } from "../../types/trip.types";
import { Latitude, Longitude } from "../../types/distance.types";
import { useValidCoords } from "@/hooks/map/useValidCoords";
import { useFitAllBounds } from "@/hooks/map/useFitAllBounds";
import { useCategorisedRoute } from "@/hooks/map/useCategorisedRoute";
import { useRouteHoverUIState } from "@/hooks/map/useRouteHoverUIState";

import MapLoading from "../map/MapLoading";
import BaseMap from "../map/BaseMap";
import MapOverlay from "../map/MapOverlay";

export interface MapComponentProps {
  routeCoords: Route | [];
  wayCategoryValues: number[][] | null;
  wayCategorySummary: Record<string, WayCategorySummary> | null;
  useCategories: boolean;
  stops?: Stops;
  setHoveredStopIndex?: (i: number | null) => void;
  onClearTrip: () => void;
  isDraggingMarker?: boolean;
  setIsDraggingMarker?: (dragging: boolean) => void;
  onMarkerDragEnd?: (newPos: [Latitude, Longitude], index: number) => void;
  tripLoading?: boolean;
  onRoutePlotComplete?: () => void;
}

export default function MapComponent({
  routeCoords,
  wayCategoryValues,
  wayCategorySummary,
  useCategories,
  stops = [],
  setHoveredStopIndex,
  onMarkerDragEnd,
  onClearTrip,
  isDraggingMarker,
  setIsDraggingMarker,
  tripLoading = false,
  onRoutePlotComplete,
}: MapComponentProps) {
  const mapRef = useRef<L.Map | null>(null);

  const validCoords = useValidCoords(stops)

  const {fitAllBounds, setHoverRef} = useFitAllBounds(
    mapRef,
    validCoords,
    routeCoords,
    tripLoading,
    onRoutePlotComplete,
    isDraggingMarker
  )

  const categorisedRouteCoords = useCategorisedRoute(
    routeCoords,
    wayCategoryValues
  );

  const {
    routeHover,
    setRouteHover,
    mousePos,
    setMousePos
  } = useRouteHoverUIState(
    mapRef,
    categorisedRouteCoords,
    useCategories
  )

  const showCategorisedRoute =
    useCategories &&
    !!categorisedRouteCoords;

  const showHoverPopup =
    showCategorisedRoute &&
    routeHover &&
    !!wayCategorySummary;

  return (
    <div className="map-section">
      <div style={{ position: "relative", width: "100%", height: "100%" }}>
        <MapLoading loading={tripLoading}/>

        <BaseMap
          mapRef={mapRef}
          routeCoords={routeCoords}
          validCoords={validCoords}
          showCategorisedRoute={showCategorisedRoute}
          categorisedRouteCoords={categorisedRouteCoords}
          setMousePos={setMousePos}
          setRouteHover={setRouteHover}
          setHoverRef={setHoverRef}
          setHoveredStopIndex={setHoveredStopIndex}
          onMarkerDragEnd={onMarkerDragEnd}
          isDraggingMarker={isDraggingMarker}
          setIsDraggingMarker={setIsDraggingMarker}
          tripLoading={tripLoading}
        />

        <MapOverlay
          showHoverPopup={showHoverPopup}
          categorisedRouteCoords={categorisedRouteCoords}
          summaryData={wayCategorySummary}
          mousePos={mousePos}
          showCategorisedRoute={showCategorisedRoute}
          tripLoading={tripLoading}
          fitAllBounds={fitAllBounds}
          onClearTrip={onClearTrip}
        />

      </div>
    </div>
  );
}