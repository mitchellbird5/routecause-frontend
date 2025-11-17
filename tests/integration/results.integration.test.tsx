// __tests__/ResultsPanel.integration.test.tsx
import React from "react";
import { render, screen, waitFor, fireEvent, within } from "@testing-library/react";
import ResultsPanel from "@/components/panels/ResultsPanel";
import { TripResult } from "@/types/trip.types";
import { Result } from "@/types/result.type";

// Mock API call only
jest.mock("@/services/emissionsService", () => ({
  fetchEmissionsComparison: jest.fn(async (column: string, filter: string, values: number[]) => {
    return values.map((v, i) => ({
      label: `${filter}-Card${i + 1}`,
      emission_equivalent_value: [v],
      emission_equivalent_unit: "kg",
      equivalent_description: `Desc ${v}`,
      source: `Source ${v}`
    }));
  }),
}));

describe("ResultsPanel Integration", () => {
  let tripResult: TripResult;
  let results: Result[];
  let emissionsLoaded: Record<string, boolean>;
  let setEmissionsLoaded: jest.Mock;
  let resultsRef: React.RefObject<HTMLDivElement | null>;

  beforeEach(() => {
    tripResult = {
      distance_km: 123.45,
      hours: 2,
      minutes: 30,
    } as TripResult;

    results = [
      {
        id: 1,
        make: "Toyota",
        model: "Camry",
        modelYear: "2015",
        transmission: "Automatic",
        vehicleClass: "Sedan",
        fuelType: "Petrol",
        cylinders: 4,
        engineSize_L: 1.5,
        co2_kg: 50,
        fuelUsedL: 10,
        fuelCost: 100
      },
      {
        id: 2,
        make: "Honda",
        model: "Civic",
        modelYear: "2018",
        transmission: "Manual",
        vehicleClass: "Hatchback",
        fuelType: "Hybrid",
        cylinders: 4,
        engineSize_L: 2.0,
        co2_kg: 30,
        fuelUsedL: 8,
        fuelCost: 80
      }
    ] as Result[]

    emissionsLoaded = { Food: false, Travel: false, Appliance: false };
    setEmissionsLoaded = jest.fn((val) => (emissionsLoaded = val));

    resultsRef = React.createRef<HTMLDivElement | null>();
  });

  it("renders ResultsTable and vehicle data", async () => {
    render(
      <ResultsPanel 
        tripResult={tripResult} 
        results={results} 
        loading={false} 
        setEmissionsLoaded={setEmissionsLoaded} 
        resultsRef={resultsRef} 
      />
    );

    // Trip results table
    const tripTable = screen.getByRole("table", { name: /Trip Results/i });
    const tripWithin = within(tripTable);

    expect(await tripWithin.findByText("123.45")).toBeInTheDocument();
    expect(tripWithin.getByText("2")).toBeInTheDocument(); // Hours
    expect(tripWithin.getByText("30")).toBeInTheDocument(); // Minutes

    // Vehicle table
    const vehicleTable = screen.getByRole("table", { name: /Vehicle Calculations/i });
    const vehicleWithin = within(vehicleTable);

    expect(vehicleWithin.getByText("Toyota Camry (2015)")).toBeInTheDocument();
    expect(vehicleWithin.getByText("Honda Civic (2018)")).toBeInTheDocument();
  });


  it("renders loading states for table and emissions", () => {
    render(
      <ResultsPanel
        tripResult={null}
        results={results}
        loading={true}
        setEmissionsLoaded={setEmissionsLoaded}
        resultsRef={resultsRef}
      />
    );

    const tripTable = screen.getByLabelText("Trip Results");
    const tripWithin = within(tripTable);

    const loadingCells = tripWithin.getAllByText("-");
    expect(loadingCells.length).toBe(3); // Distance, Hours, Minutes

    // Spinner
    expect(screen.getByLabelText("Results Section Spinner")).toBeInTheDocument();
  });

  it("renders emissions cards and calls setEmissionsLoaded", async () => {
    render(
      <ResultsPanel 
        tripResult={tripResult} 
        results={results} 
        loading={false} 
        setEmissionsLoaded={setEmissionsLoaded} 
        resultsRef={resultsRef} 
      />
    );

    const categories = ["Food", "Travel"];
    for (const cat of categories) {
      const card = await screen.findByTestId(`emissions-card-${cat}-Card1`);
      expect(card).toBeInTheDocument();
    }

    await waitFor(() => {
      expect(setEmissionsLoaded).toHaveBeenCalledWith(expect.any(Function));
      expect(setEmissionsLoaded).toHaveBeenCalledTimes(categories.length);
    });
  });

  it("opens popup on card click and closes it", async () => {
    render(
      <ResultsPanel 
        tripResult={tripResult} 
        results={results} 
        loading={false} 
        setEmissionsLoaded={setEmissionsLoaded} 
        resultsRef={resultsRef} 
      />
    );

    const card = await screen.findByTestId("emissions-card-Food-Card1");
    fireEvent.click(card);

    // Popup description
    expect(await screen.findByText("Desc 50")).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: /✕/ });
    fireEvent.click(closeBtn);

    await waitFor(() => {
      expect(screen.queryByText("Desc 50")).not.toBeInTheDocument();
    });
  });

  it("properly attaches resultsRef", () => {
    render(
      <ResultsPanel 
        tripResult={tripResult} 
        results={results} 
        loading={false} 
        setEmissionsLoaded={setEmissionsLoaded} 
        resultsRef={resultsRef} 
      />
    );

    expect(resultsRef.current).not.toBeNull();
  });
});
