"use client";

import { TripResult } from "@/types/trip.types";
import { useEffect, useRef } from "react";

export interface ResultsTableProps {
  tripResult: TripResult | null;
  loading?: boolean;
  onLoaded?: () => void; // new prop
}

export default function ResultsTable({ tripResult, loading = false, onLoaded }: ResultsTableProps) {
  const hasReportedLoaded = useRef(false);

  // Trigger onLoaded once data is actually populated
  useEffect(() => {
    if (!hasReportedLoaded.current && !loading && tripResult) {
      onLoaded?.();
      hasReportedLoaded.current = true;
    }
  }, [tripResult, loading, onLoaded]);

  return (
    <div className="results-section">
      <h2 className="results-title">Trip Results</h2>
      <table className="results-table">
        <thead>
          <tr>
            <th>Distance (km)</th>
            <th>Hours</th>
            <th>Minutes</th>
            <th>Fuel Used (L)</th>
            <th>CO₂ Emissions (kg)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{loading ? "-" : tripResult?.distance_km?.toFixed(2) ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.hours ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.minutes ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.fuel_used_l?.toFixed(2) ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.co2_kg?.toFixed(2) ?? "-"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
