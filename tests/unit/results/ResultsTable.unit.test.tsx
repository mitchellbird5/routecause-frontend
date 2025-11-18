import { render, screen, within } from "@testing-library/react";
import ResultsTable from "@/components/results/ResultsTable";
import { TripResult } from "@/types/trip.types";
import { Result } from "@/types/result.type";

describe("ResultsTable", () => {
  const mockTripResult: TripResult = {
    distance_km: 120.456,
    hours: 2,
    minutes: 30,
    route: []
  };

  const results: Result[] = [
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
  ]

  it("renders loading state correctly", () => {
    render(
      <ResultsTable
        trip={null} 
        results={results}
        loading={true} 
      />
    );

    // Check that there are exactly 5 cells with "-"
    const dashCells = screen.getAllByText("-");
    expect(dashCells).toHaveLength(3);

    // Still check the header
    expect(screen.getByText("Trip Results")).toBeInTheDocument();
  });

  it("renders tripResult values correctly when loaded", () => {
    render(
      <ResultsTable
        trip={mockTripResult}
        results={results}
        loading={false}
      />
    );

    // Scope to the first (trip) table
    const tripTable = screen.getByText("Distance (km)").closest("table")!;
    const tripScope = within(tripTable);

    expect(tripScope.getByText("120.46")).toBeInTheDocument();
    expect(tripScope.getByText("2")).toBeInTheDocument();
    expect(tripScope.getByText("30")).toBeInTheDocument();
  });

  it("renders each vehicle result row with correct formatting", () => {
    render(
      <ResultsTable
        trip={mockTripResult}
        results={results}
        loading={false}
        currency="$"
      />
    );

    // Row 1
    expect(screen.getByText("Toyota Camry (2015)")).toBeInTheDocument();
    expect(screen.getByText("10.00")).toBeInTheDocument();  // fuelUsedL
    expect(screen.getByText("50.00")).toBeInTheDocument();  // co2
    expect(screen.getByText("100.00")).toBeInTheDocument(); // cost

    // Row 2
    expect(screen.getByText("Honda Civic (2018)")).toBeInTheDocument();
    expect(screen.getByText("8.00")).toBeInTheDocument();
    expect(screen.getByText("30.00")).toBeInTheDocument();
    expect(screen.getByText("80.00")).toBeInTheDocument();
  });

  it("renders correct number of vehicle rows", () => {
    render(
      <ResultsTable 
        trip={mockTripResult}
        results={results}
        loading={false}
      />
    );

    // Two <tr> rows under tbody
    const rows = screen.getAllByRole("row");
    // rows include header rows, so we just check the vehicle rows:
    const vehicleRows = results.length;
    expect(screen.getAllByText(/Toyota|Honda/)).toHaveLength(vehicleRows);
  });

  it("calls onLoaded callback once when data is loaded", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <ResultsTable 
        trip={null} 
        results={results}
        loading={true} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).not.toHaveBeenCalled();

    // Populate data
    rerender(
      <ResultsTable 
        trip={mockTripResult} 
        results={results}
        loading={false} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("does not call onLoaded multiple times on rerender without new data", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <ResultsTable 
        trip={mockTripResult} 
        results={results}
        loading={false} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);

    // Re-render with same data
    rerender(
      <ResultsTable 
        trip={mockTripResult} 
        results={results}
        loading={false}
        onLoaded={onLoaded} 
      />
    );
    
    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("displays '-' for missing tripResult fields", () => {
    
    render(
      <ResultsTable 
        trip={null} 
        results={results}
      />
    );

    const cells = screen.getAllByText("-");
    expect(cells.length).toBe(3); // all columns show placeholder
  });
});
