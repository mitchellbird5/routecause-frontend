import { render, screen, fireEvent, act, waitFor } from "@testing-library/react";
import EmissionsComparison from "@/components/results/EmissionsComparison";

// Mock fetchEmissionsComparison to return test data
jest.mock("@/services/emissionsService", () => ({
  fetchEmissionsComparison: jest.fn(() => Promise.resolve([
    { label: "Car", emission_equivalent_value: 10, emission_equivalent_unit: "kg", equivalent_description: "Car description", source: "EPA" },
    { label: "Bike", emission_equivalent_value: 1, emission_equivalent_unit: "kg", equivalent_description: "Bike description", source: "EPA" },
  ])),
}));

// Mock icons so they don't render actual SVGs
jest.mock("@/styles/emissions_icons", () => ({
  emissionsIcons: { Car: () => <div data-testid="icon-car" />, Bike: () => <div data-testid="icon-bike" />, default: () => <div /> },
}));

// Mock lucide-react
jest.mock("lucide-react", () => ({
  ChevronLeft: () => <div data-testid="chevron-left" />,
  ChevronRight: () => <div data-testid="chevron-right" />,
}));

const flushPromises = async () => {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

describe("EmissionsComparison", () => {
  const mockOnLoaded = jest.fn();

  beforeEach(() => {
    jest.resetModules();
  });

  it("renders nothing if data is empty", async () => {
    const { fetchEmissionsComparison } = await import("@/services/emissionsService");
    (fetchEmissionsComparison as jest.Mock).mockResolvedValueOnce([]);
    
    const { container } = render(
      <EmissionsComparison emissions={0} column="category" filter="Food" />
    );
    expect(container.firstChild).toBeNull();
  });

  it("fires onLoaded once after all cards rendered", async () => {
    render(
      <EmissionsComparison
        emissions={50}
        column="category"
        filter="Food"
        onLoaded={mockOnLoaded}
      />
    );

    // Ensure useEffect and fetch resolve
    await flushPromises();

    // Wait for DOM updates explicitly (this allows React to commit after state updates)
    await waitFor(() => {
      expect(screen.getByTestId("emissions-card-Car")).toBeInTheDocument();
      expect(screen.getByTestId("emissions-card-Bike")).toBeInTheDocument();
    });

    // Finally, ensure onLoaded fired once
    await waitFor(() => {
      expect(mockOnLoaded).toHaveBeenCalledTimes(1);
    });
  });

  it("clicking a card opens popup and closes correctly", async () => {
    await act(async () => {
      render(
        <EmissionsComparison emissions={50} column="category" filter="Food" />
      );
    });

    const card = screen.getByText("Car").closest("div")!;
    fireEvent.click(card);

    expect(screen.getByText("Car description")).toBeInTheDocument();
    expect(screen.getByText((_, el) => el?.textContent?.trim() === "Source: EPA"));


    const closeButton = screen.getByRole("button", { name: /✕/ });
    fireEvent.click(closeButton);

    expect(screen.queryByText("Car description")).not.toBeInTheDocument();
  });

  it("scroll buttons call scrollByCards", async () => {
    await act(async () => {
      render(
        <EmissionsComparison emissions={50} column="category" filter="Food" />
      );
    });

    const scrollContainer = document.querySelector(".emissions-scroll-bar")!;
    scrollContainer.scrollBy = jest.fn();

    const leftButton = screen.getByTestId("chevron-left").closest("button")!;
    const rightButton = screen.getByTestId("chevron-right").closest("button")!;

    fireEvent.click(leftButton);
    expect(scrollContainer.scrollBy).toHaveBeenCalled();

    fireEvent.click(rightButton);
    expect(scrollContainer.scrollBy).toHaveBeenCalledTimes(2);
  });

  it("hover sets and removes data-hovered attribute", async () => {
    await act(async () => {
      render(
        <EmissionsComparison emissions={50} column="category" filter="Food" />
      );
    });

    const wrapper = document.querySelector(".emissions-scroll-wrapper") as HTMLElement;
    fireEvent.mouseEnter(wrapper);
    expect(wrapper.dataset.hovered).toBe("true");

    fireEvent.mouseLeave(wrapper);
    expect(wrapper.dataset.hovered).toBeUndefined();
  });
});
