import { render, screen, fireEvent } from "@testing-library/react";
import { SelectedVehicleCard } from "@/components/vehicle/SelectedVehicleCard";
import { Vehicle } from "@/types/vehicle.types";

describe("SelectedVehicleCard", () => {
  const vehicle: Vehicle = {
    id: 1,
    make: "Toyota",
    model: "Corolla",
    model_year: "2020",
    fuel_type: "Gasoline",
    transmission: "Automatic",
    cylinders: 4,
    engine_size: 1.8,
    vehicle_class: "Sedan",
    fuel_consumption_city: 20,
    fuel_consumption_hwy: 30,
    fuel_consumption_comb: 25,
    co2_emissions: 40
  };

  it("renders vehicle details", () => {
    render(<SelectedVehicleCard vehicle={vehicle} onClear={jest.fn()} />);
    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(screen.getByText(/Fuel: Gasoline/)).toBeInTheDocument();
    expect(screen.getByText(/Transmission: Automatic/)).toBeInTheDocument();
    expect(screen.getByText(/Cylinders: 4/)).toBeInTheDocument();
    expect(screen.getByText(/Engine Size: 1.8/)).toBeInTheDocument();
  });

  it("calls onClear when clear button clicked", () => {
    const onClearMock = jest.fn();
    render(<SelectedVehicleCard vehicle={vehicle} onClear={onClearMock} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear selected vehicle" }));
    expect(onClearMock).toHaveBeenCalledTimes(1);
  });
});
