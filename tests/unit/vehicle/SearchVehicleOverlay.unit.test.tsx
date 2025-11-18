import { render, screen, fireEvent } from "@testing-library/react";
import { VehicleOverlay } from "@/components/vehicle/SearchVehicleOverlay";
import { Vehicle } from "@/types/vehicle.types";

describe("VehicleOverlay", () => {
  const vehicles: Vehicle[] = [
    {
      id: 1,
      make: "Toyota",
      model: "Corolla",
      modelYear: "2020",
      fuelType: "Gasoline",
      transmission: "Automatic",
      cylinders: 4,
      engineSize_L: 1.8,
      vehicleClass: "Sedan",
      fuelConsumptionCity_L100km: 20,
      fuelConsumptionHwy_L100km: 30,
      fuelConsumptionComb_L100km: 25,
      CO2Emissions_gKm: 40
    },
    {
      id: 2,
      make: "Honda",
      model: "Civic",
      modelYear: "2019",
      fuelType: "Gasoline",
      transmission: "Manual",
      cylinders: 4,
      engineSize_L: 2.0,
      vehicleClass: "Hatchback",
      fuelConsumptionCity_L100km: 10,
      fuelConsumptionHwy_L100km: 20,
      fuelConsumptionComb_L100km: 15,
      CO2Emissions_gKm: 30
    },
  ];

  // ---------------------------------------
  // Rendering basic structure
  // ---------------------------------------
  it("renders vehicle list and close button", () => {
    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={jest.fn()}
        onClose={jest.fn()}
        vehicleLoading={false}
      />
    );

    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(screen.getByText(/Honda Civic \(2019\)/)).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  // ---------------------------------------
  // Filtering vehicles
  // ---------------------------------------
  it("filters vehicles correctly", () => {
    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={jest.fn()}
        onClose={jest.fn()}
        vehicleLoading={false}
      />
    );

    const input = screen.getByPlaceholderText("Search vehicles...");

    fireEvent.change(input, { target: { value: "Toyota" } });
    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(screen.queryByText(/Honda Civic \(2019\)/)).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Manual" } });
    expect(screen.getByText(/Honda Civic \(2019\)/)).toBeInTheDocument();
    expect(screen.queryByText(/Toyota Corolla \(2020\)/)).not.toBeInTheDocument();
  });

  // ---------------------------------------
  // No matches found
  // ---------------------------------------
  it("shows 'No vehicles found' message", () => {
    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={jest.fn()}
        onClose={jest.fn()}
        vehicleLoading={false}
      />
    );

    fireEvent.change(screen.getByPlaceholderText("Search vehicles..."), {
      target: { value: "XYZ" }
    });

    expect(screen.getByText(/No vehicles found/)).toBeInTheDocument();
  });

  // ---------------------------------------
  // Selecting and confirming vehicle
  // ---------------------------------------
  it("allows selecting vehicle and confirming", () => {
    const onSelectMock = jest.fn();

    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={onSelectMock}
        onClose={jest.fn()}
        vehicleLoading={false}
      />
    );

    // Click vehicle item (selects it)
    const toyotaItem = screen.getByText(/Toyota Corolla \(2020\)/).closest(".vehicle-list-item")!;
    fireEvent.click(toyotaItem);

    // Click confirm button
    const confirmButton = screen.getByRole("button", { name: "Confirm Vehicle" });
    fireEvent.click(confirmButton);

    expect(onSelectMock).toHaveBeenCalledWith(vehicles[0]);
  });

  // ---------------------------------------
  // Close overlay
  // ---------------------------------------
  it("calls onClose when close button clicked", () => {
    const onCloseMock = jest.fn();

    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={jest.fn()}
        onClose={onCloseMock}
        vehicleLoading={false}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  // ---------------------------------------
  // Loading state
  // ---------------------------------------
  it("shows loading spinner when vehicleLoading is true", () => {
    render(
      <VehicleOverlay
        vehicles={vehicles}
        onSelectVehicle={jest.fn()}
        onClose={jest.fn()}
        vehicleLoading={true}
      />
    );

    expect(screen.getByLabelText("Vehicle Section Spinner")).toBeInTheDocument();
    expect(screen.getByText("This can sometimes take several minutes...")).toBeInTheDocument();
  });
});
