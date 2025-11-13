import { render, screen, fireEvent } from "@testing-library/react";
import FuelCostForm from "@/components/cost/FuelCostForm";

describe("FuelCostForm", () => {
  const mockSetFuelCost = jest.fn();

  beforeEach(() => {
    mockSetFuelCost.mockClear();
  });

  it("renders the input with correct initial value", () => {
    render(<FuelCostForm currency="$" fuelCost="2.5" setFuelCost={mockSetFuelCost} />);

    const input = screen.getByPlaceholderText("Fuel Cost") as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe("2.5");
  });

  it("renders the currency button with correct text", () => {
    render(<FuelCostForm currency="$" fuelCost="" setFuelCost={mockSetFuelCost} />);

    const button = screen.getByRole("button", { name: /Fuel Consumption label/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("$ / L");
  });

  it("calls setFuelCost on input change", () => {
    render(<FuelCostForm currency="€" fuelCost="" setFuelCost={mockSetFuelCost} />);

    const input = screen.getByPlaceholderText("Fuel Cost") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "3.7" } });
    expect(mockSetFuelCost).toHaveBeenCalledTimes(1);
    expect(mockSetFuelCost).toHaveBeenCalledWith("3.7");
  });

  it("updates correctly when value prop changes", () => {
    const { rerender } = render(<FuelCostForm currency="€" fuelCost="1.5" setFuelCost={mockSetFuelCost} />);
    const input = screen.getByPlaceholderText("Fuel Cost") as HTMLInputElement;
    expect(input.value).toBe("1.5");

    rerender(<FuelCostForm currency="€" fuelCost="2.2" setFuelCost={mockSetFuelCost} />);
    expect(input.value).toBe("2.2");
  });

  it("renders the correct currency in the button", () => {
    render(<FuelCostForm currency="£" fuelCost="" setFuelCost={mockSetFuelCost} />);
    const button = screen.getByRole("button", { name: /Fuel Consumption label/i });
    expect(button).toHaveTextContent("£ / L");
  });
});
