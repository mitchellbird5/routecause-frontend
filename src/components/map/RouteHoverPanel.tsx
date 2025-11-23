"use client";

import { WayCategorySummary } from "@/types/trip.types";
import React from "react";

interface RouteHoverPopupProps {
  summaryData: Record<string, WayCategorySummary>;
  position: { x: number; y: number } | null;
}

export default function RouteHoverPopup({ summaryData, position }: RouteHoverPopupProps) {
  if (!summaryData || Object.keys(summaryData).length === 0 || !position) return null;

  return (
    <div
      className="route-hover-popup"
      style={{ top: position.y + 10, left: position.x + 10, position: 'fixed' }}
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
