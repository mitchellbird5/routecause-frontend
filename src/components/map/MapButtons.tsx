import { Trash2, RefreshCw } from "lucide-react";

interface MapButtonsProps {
  loading: boolean,
  fitAllBounds: () => void;
  onClearTrip: () => void;
}

export default function MapButtons({
  loading,
  fitAllBounds,
  onClearTrip
} : MapButtonsProps) {
  return (
    <div className="map-button-overlay" style={{ pointerEvents: loading ? "none" : "auto" }}>
      <button className="map-button reset-map-button" onClick={fitAllBounds}>
        <RefreshCw size={20} strokeWidth={2} />
      </button>

      <button className="map-button clear-trip-button" onClick={onClearTrip}>
        <Trash2 size={20} strokeWidth={2} />
      </button>
    </div>
  )
}