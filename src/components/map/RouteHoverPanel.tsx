"use client";

import { WayCategorySummary } from "@/types/trip.types";
import React from "react";

interface RouteHoverPopupProps {
  summaryData: Record<string, WayCategorySummary>;
  position: { x: number; y: number } | null;
}

export default function RouteHoverPopup({ summaryData, position }: RouteHoverPopupProps) {
  if (!summaryData || Object.keys(summaryData).length === 0 || !position) return null;

  const PADDING = 12;
  const panelWidth = 240;   // approximate, adjust if needed
  const panelHeight = 200;  // approximate, adjust if needed

  const map = document.querySelector(".leaflet-container") as HTMLElement;
  if (!map) return null;

  const rect = map.getBoundingClientRect();

  let x = position.x - rect.left + 10;
  let y = position.y - rect.top + 10;

  // clamp inside box
  x = Math.min(x, rect.width - panelWidth - PADDING);
  y = Math.min(y, rect.height - panelHeight - PADDING);

  return (
    <div
      className="route-hover-popup"
      style={{ top: y, left: x, position: 'absolute' }}
    >
      <h4 className="route-hover-title">Summary</h4>

      <ul className="route-hover-list">
        {Object.entries(summaryData).map(([category, data]) => (
          <li key={category} className="route-hover-item">
            <span className="route-hover-category">{category}</span>
            <div className="route-hover-details">
              <span>Distance: {data.distance_km.toFixed(2)} km</span>
              <span>Percentage: {data.percentage.toFixed(1)}%</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
