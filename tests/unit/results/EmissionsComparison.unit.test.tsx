import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import EmissionsComparison from "@/components/results/EmissionsComparison";

jest.mock("@/services/emissionsService", () => ({
  fetchEmissionsComparison: jest.fn(),
}));

jest.mock("@/styles/emissions_icons", () => ({
  emissionsIcons: {
    Car: () => <div data-testid="icon-car" />,
    Bike: () => <div data-testid="icon-bike" />,
    default: () => <div data-testid="icon-default" />,
  },
}));

jest.mock("lucide-react", () => ({
  ChevronLeft: () => <div data-testid="chevron-left" />,
  ChevronRight: () => <div data-testid="chevron-right" />,
}));

const mockResults = [
  { id: 1, co2_kg: 10 } as any,
  { id: 2, co2_kg: 20 } as any,
];

const mockFetchData = [
  {
    label: "Car",
    emission_equivalent_value: [10, 20],
    emission_equivalent_unit: "kg",
    equivalent_description: "Car description",
    source: "EPA",
  },
  {
    label: "Bike",
    emission_equivalent_value: [1, 2],
    emission_equivalent_unit: "kg",
    equivalent_description: "Bike description",
    source: "EPA",
  },
];

const flushAsync = () => act(() => Promise.resolve());

describe("EmissionsComparison", () => {
  const { fetchEmissionsComparison } = jest.requireMock("@/services/emissionsService");

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -------------------------------------------------------------
  // 1. Empty / Null Data Case
  // -------------------------------------------------------------

  it("renders nothing when API returns [] and no unexpectedError", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce([]);

    const { container } = render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    expect(container.firstChild).toBeNull();
  });

  // -------------------------------------------------------------
  // 2. Unexpected error case
  // -------------------------------------------------------------

  it("renders UnexpectedErrorWarning when API returns sentinel error row", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce([
      { label: "", emission_equivalent_value: [], emission_equivalent_unit: "", equivalent_description: "", source: "" },
    ]);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    expect(
      await screen.findByRole("heading", { name: /unexpected error/i })
    ).toBeInTheDocument();
  });

  // -------------------------------------------------------------
  // 3. Loads and displays cards
  // -------------------------------------------------------------

  it("renders all cards returned by API", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    expect(await screen.findByTestId("emissions-card-Car")).toBeInTheDocument();
    expect(screen.getByTestId("emissions-card-Bike")).toBeInTheDocument();
  });

  // -------------------------------------------------------------
  // 4. onLoaded fires once after all cards render
  // -------------------------------------------------------------

  it("fires onLoaded once when all cards have reported rendering", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    const onLoaded = jest.fn();

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
        onLoaded={onLoaded}
      />
    );

    await flushAsync();

    await waitFor(() => {
      expect(onLoaded).toHaveBeenCalledTimes(1);
    });
  });

  // -------------------------------------------------------------
  // 5. Clicking a card opens and closes the popup
  // -------------------------------------------------------------

  it("opens popup on card click and closes on dismiss", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    fireEvent.click(screen.getByTestId("emissions-card-Car"));

    expect(await screen.findByText("Car description")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "✕" }));

    expect(screen.queryByText("Car description")).not.toBeInTheDocument();
  });

  // -------------------------------------------------------------
  // 6. Scroll button logic calls scrollBy on container
  // -------------------------------------------------------------

  it("scroll buttons call scrollBy on scrollRef", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    const scrollDiv = document.querySelector(".emissions-scroll-bar");
    scrollDiv!.scrollBy = jest.fn();

    fireEvent.click(screen.getByTestId("chevron-left").closest("button")!);
    expect(scrollDiv!.scrollBy).toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("chevron-right").closest("button")!);
    expect(scrollDiv!.scrollBy).toHaveBeenCalledTimes(2);
  });

  // -------------------------------------------------------------
  // 7. Hover adds and removes data-hovered
  // -------------------------------------------------------------

  it("hover sets and removes data-hovered attribute", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    const wrapper = document.querySelector(".emissions-scroll-wrapper")! as HTMLElement;

    fireEvent.mouseEnter(wrapper);
    expect(wrapper.dataset.hovered).toBe("true");

    fireEvent.mouseLeave(wrapper);
    expect(wrapper.dataset.hovered).toBeUndefined();
  });

  // -------------------------------------------------------------
  // 8. Icons are selected correctly based on label
  // -------------------------------------------------------------

  it("uses correct icon for each card", async () => {
    fetchEmissionsComparison.mockResolvedValueOnce(mockFetchData);

    render(
      <EmissionsComparison
        results={mockResults}
        column="category"
        filter="Food"
      />
    );

    await flushAsync();

    expect(screen.getByTestId("icon-car")).toBeInTheDocument();
    expect(screen.getByTestId("icon-bike")).toBeInTheDocument();
  });
});
