"use client";

import { useEffect, useRef } from "react";
import { TripResult } from "@/types/trip.types";

export interface TripResultsTableProps {
  trip: TripResult| null;
  loading?: boolean;
  onLoaded?: () => void; // new prop
}

export default function TripResultsTable({ 
  trip,
  loading = false, 
  onLoaded 
}: TripResultsTableProps) {
  const hasReportedLoaded = useRef(false);

  // Trigger onLoaded once data is actually populated
  useEffect(() => {
    if (!hasReportedLoaded.current && !loading) {
      onLoaded?.();
      hasReportedLoaded.current = true;
    }
  }, [loading, onLoaded]);

  return (
    <div className="results-section">
      <h2 className="results-title">Trip Results</h2>

      {/* Existing table */}
        <table 
          className="results-table"
          aria-label="Trip Results"
        >
          <thead>
            <tr>
              <th>Distance (km)</th>
              <th>Hours</th>
              <th>Minutes</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{loading ? "-" : trip?.distance_km?.toFixed(2) ?? "-"}</td>
              <td>{loading ? "-" : trip?.hours ?? "-"}</td>
              <td>{loading ? "-" : trip?.minutes ?? "-"}</td>
            </tr>
          </tbody>
        </table>
    </div>
  );
}
