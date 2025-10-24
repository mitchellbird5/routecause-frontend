import { render, screen, fireEvent } from "@testing-library/react";
import { VehicleSearchInputs } from "@/components/vehicle/VehicleSearchInputs";

describe("VehicleSearchInputs", () => {
  let make = "", model = "", year = "";
  const setMake = jest.fn((v) => (make = v));
  const setModel = jest.fn((v) => (model = v));
  const setYear = jest.fn((v) => (year = v));
  const onSearch = jest.fn();

  beforeEach(() => {
    make = ""; model = ""; year = "";
    jest.clearAllMocks();
  });

  it("renders all inputs and search button", () => {
    render(<VehicleSearchInputs make={make} setMake={setMake} model={model} setModel={setModel} year={year} setYear={setYear} onSearch={onSearch} />);

    expect(screen.getByPlaceholderText("Make")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Model")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Year")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("calls setMake, setModel, setYear on input change", () => {
    render(<VehicleSearchInputs make={make} setMake={setMake} model={model} setModel={setModel} year={year} setYear={setYear} onSearch={onSearch} />);
    fireEvent.change(screen.getByPlaceholderText("Make"), { target: { value: "Toyota" } });
    fireEvent.change(screen.getByPlaceholderText("Model"), { target: { value: "Corolla" } });
    fireEvent.change(screen.getByPlaceholderText("Year"), { target: { value: "2020" } });

    expect(setMake).toHaveBeenCalledWith("Toyota");
    expect(setModel).toHaveBeenCalledWith("Corolla");
    expect(setYear).toHaveBeenCalledWith("2020");
  });

  it("calls onSearch when button clicked", () => {
    render(<VehicleSearchInputs make={make} setMake={setMake} model={model} setModel={setModel} year={year} setYear={setYear} onSearch={onSearch} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });
});
