import { 
  CategorisedRoute, 
  WayCategorySummary,
  ORS_WAYCATEGORY 
} from "@/types/trip.types";

import RouteHoverPopup from "./RouteHoverPanel";
import Legend from "./MapLegend";
import MapButtons from "./MapButtons";

interface MapOverlay {
  showHoverPopup: boolean;
  categorisedRouteCoords: CategorisedRoute[] | null;
  summaryData: Record<string, WayCategorySummary> | null;
  mousePos: { x: number; y: number } | null;
  showCategorisedRoute: boolean;
  tripLoading: boolean;
  fitAllBounds: () => void;
  onClearTrip: () => void;
}

export default function MapOverlay({
  showHoverPopup,
  categorisedRouteCoords,
  summaryData,
  mousePos,
  showCategorisedRoute,
  tripLoading,
  fitAllBounds,
  onClearTrip
} : MapOverlay) {
  if (!categorisedRouteCoords || !summaryData) return;
  return (
    <>
      {showHoverPopup && categorisedRouteCoords && (
        <div className="map-panel-overlay-wrapper">
          <RouteHoverPopup 
            summaryData={summaryData} 
            position={mousePos} 
          />
        </div>
      )}


      {showCategorisedRoute && (
        <Legend 
          categories={ORS_WAYCATEGORY} 
          values={[
            ...new Set(
              categorisedRouteCoords.map(c => c.wayCategoryValue)
            )
          ]}
        />
      )}

      <MapButtons
        loading={tripLoading}
        fitAllBounds={fitAllBounds}
        onClearTrip={onClearTrip}
      />
    </>
  )
}