import { render, screen, within } from "@testing-library/react";
import TripResultsTable from "@/components/results/TripResultsTable";
import { TripResult } from "@/types/trip.types";
import { Result } from "@/types/result.types";

describe("TripResultsTable", () => {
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
      <TripResultsTable
        trip={null} 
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
      <TripResultsTable
        trip={mockTripResult}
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

  it("calls onLoaded callback once when data is loaded", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <TripResultsTable 
        trip={null} 
        loading={true} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).not.toHaveBeenCalled();

    // Populate data
    rerender(
      <TripResultsTable 
        trip={mockTripResult} 
        loading={false} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("does not call onLoaded multiple times on rerender without new data", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <TripResultsTable 
        trip={mockTripResult} 
        loading={false} 
        onLoaded={onLoaded} 
      />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);

    // Re-render with same data
    rerender(
      <TripResultsTable 
        trip={mockTripResult} 
        loading={false}
        onLoaded={onLoaded} 
      />
    );
    
    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("displays '-' for missing tripResult fields", () => {
    
    render(
      <TripResultsTable 
        trip={null}
      />
    );

    const cells = screen.getAllByText("-");
    expect(cells.length).toBe(3); // all columns show placeholder
  });
});
