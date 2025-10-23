import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import * as vehicleService from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";

// Mock the vehicle service module
jest.mock("@/services/vehicleService");

const mockVehicles: Vehicle[] = [
  {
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
  },
  {
    id: 2,
    make: "Honda",
    model: "Civic",
    model_year: "2019",
    fuel_type: "Gasoline",
    transmission: "Manual",
    cylinders: 4,
    engine_size: 2.0,
    vehicle_class: "Hatchback",
    fuel_consumption_city: 10,
    fuel_consumption_hwy: 20,
    fuel_consumption_comb: 15,
    co2_emissions: 30
  },
];

describe("VehicleForm", () => {
  const fetchVehiclesMock = vehicleService.fetchVehicles as jest.MockedFunction<
    typeof vehicleService.fetchVehicles
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    fetchVehiclesMock.mockReset();
  });

  it("renders inputs and search button", () => {
    render(<VehicleForm />);
    expect(screen.getByPlaceholderText("Make")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Model")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Year")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /search button/i })).toBeInTheDocument();
  });

  it("fetches vehicles and shows overlay on search", async () => {
    fetchVehiclesMock.mockResolvedValue(mockVehicles);

    render(<VehicleForm />);

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => {
      expect(screen.getByText("Select a Vehicle")).toBeInTheDocument();
    });

    expect(fetchVehiclesMock).toHaveBeenCalledTimes(1);
  });

  it("selects a vehicle and closes overlay", async () => {
    fetchVehiclesMock.mockResolvedValue(mockVehicles);
    const onVehicleSelectMock = jest.fn();

    render(<VehicleForm onVehicleSelect={onVehicleSelectMock} />);

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText(/Toyota Corolla \(2020\)/));

    const firstVehicleItem = screen.getByText(/Toyota Corolla \(2020\)/).closest("div")!;
    fireEvent.click(firstVehicleItem);

    const confirmButton = screen.getByRole("button", { name: "Confirm Vehicle" });
    fireEvent.click(confirmButton);

    expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument();
    expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    expect(onVehicleSelectMock).toHaveBeenCalledWith(mockVehicles[0]);
  });

  it("clears selected vehicle", async () => {
    fetchVehiclesMock.mockResolvedValue(mockVehicles);
    const onVehicleSelectMock = jest.fn();

    render(<VehicleForm onVehicleSelect={onVehicleSelectMock} />);

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText(/Toyota Corolla \(2020\)/));

    fireEvent.click(screen.getByText(/Toyota Corolla \(2020\)/).closest("div")!);
    fireEvent.click(screen.getByRole("button", { name: "Confirm Vehicle" }));

    const clearButton = screen.getByRole("button", { name: "Clear selected vehicle" });
    fireEvent.click(clearButton);

    expect(screen.queryByText(/Toyota Corolla \(2020\)/)).not.toBeInTheDocument();
    expect(onVehicleSelectMock).toHaveBeenCalledWith(undefined);
  });

  it("closes overlay without selecting vehicle", async () => {
    fetchVehiclesMock.mockResolvedValue(mockVehicles);

    render(<VehicleForm />);

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText("Select a Vehicle"));

    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeButton);

    expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument();
  });
});
