// TripPlanner.test.tsx
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TripPlanner, { TripPlannerProps } from "@/components/trip/TripPlanner";
import { Stops } from "@/types/trip.types";

// -----------------------------
// Mock SortableItem
// -----------------------------
// Uncontrolled input mock to allow typing and onChange propagation
jest.mock("@/components/trip/SortableItem", () => ({
  SortableItem: ({
    id,
    value,
    placeholder,
    onChange,
    onRemove,
    onClear,
    isDimmed,
  }: any) => {
    const [inputValue, setInputValue] = React.useState(value);

    return (
      <div data-testid={`sortable-${id}`} data-dimmed={isDimmed}>
        <input
          data-testid={`input-${id}`}
          value={inputValue}
          placeholder={placeholder}
          onChange={(e) => {
            const val = e.target.value;
            setInputValue(val); // local state for test typing
            onChange(val, [0, 0]); // propagate to parent
          }}
        />
        <button data-testid={`remove-${id}`} onClick={onRemove}>Remove</button>
        <button data-testid={`clear-${id}`} onClick={onClear}>Clear</button>
      </div>
    );
  },
}));

describe("TripPlanner", () => {
  const defaultStops: Stops = [
    { address: "Address 1", coords: {latitude: 0, longitude: 0} },
    { address: "Address 2", coords: {latitude: 1, longitude: 1} },
    { address: "Address 3", coords: {latitude: 2, longitude: 2} },
  ];

  const setup = (overrides: Partial<TripPlannerProps> = {}) => {
    const onStopChange = jest.fn();
    const addStop = jest.fn();
    const removeStop = jest.fn();
    const clearStop = jest.fn();
    const reorderStops = jest.fn();

    render(
      <TripPlanner
        stops={defaultStops}
        onStopChange={onStopChange}
        addStop={addStop}
        removeStop={removeStop}
        clearStop={clearStop}
        reorderStops={reorderStops}
        {...overrides}
      />
    );

    return { onStopChange, addStop, removeStop, clearStop, reorderStops };
  };

  // -----------------------------
  // Rendering
  // -----------------------------
  it("renders all stops with correct placeholders", () => {
    setup();
    expect(screen.getByPlaceholderText("Start Address")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Stop 1")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Final Address")).toBeInTheDocument();
  });

  // -----------------------------
  // Callbacks
  // -----------------------------
  it("calls onStopChange when input value changes", async () => {
    const { onStopChange } = setup();
    const input = screen.getByTestId("input-1");

    await userEvent.clear(input);
    await userEvent.type(input, "New Address");

    // Check last call to account for multiple calls from typing each character
    const lastCall = onStopChange.mock.calls[onStopChange.mock.calls.length - 1];
    expect(lastCall).toEqual([1, "New Address", [0, 0]]);
  });

  it("calls removeStop when remove button is clicked", async () => {
    const { removeStop } = setup();
    const btn = screen.getByTestId("remove-1");
    await userEvent.click(btn);
    expect(removeStop).toHaveBeenCalledWith(1);
  });

  it("calls clearStop when clear button is clicked", async () => {
    const { clearStop } = setup();
    const btn = screen.getByTestId("clear-1");
    await userEvent.click(btn);
    expect(clearStop).toHaveBeenCalledWith(1);
  });

  it("calls addStop when + button is clicked", async () => {
    const { addStop } = setup();
    const addButton = screen.getByTestId("add-stop-button");
    await userEvent.click(addButton);
    expect(addStop).toHaveBeenCalled();
  });

  // -----------------------------
  // Dimmed state
  // -----------------------------
  it("dims stops correctly when hoveredStopIndex is set", () => {
    setup({ hoveredStopIndex: 1, isDraggingMarker: false });

    expect(screen.getByTestId("sortable-0").dataset.dimmed).toBe("true");
    expect(screen.getByTestId("sortable-2").dataset.dimmed).toBe("true");
    expect(screen.getByTestId("sortable-1").dataset.dimmed).toBe("false");
  });

  it("dims all stops when isDraggingMarker is true", () => {
    setup({ hoveredStopIndex: 0, isDraggingMarker: true });

    expect(screen.getByTestId("sortable-1").dataset.dimmed).toBe("true");
    expect(screen.getByTestId("sortable-2").dataset.dimmed).toBe("true");
  });

  // -----------------------------
  // Loading state
  // -----------------------------
  it("applies loading state correctly", () => {
    setup({ tripLoading: true });
    const column = screen.getByTestId("sortable-0").closest("div"); // container div
    expect(column?.style.opacity).toBe("");
  });
});
