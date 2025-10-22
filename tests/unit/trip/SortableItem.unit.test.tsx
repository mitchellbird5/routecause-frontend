import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { SortableItem } from "@/components/trip/SortableItem";
import AddressAutocomplete from "@/components/trip/AddressAutocomplete";
import * as dndKit from "@dnd-kit/sortable";

// Mock AddressAutocomplete globally
jest.mock("@/components/trip/AddressAutocomplete", () => ({
  __esModule: true,
  default: jest.fn(({ value, onSelect, placeholder, disabled }) => (
    <input
      role="textbox"
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => onSelect(e.target.value)}
    />
  )),
}));

// Mock useSortable to test drag functionality
jest.mock("@dnd-kit/sortable", () => ({
  useSortable: jest.fn(() => ({
    attributes: { "data-test-attr": "test" },
    listeners: { onMouseDown: jest.fn(), onTouchStart: jest.fn() },
    setNodeRef: jest.fn(),
    transform: { x: 10, y: 20 },
    transition: "transform 200ms ease",
  })),
}));

describe("SortableItem", () => {
  const mockOnChange = jest.fn();
  const mockOnRemove = jest.fn();
  const mockOnClear = jest.fn();

  const defaultProps = {
    id: "item-1",
    value: "Initial Value",
    onChange: mockOnChange,
    onRemove: mockOnRemove,
    onClear: mockOnClear,
    placeholder: "Enter address",
    isDimmed: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -------------------------
  // Render & props tests
  // -------------------------
  it("renders correctly with value and placeholder", () => {
    render(<SortableItem {...defaultProps} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("Initial Value");
    expect(input.placeholder).toBe("Enter address");
  });

  it("disables input when isDimmed=true", () => {
    render(<SortableItem {...defaultProps} isDimmed={true} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input).toBeDisabled();
  });

  it("applies dimmed class when isDimmed=true", () => {
    const { container } = render(<SortableItem {...defaultProps} isDimmed={true} />);
    expect(container.firstChild).toHaveClass("sortable-dimmed-row");
  });

  it("does not apply dimmed class when isDimmed=false", () => {
    const { container } = render(<SortableItem {...defaultProps} />);
    expect(container.firstChild).not.toHaveClass("sortable-dimmed-row");
  });

  // -------------------------
  // AddressAutocomplete interaction
  // -------------------------
  it("calls onChange when AddressAutocomplete input changes", () => {
    render(<SortableItem {...defaultProps} />);
    const input = screen.getByRole("textbox");
    fireEvent.change(input, { target: { value: "New Address" } });
    expect(mockOnChange).toHaveBeenCalledWith("New Address", undefined);
  });

  it("calls onChange with coordinates if provided", () => {
    (AddressAutocomplete as jest.Mock).mockImplementationOnce(({ onSelect }) => (
      <button onClick={() => onSelect("Addr with coords", [1, 2])}>Select</button>
    ));
    render(<SortableItem {...defaultProps} />);
    fireEvent.click(screen.getByText("Select"));
    expect(mockOnChange).toHaveBeenCalledWith("Addr with coords", [1, 2]);
  });

  // -------------------------
  // Clear and remove buttons
  // -------------------------
  it("calls onClear when clear button is clicked", () => {
    render(<SortableItem {...defaultProps} />);
    const clearBtn = screen.getByRole("button", { name: /clear input/i });
    fireEvent.click(clearBtn);
    expect(mockOnClear).toHaveBeenCalled();
  });

  it("calls onRemove when remove button is clicked", () => {
    render(<SortableItem {...defaultProps} />);
    const removeBtn = screen.getByRole("button", { name: /remove item/i });
    fireEvent.click(removeBtn);
    expect(mockOnRemove).toHaveBeenCalled();
  });

  // -------------------------
  // Drag handle
  // -------------------------
  it("renders a drag handle with correct class", () => {
    const { container } = render(<SortableItem {...defaultProps} />);
    const dragHandle = container.querySelector(".sortable-grip");
    expect(dragHandle).toBeInTheDocument();
  });

  it("applies transform style from useSortable", () => {
    const { container } = render(<SortableItem {...defaultProps} />);
    const row = container.firstChild as HTMLElement;
    expect(row.style.transform).toBe("translate3d(10px, 20px, 0) scaleX(undefined) scaleY(undefined)");
    expect(row.style.transition).toBe("transform 200ms ease");
  });

  it("attaches listeners and attributes to drag handle", () => {
    const { container } = render(<SortableItem {...defaultProps} />);
    const dragHandle = container.querySelector("span")!;
    // Attributes from useSortable
    expect(dragHandle).toHaveAttribute("data-test-attr", "test");
    // Listeners (simulate mouse down)
    fireEvent.mouseDown(dragHandle);
    expect((dndKit.useSortable as jest.Mock).mock.results[0].value.listeners.onMouseDown).toHaveBeenCalled();
  });

  // -------------------------
  // State update / props change
  // -------------------------
  it("updates input value when props.value changes", () => {
    const { rerender } = render(<SortableItem {...defaultProps} />);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    expect(input.value).toBe("Initial Value");

    rerender(<SortableItem {...defaultProps} value="Updated Value" />);
    expect(input.value).toBe("Updated Value");
  });
});
