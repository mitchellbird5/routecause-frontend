import React from "react";
import { Polyline } from "react-leaflet";
import { Route, CategorisedRoute } from "@/types/trip.types";
import { pickColorForValue } from "../../types/trip.types";

interface MapCategorisedRouteProps {
  routeCoords: Route | [];
  showCategorisedRoute: boolean;
  categorisedRouteCoords: CategorisedRoute[] | null;
  setMousePos: (pos: { x: number; y: number} | null) => void;
  setRouteHover: (v: boolean) => void;
  isMobile?: boolean
}

export default function MapCategorisedRoute({
  routeCoords,
  showCategorisedRoute,
  categorisedRouteCoords,
  setMousePos,
  setRouteHover,
  isMobile
} : MapCategorisedRouteProps) {
  if (!showCategorisedRoute || !categorisedRouteCoords) return (
    <Polyline
      positions={routeCoords.map(({ latitude, longitude }) => [latitude, longitude] as [number, number])}
      pathOptions={{
        color: "#0070f3",
        className: "polyline-hover-pointer"
      }}
    />
  );

  return (
    <>
      {showCategorisedRoute && categorisedRouteCoords.map((seg, i) => (
        <React.Fragment key={i}>
          <Polyline
            positions={seg.coordinates.map(c => [c.latitude, c.longitude])}
            pathOptions={{
              color: pickColorForValue(seg.wayCategoryValue),
              weight: 3,
              opacity: 0.9
            }}
          />

          {/* Invisible hit area */}
          <Polyline
            positions={seg.coordinates.map(c => [c.latitude, c.longitude])}
            pathOptions={{
              color: 'transparent', // invisible
              weight: 30,           // large hit area
              opacity: 0,
              className: "polyline-hover-pointer",
              interactive: true
            }}
            eventHandlers={
              isMobile?
                {
                  click: (e) => {
                    const { clientX, clientY } = (e as L.LeafletMouseEvent).originalEvent;
                    setMousePos({ x: clientX, y: clientY });
                    setRouteHover(true);
                  },
                } :
                {
                  mouseover: (e) => {
                    const target = e.target.getElement();
                    if (target) target.style.cursor = 'auto';  
                    setRouteHover(true);
                    setMousePos({ x: e.originalEvent.clientX, y: e.originalEvent.clientY });
                  },
                  mouseout: (e) => {
                    const target = e.target.getElement();
                    if (target) target.style.cursor = '';
                    setRouteHover(false);
                    setMousePos(null); // reset on exit
                  },
                }
            }
          />
        </React.Fragment>
      ))}
    </>
  )
};