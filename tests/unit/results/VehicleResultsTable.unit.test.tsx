import React from "react";
import { render, screen } from "@testing-library/react";
import VehicleResultsTable, { VehicleResultsTableProps } from "@/components/results/VehicleResultsTable";
import { Result } from "@/types/result.types";

describe("VehicleResultsTable", () => {
  const mockResults: Result[] = [
    {
      id: 1,
      make: "Toyota",
      model: "Corolla",
      modelYear: "2020",
      transmission: "Automatic",
      vehicleClass: "Compact",
      fuelType: "Petrol",
      cylinders: 4,
      engineSize_L: 1.8,
      co2_kg: 120,
      fuelUsedL: 50,
      fuelCost: 100,
    },
    {
      id: 2,
      make: "Honda",
      model: "Civic",
      modelYear: "2019",
      transmission: "Manual",
      vehicleClass: "Compact",
      fuelType: "Petrol",
      cylinders: 4,
      engineSize_L: 2.0,
      co2_kg: 130,
      fuelUsedL: 60,
      fuelCost: 125,
    },
  ];

  it("renders table headers correctly", () => {
    render(
      <VehicleResultsTable 
        results={[]} 
        currency="USD" 
        costEntered={true}
      />
    );
    const headers = ["ID", "Vehicle", "Fuel Used (L)", "CO₂ Emissions (kg)", "Fuel Cost (USD)"];
    headers.forEach((text) => {
      expect(screen.getByText(text)).toBeInTheDocument();
    });
  });

  it("renders all result rows correctly", () => {
    render(
      <VehicleResultsTable 
        results={mockResults} 
        currency="USD" 
        costEntered={true}
      />
    );
    
    // There should be 2 rows
    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(mockResults.length + 1); // +1 for header row

    // Check first row content
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("Toyota Corolla (2020)")).toBeInTheDocument();
    expect(screen.getByText("50.00")).toBeInTheDocument();
    expect(screen.getByText("120.00")).toBeInTheDocument();
    expect(screen.getByText("100.00")).toBeInTheDocument();

    // Check second row content
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("Honda Civic (2019)")).toBeInTheDocument();
    expect(screen.getByText("60.00")).toBeInTheDocument();
    expect(screen.getByText("130.00")).toBeInTheDocument();
    expect(screen.getByText("125.00")).toBeInTheDocument();
  });

  it("calls onLoaded once when loading is false and results are provided", () => {
    const onLoaded = jest.fn();
    render(
      <VehicleResultsTable 
        results={mockResults} 
        loading={false} 
        onLoaded={onLoaded} 
        costEntered={false}
      />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("does not call onLoaded if loading is true", () => {
    const onLoaded = jest.fn();
    render(
      <VehicleResultsTable 
        results={mockResults} 
        loading={true} 
        onLoaded={onLoaded} 
        costEntered={false}
      />
    );
    
    expect(onLoaded).not.toHaveBeenCalled();
  });

  it("handles empty results without crashing", () => {
    render(
      <VehicleResultsTable 
        results={[]} 
        currency="USD" 
        costEntered={true}
      />
    );
    // Only header row should exist
    const rows = screen.getAllByRole("row");
    expect(rows.length).toBe(1);
  });
});
