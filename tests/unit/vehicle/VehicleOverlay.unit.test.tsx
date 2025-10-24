import { render, screen, fireEvent } from "@testing-library/react";
import { VehicleOverlay } from "@/components/vehicle/VehicleOverlay";
import { Vehicle } from "@/types/vehicle.types";

describe("VehicleOverlay", () => {
  const vehicles: Vehicle[] = [
    { id: 1, make: "Toyota", model: "Corolla", model_year: "2020", fuel_type: "Gasoline", transmission: "Automatic", cylinders: 4, engine_size: 1.8, vehicle_class: "Sedan", fuel_consumption_city: 20, fuel_consumption_hwy: 30, fuel_consumption_comb: 25, co2_emissions: 40 },
    { id: 2, make: "Honda", model: "Civic", model_year: "2019", fuel_type: "Gasoline", transmission: "Manual", cylinders: 4, engine_size: 2.0, vehicle_class: "Hatchback", fuel_consumption_city: 10, fuel_consumption_hwy: 20, fuel_consumption_comb: 15, co2_emissions: 30 },
  ];

  it("renders vehicle list and close button", () => {
    render(<VehicleOverlay vehicles={vehicles} onSelectVehicle={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(screen.getByText(/Honda Civic \(2019\)/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("filters vehicles correctly", () => {
    render(<VehicleOverlay vehicles={vehicles} onSelectVehicle={jest.fn()} onClose={jest.fn()} />);

    const input = screen.getByPlaceholderText("Search vehicles...");
    fireEvent.change(input, { target: { value: "Toyota" } });
    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(screen.queryByText(/Honda Civic \(2019\)/)).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Manual" } });
    expect(screen.getByText(/Honda Civic \(2019\)/)).toBeInTheDocument();
    expect(screen.queryByText(/Toyota Corolla \(2020\)/)).not.toBeInTheDocument();
  });

  it("shows 'No vehicles found' message", () => {
    render(<VehicleOverlay vehicles={vehicles} onSelectVehicle={jest.fn()} onClose={jest.fn()} />);
    fireEvent.change(screen.getByPlaceholderText("Search vehicles..."), { target: { value: "XYZ" } });
    expect(screen.getByText(/No vehicles found/)).toBeInTheDocument();
  });

  it("allows selecting vehicle and confirming", () => {
    const onSelectMock = jest.fn();
    render(<VehicleOverlay vehicles={vehicles} onSelectVehicle={onSelectMock} onClose={jest.fn()} />);

    fireEvent.click(screen.getByText(/Toyota Corolla \(2020\)/).closest("div")!);
    fireEvent.click(screen.getByRole("button", { name: "Confirm Vehicle" }));

    expect(onSelectMock).toHaveBeenCalledWith(vehicles[0]);
  });

  it("calls onClose when close button clicked", () => {
    const onCloseMock = jest.fn();
    render(<VehicleOverlay vehicles={vehicles} onSelectVehicle={jest.fn()} onClose={onCloseMock} />);

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
