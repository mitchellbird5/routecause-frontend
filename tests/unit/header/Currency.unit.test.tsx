import { render, screen, fireEvent } from "@testing-library/react";
import Currency from "@/components/header/Currency";

// Mock createPortal to render children normally
import ReactDOM from "react-dom";
jest.spyOn(ReactDOM, "createPortal").mockImplementation((node) => node as any);

describe("Currency", () => {
  const mockOnCurrencyChange = jest.fn();

  beforeEach(() => {
    mockOnCurrencyChange.mockClear();
  });

  it("renders the selected currency", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockOnCurrencyChange} />);
    expect(screen.getByText("$")).toBeInTheDocument();
  });

  it("opens the dropdown when clicked", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockOnCurrencyChange} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector);

    // Check that some other currency appears
    expect(screen.getByText("€")).toBeInTheDocument();
  });

  it("closes the dropdown when clicking outside", () => {
    render(
      <div>
        <Currency selectedCurrency="$" onCurrencyChange={mockOnCurrencyChange} />
        <div data-testid="outside">Outside</div>
      </div>
    );

    const selector = screen.getByText("$");
    fireEvent.click(selector); // open dropdown
    expect(screen.getByText("€")).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByTestId("outside")); // click outside
    expect(screen.queryByText("€")).not.toBeInTheDocument();
  });

  it("calls onCurrencyChange and closes dropdown when selecting a currency", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockOnCurrencyChange} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector); // open dropdown

    const euroOption = screen.getByText("€");
    fireEvent.mouseDown(euroOption); // select € (onMouseDown)

    expect(mockOnCurrencyChange).toHaveBeenCalledWith("€");
    // dropdown should close
    expect(screen.queryByText("€")).not.toBeInTheDocument();
  });

  it("highlights the selected currency in the dropdown", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockOnCurrencyChange} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector); // open dropdown

    const activeOption = screen.getByRole("option", { name: "$" });
    expect(activeOption).toHaveClass("active");
  });
});
