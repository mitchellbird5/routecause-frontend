"use client";

import TripResultsTable from "../results/TripResultsTable";
import EmissionsComparison from "../results/EmissionsComparison";
import { TripResult } from "../../types/trip.types";
import VehicleResultsTable from "../results/VehicleResultsTable";
import { Result } from "@/types/result.type";

interface ResultsPanelProps {
  tripResult: TripResult | null;
  results: Result[];
  loading: boolean;
  setEmissionsLoaded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  resultsRef: React.RefObject<HTMLDivElement | null>;
  currency?: string;
}

export default function ResultsPanel({
  tripResult,
  results,
  loading,
  setEmissionsLoaded,
  resultsRef,
  currency,
}: ResultsPanelProps) {
  const emissionCategories = [
    "Food", 
    "Travel", 
    // "Appliance"
  ];

  if (!tripResult && !loading) return null;

  return (
    <div ref={resultsRef}>
      <TripResultsTable 
        trip={tripResult} 
        loading={loading} 
        onLoaded={() => {}} 
      />

      <VehicleResultsTable
        results={results}
        currency={currency}
        loading={loading}
        onLoaded={() => {}}
      />

      <section className="emissions-comparison-section">
        <h2>Emissions Comparison</h2>
        {loading ? (
          <div className="emissions-comparison-loading">
            <div 
              className="spinner"
              aria-label = "Results Section Spinner"
            >
            </div>
            <p className="text-white text-center">
              This can sometimes take several minutes...
            </p>
          </div>
        ) : (
          <>
            {emissionCategories.map((category) => (
              <EmissionsComparison
                key={category}
                results={results}
                column="category"
                filter={category}
                onLoaded={() =>
                  setEmissionsLoaded(prev => ({ ...prev, [category]: true }))
                }
              />
            ))}
          </>
        )}
      </section>
    </div>
  );
}
