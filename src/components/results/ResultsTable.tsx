"use client";

import { TripResult } from "@/types/trip.types";
import { useEffect, useRef, useMemo } from "react";

export interface ResultsTableProps {
  tripResult: TripResult | null;
  fuelCost?: number;
  currency?: string;
  loading?: boolean;
  onLoaded?: () => void; // new prop
}

export default function ResultsTable({ 
  tripResult, 
  fuelCost = 0, 
  currency = "$",
  loading = false, 
  onLoaded 
}: ResultsTableProps) {
  const hasReportedLoaded = useRef(false);

  // Trigger onLoaded once data is actually populated
  useEffect(() => {
    if (!hasReportedLoaded.current && !loading && tripResult) {
      onLoaded?.();
      hasReportedLoaded.current = true;
    }
  }, [tripResult, loading, onLoaded]);

  const tripCost = useMemo(() => {
    if (!tripResult || !fuelCost) return null;
    return tripResult.fuel_used_l * fuelCost;
  }, [tripResult, fuelCost]);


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
            <th>Trip Cost ({currency})</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{loading ? "-" : tripResult?.distance_km?.toFixed(2) ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.hours ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.minutes ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.fuel_used_l?.toFixed(2) ?? "-"}</td>
            <td>{loading ? "-" : tripResult?.co2_kg?.toFixed(2) ?? "-"}</td>
            <td>{loading ? "-" : tripCost !== null? `${currency}${tripCost.toFixed(2)}` : "-"}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
