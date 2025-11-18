"use client";

import { useEffect, useRef } from "react";
import { Result } from "@/types/result.type";
import { TripResult } from "@/types/trip.types";

export interface ResultsTableProps {
  trip: TripResult| null;
  results: Result[];
  currency?: string;
  loading?: boolean;
  onLoaded?: () => void; // new prop
}

export default function ResultsTable({ 
  trip,
  results,
  currency,
  loading = false, 
  onLoaded 
}: ResultsTableProps) {
  const hasReportedLoaded = useRef(false);

  // Trigger onLoaded once data is actually populated
  useEffect(() => {
    if (!hasReportedLoaded.current && !loading && results) {
      onLoaded?.();
      hasReportedLoaded.current = true;
    }
  }, [results, loading, onLoaded]);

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


      <div className="vehicle-results-section">
        <h3 className="results-title">Vehicle Calculations</h3>

        <table 
          className="results-table"
          aria-label="Vehicle Calculations"
        >
          <thead>
            <tr>
              <th>ID</th>
              <th>Vehicle</th>
              <th>Fuel Used (L)</th>
              <th>CO₂ Emissions (kg)</th>
              <th>Fuel Cost ({currency})</th>
            </tr>
          </thead>
          <tbody>
            {results.map((v, index) => {
              return (
                <tr key={v.id}>
                  <td>{index + 1}</td>
                  <td>{v.make} {v.model} ({v.modelYear})</td>
                  <td>{v.fuelUsedL.toFixed(2)}</td>
                  <td>{v.co2_kg.toFixed(2)}</td>
                  <td>{v.fuelCost.toFixed(2)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
