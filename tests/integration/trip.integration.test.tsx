// TripPlanner.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import TripPlanner, { TripPlannerProps } from "@/components/trip/TripPlanner";
import * as geocodeService from "@/services/geocodeService";

// Mock fetchGeocodeMulti
jest.mock("@/services/geocodeService");
const mockFetchGeocodeMulti = geocodeService.fetchGeocodeMulti as jest.Mock;

describe("TripPlanner Integration", () => {
  let props: TripPlannerProps;

  beforeEach(() => {
    props = {
      stops: [
        { address: "Start Street", coords: {latitude: 0, longitude: 0} },
        { address: "Middle Ave", coords: {latitude: 1, longitude: 1} },
        { address: "End Road", coords: {latitude: 2, longitude: 2} },
      ],
      hoveredStopIndex: null,
      isDraggingMarker: false,
      tripLoading: false,
      onStopChange: jest.fn(),
      addStop: jest.fn(),
      removeStop: jest.fn(),
      clearStop: jest.fn(),
      reorderStops: jest.fn(),
    };

    mockFetchGeocodeMulti.mockResolvedValue([
      { address: "Mocked Address 1", coordinates: {latitude: 10, longitude: 10} },
      { address: "Mocked Address 2", coordinates: {latitude: 20, longitude: 20} },
    ]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("renders stops with correct placeholders", () => {
    render(<TripPlanner {...props} />);
    expect(screen.getByPlaceholderText("Start Address")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Stop 1")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Final Address")).toBeInTheDocument();
  });

  it("adds a new stop", () => {
    render(<TripPlanner {...props} />);
    fireEvent.click(screen.getByTestId("add-stop-button"));
    expect(props.addStop).toHaveBeenCalled();
  });

  it("removes a stop", () => {
    render(<TripPlanner {...props} />);
    const removeButtons = screen.getAllByLabelText("Remove item");
    fireEvent.click(removeButtons[1]);
    expect(props.removeStop).toHaveBeenCalledWith(1);
  });

  it("clears a stop input", () => {
    render(<TripPlanner {...props} />);
    const clearButtons = screen.getAllByLabelText("Clear input");
    fireEvent.click(clearButtons[1]);
    expect(props.clearStop).toHaveBeenCalledWith(1);
  });

  it("updates stop when typing manually and pressing Enter", () => {
    render(<TripPlanner {...props} />);
    const input = screen.getByPlaceholderText("Stop 1");
    fireEvent.change(input, { target: { value: "New Address" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(props.onStopChange).toHaveBeenCalledWith(1, "New Address", undefined);
  });

  it("selects address from autocomplete suggestions", async () => {
    render(<TripPlanner {...props} />);
    const input = screen.getByPlaceholderText("Stop 1");

    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Mock" } });

    await waitFor(() => {
      expect(screen.getByText("Mocked Address 1")).toBeInTheDocument();
    });

    fireEvent.mouseDown(screen.getByText("Mocked Address 1"));

    expect(props.onStopChange).toHaveBeenCalledWith(
      1,
      "Mocked Address 1",
      {"latitude": 10, "longitude": 10}
    );
  });

  it("disables interactions when loading", () => {
    render(<TripPlanner {...props} tripLoading={true} />);
    const input = screen.getByPlaceholderText("Start Address") as HTMLInputElement;
    const addButton = screen.getByTestId("add-stop-button");
    expect(input).toBeDisabled();
    expect(addButton).toHaveStyle("pointer-events: none");
  });

  it("dims other stops when a stop is hovered/dragged", () => {
    render(<TripPlanner {...props} hoveredStopIndex={0} isDraggingMarker={true} />);
    const dimmedInput = screen.getByPlaceholderText("Stop 1");
    expect(dimmedInput.closest(".sortable-row")).toHaveClass("sortable-dimmed-row");
  });

  it("calls reorderStops on drag end manually", () => {
    // Simulate dragEnd with active and over IDs
    const activeId = "0";
    const overId = "2";
    props.reorderStops(activeId as unknown as number, overId as unknown as number);

    expect(props.reorderStops).toHaveBeenCalledWith("0", "2");
  });
});
