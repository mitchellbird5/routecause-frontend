"use client";

import ResultsTable from "../results/ResultsTable";
import EmissionsComparison from "../results/EmissionsComparison";
import { TripResult } from "../../types/trip.types";

interface ResultsPanelProps {
  tripResult: TripResult | null;
  loading: boolean;
  setEmissionsLoaded: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  resultsRef: React.RefObject<HTMLDivElement | null>;
  fuelCost?: number;
  currency?: string;
}

export default function ResultsPanel({
  tripResult,
  loading,
  setEmissionsLoaded,
  resultsRef,
  fuelCost,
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
      <ResultsTable 
        tripResult={tripResult} 
        fuelCost={fuelCost}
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
                emissions={tripResult?.co2_kg || 0}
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
