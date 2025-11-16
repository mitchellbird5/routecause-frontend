import { render, screen, fireEvent, within } from "@testing-library/react";
import { VehicleSearchInputs } from "@/components/vehicle/VehicleSearchInputs";

describe("VehicleSearchInputs", () => {
  let make = "", model = "", year = "";
  const setMake = jest.fn((v) => (make = v));
  const setModel = jest.fn((v) => (model = v));
  const setYear = jest.fn((v) => (year = v));
  const onClear = jest.fn();
  const onSearch = jest.fn();

  const renderForm = () =>
    render(
      <VehicleSearchInputs
        make={make}
        setMake={setMake}
        model={model}
        setModel={setModel}
        year={year}
        setYear={setYear}
        onSearch={onSearch}
        onClear={onClear}
      />
    );

  beforeEach(() => {
    make = ""; model = ""; year = "";
    jest.clearAllMocks();
  });

  it("renders all inputs and search button", () => {
    renderForm();

    expect(screen.getByPlaceholderText("Make")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Model")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Year")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /search button/i })).toBeInTheDocument();
  });

  it("calls setMake, setModel, setYear on input change", () => {
    renderForm();

    fireEvent.change(screen.getByPlaceholderText("Make"), { target: { value: "Toyota" } });
    fireEvent.change(screen.getByPlaceholderText("Model"), { target: { value: "Corolla" } });
    fireEvent.change(screen.getByPlaceholderText("Year"), { target: { value: "2020" } });

    expect(setMake).toHaveBeenCalledWith("Toyota");
    expect(setModel).toHaveBeenCalledWith("Corolla");
    expect(setYear).toHaveBeenCalledWith("2020");
  });

  it("calls onSearch when the search button is clicked", () => {
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("calls onClear with 'make', 'model', and 'year' when clear buttons clicked", () => {
    renderForm();

    const clearButtons = screen.getAllByRole("button", { name: "Clear input" });
    // They appear in same order as the inputs
    const clearMakeBtn = clearButtons[0] as HTMLElement;
    const clearModelBtn = clearButtons[1] as HTMLElement;
    const clearYearBtn = clearButtons[2] as HTMLElement;

    fireEvent.click(clearMakeBtn);
    expect(onClear).toHaveBeenCalledWith("make");

    fireEvent.click(clearModelBtn);
    expect(onClear).toHaveBeenCalledWith("model");

    fireEvent.click(clearYearBtn);
    expect(onClear).toHaveBeenCalledWith("year");
  });
});