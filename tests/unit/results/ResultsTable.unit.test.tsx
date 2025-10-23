import { render, screen } from "@testing-library/react";
import ResultsTable from "@/components/results/ResultsTable";
import { TripResult } from "@/types/trip.types";

describe("ResultsTable", () => {
  const mockTripResult: TripResult = {
    distance_km: 120.456,
    hours: 2,
    minutes: 30,
    fuel_used_l: 10.5,
    co2_kg: 25.789,
  };

  it("renders loading state correctly", () => {
    render(<ResultsTable tripResult={null} loading={true} />);

    // Check that there are exactly 5 cells with "-"
    const dashCells = screen.getAllByText("-");
    expect(dashCells).toHaveLength(5);

    // Still check the header
    expect(screen.getByText("Trip Results")).toBeInTheDocument();
  });

  it("renders tripResult values correctly when loaded", () => {
    render(<ResultsTable tripResult={mockTripResult} loading={false} />);

    expect(screen.getByText("120.46")).toBeInTheDocument(); // distance
    expect(screen.getByText("2")).toBeInTheDocument(); // hours
    expect(screen.getByText("30")).toBeInTheDocument(); // minutes
    expect(screen.getByText("10.50")).toBeInTheDocument(); // fuel
    expect(screen.getByText("25.79")).toBeInTheDocument(); // co2
  });

  it("calls onLoaded callback once when data is loaded", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <ResultsTable tripResult={null} loading={true} onLoaded={onLoaded} />
    );

    expect(onLoaded).not.toHaveBeenCalled();

    // Populate data
    rerender(<ResultsTable tripResult={mockTripResult} loading={false} onLoaded={onLoaded} />);

    expect(onLoaded).toHaveBeenCalledTimes(1);
  });

  it("does not call onLoaded multiple times on rerender without new data", () => {
    const onLoaded = jest.fn();
    const { rerender } = render(
      <ResultsTable tripResult={mockTripResult} loading={false} onLoaded={onLoaded} />
    );

    expect(onLoaded).toHaveBeenCalledTimes(1);

    // Re-render with same data
    rerender(<ResultsTable tripResult={mockTripResult} loading={false} onLoaded={onLoaded} />);
    
    expect(onLoaded).toHaveBeenCalledTimes(1); // still only once
  });

  it("displays '-' for missing tripResult fields", () => {
    const incompleteResult = {
      distance_km: undefined,
      hours: undefined,
      minutes: undefined,
      fuel_used_l: undefined,
      co2_kg: undefined,
    };
    render(<ResultsTable tripResult={incompleteResult as TripResult} />);

    const cells = screen.getAllByText("-");
    expect(cells.length).toBe(5); // all columns show placeholder
  });
});
