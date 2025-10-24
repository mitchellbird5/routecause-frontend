import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import ResultsSection from "@/components/results/ResultsSection";
import { TripResult } from "@/types/trip.types";

jest.mock("@/components/results/EmissionsComparison", () => {
  return ({ emissions, filter, onLoaded }: any) => {
    onLoaded?.();
    return (
      <div data-testid={`emissions-${filter}`}>
        {filter} - {emissions.toFixed(2)}
        <button onClick={() => onLoaded?.()}>Reload</button>
      </div>
    );
  };
});

jest.mock("@/components/results/ResultsTable", () => {
  return ({ tripResult, loading, onLoaded }: any) => {
    if (!loading && tripResult) onLoaded?.();
    return (
      <div data-testid="results-table">
        {loading ? "Loading..." : `Distance: ${tripResult?.distance_km}`}
      </div>
    );
  };
});

describe("ResultsSection Integration", () => {
  let tripResult: TripResult;
  let emissionsLoaded: Record<string, boolean>;
  let setEmissionsLoaded: jest.Mock;
  let resultsRef: React.RefObject<HTMLDivElement | null>;

  beforeEach(() => {
    tripResult = {
      distance_km: 123.45,
      hours: 2,
      minutes: 30,
      fuel_used_l: 10,
      co2_kg: 50,
    } as TripResult;

    emissionsLoaded = { Food: false, Travel: false, Appliance: false };
    setEmissionsLoaded = jest.fn((val) => (emissionsLoaded = val));

    resultsRef = React.createRef<HTMLDivElement | null>();
  });

  it("renders ResultsTable with trip data and fires onLoaded", async () => {
    render(
      <ResultsSection
        tripResult={tripResult}
        loading={false}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    expect(screen.getByTestId("results-table")).toHaveTextContent("Distance: 123.45");
  });

  it("renders loading states for table and emissions", () => {
    render(
      <ResultsSection
        tripResult={null}
        loading={true}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(screen.getByText(/spinner/i)).toBeInTheDocument();
  });

  it("renders emissions cards and calls onLoaded for each", async () => {
    render(
      <ResultsSection
        tripResult={tripResult}
        loading={false}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    const categories = ["Food", "Travel", "Appliance"];
    for (const cat of categories) {
      const card = await screen.findByTestId(`emissions-${cat}`);
      expect(card).toHaveTextContent(`${cat} - 50.00`);
    }

    expect(setEmissionsLoaded).toHaveBeenCalledTimes(categories.length);
  });

  it("updates emissionsLoaded state correctly on each card render", async () => {
    render(
      <ResultsSection
        tripResult={tripResult}
        loading={false}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    await waitFor(() => {
      const firstCall = setEmissionsLoaded.mock.calls[0][0] as (prev: typeof emissionsLoaded) => typeof emissionsLoaded;
      expect(firstCall(emissionsLoaded)).toEqual({ ...emissionsLoaded, Food: true });

      const secondCall = setEmissionsLoaded.mock.calls[1][0] as (prev: typeof emissionsLoaded) => typeof emissionsLoaded;
      expect(secondCall(emissionsLoaded)).toEqual({ ...emissionsLoaded, Travel: true });

      const thirdCall = setEmissionsLoaded.mock.calls[2][0] as (prev: typeof emissionsLoaded) => typeof emissionsLoaded;
      expect(thirdCall(emissionsLoaded)).toEqual({ ...emissionsLoaded, Appliance: true });
    });
  });

  it("handles clicking on emissions card to trigger onLoaded again", async () => {
    render(
      <ResultsSection
        tripResult={tripResult}
        loading={false}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    const foodCard = screen.getByTestId("emissions-Food");
    const button = foodCard.querySelector("button")!;
    fireEvent.click(button);

    expect(setEmissionsLoaded).toHaveBeenCalled();
  });

  it("properly attaches ref to the results container", () => {
    render(
      <ResultsSection
        tripResult={tripResult}
        loading={false}
        emissionsLoaded={emissionsLoaded}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    expect(resultsRef.current).not.toBeNull();
  });
});
