import { render, screen } from "@testing-library/react";
import ResultsSection from "@/components/results/ResultsSection";
import { TripResult } from "@/types/trip.types";

// Mock child components to isolate testing
jest.mock("@/components/results/ResultsTable", () => ({
  __esModule: true,
  default: ({ tripResult, loading, onLoaded }: any) => (
    <div data-testid="mock-results-table">
      ResultsTable - loading: {loading ? "true" : "false"}
      <button onClick={onLoaded}>Trigger onLoaded</button>
    </div>
  ),
}));

jest.mock("@/components/results/EmissionsComparison", () => ({
  __esModule: true,
  default: ({ onLoaded, filter }: any) => (
    <div data-testid={`mock-emissions-${filter}`}>
      EmissionsComparison - {filter}
      <button onClick={onLoaded}>Trigger onLoaded</button>
    </div>
  ),
}));

describe("ResultsSection", () => {
  const mockTripResult: TripResult = {
    distance_km: 100,
    hours: 2,
    minutes: 15,
    fuel_used_l: 8,
    co2_kg: 50,
  };

  let mockSetEmissionsLoaded: jest.Mock;
  let mockResultsRef: React.RefObject<HTMLDivElement>;

  beforeEach(() => {
    mockSetEmissionsLoaded = jest.fn();
    mockResultsRef = { current: document.createElement("div") };
  });

  it("renders ResultsTable with correct props", () => {
    render(
      <ResultsSection
        tripResult={mockTripResult}
        loading={false}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    const table = screen.getByTestId("mock-results-table");
    expect(table).toBeInTheDocument();
    expect(table).toHaveTextContent("loading: false");
  });

  it("renders loading spinner when loading", () => {
    render(
      <ResultsSection
        tripResult={null}
        loading={true}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    // Check that the loading container exists
    const loadingContainer = document.querySelector(".emissions-comparison-loading");
    expect(loadingContainer).toBeInTheDocument();

    // EmissionsComparison components should not render
    expect(screen.queryByTestId("mock-emissions-Food")).not.toBeInTheDocument();
  });

  it("renders EmissionsComparison components for each category when loaded", () => {
    render(
      <ResultsSection
        tripResult={mockTripResult}
        loading={false}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    const categories = ["Food", "Travel", "Appliance"];
    categories.forEach((category) => {
      const comp = screen.getByTestId(`mock-emissions-${category}`);
      expect(comp).toBeInTheDocument();
      expect(comp).toHaveTextContent(category);
    });
  });

  it("calls setEmissionsLoaded correctly when EmissionsComparison triggers onLoaded", async () => {
    render(
      <ResultsSection
        tripResult={mockTripResult}
        loading={false}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    const foodButton = screen.getByTestId("mock-emissions-Food").querySelector("button")!;
    foodButton.click();

    // Grab the first call argument
    const foodUpdater = mockSetEmissionsLoaded.mock.calls[0][0] as (prev: Record<string, boolean>) => Record<string, boolean>;
    expect(foodUpdater({})).toEqual({ Food: true });

    const travelButton = screen.getByTestId("mock-emissions-Travel").querySelector("button")!;
    travelButton.click();
    const travelUpdater = mockSetEmissionsLoaded.mock.calls[1][0] as (prev: Record<string, boolean>) => Record<string, boolean>;
    expect(travelUpdater({ Food: true })).toEqual({ Food: true, Travel: true });

  });

  it("attaches resultsRef to the container div", () => {
    render(
      <ResultsSection
        tripResult={mockTripResult}
        loading={false}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    expect(mockResultsRef.current).toBeInTheDocument();
  });

  it("passes onLoaded callback to ResultsTable and triggers it", () => {
    render(
      <ResultsSection
        tripResult={mockTripResult}
        loading={false}
        emissionsLoaded={{}}
        setEmissionsLoaded={mockSetEmissionsLoaded}
        resultsRef={mockResultsRef}
      />
    );

    const tableButton = screen.getByTestId("mock-results-table").querySelector("button")!;
    expect(tableButton).toBeInTheDocument();
    tableButton.click();
    // Since ResultsSection passes an empty callback, no state change expected
  });
});
