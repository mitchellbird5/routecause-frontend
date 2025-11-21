import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import * as vehicleService from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";

// Mock the vehicle service module
jest.mock("@/services/vehicleService");

const mockFetchedVehicles: Vehicle[] = [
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

const mockCurrentVehicles: Vehicle[] = [
  {
    id: 1,
    make: "Toyota",
    model: "Camry",
    modelYear: "2015",
    fuelType: "Gasoline",
    transmission: "Automatic",
    cylinders: 4,
    engineSize_L: 2.2,
    vehicleClass: "Sedan",
    fuelConsumptionCity_L100km: 11,
    fuelConsumptionHwy_L100km: 17,
    fuelConsumptionComb_L100km: 23,
    CO2Emissions_gKm: 54
  },
  {
    id: 2,
    make: "Honda",
    model: "Jazz",
    modelYear: "2019",
    fuelType: "Gasoline",
    transmission: "Manual",
    cylinders: 4,
    engineSize_L: 1.0,
    vehicleClass: "Hatchback",
    fuelConsumptionCity_L100km: 16,
    fuelConsumptionHwy_L100km: 22,
    fuelConsumptionComb_L100km: 37,
    CO2Emissions_gKm: 42
  },
];

describe("VehicleForm", () => {
  const fetchVehiclesMock = vehicleService.fetchVehicles as jest.MockedFunction<
    typeof vehicleService.fetchVehicles
  >;

  let addVehicle: jest.Mock;
  let removeVehicle: jest.Mock;
  let clearVehicles: jest.Mock;
  let setVehicleLoading: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    fetchVehiclesMock.mockReset();

    addVehicle = jest.fn();
    removeVehicle = jest.fn();
    clearVehicles = jest.fn();
    setVehicleLoading = jest.fn();
  });

  const renderForm = () =>
  render(
    <VehicleForm
      addVehicle={addVehicle}
      removeVehicle={removeVehicle}
      clearVehicles={clearVehicles}
      selectedVehicles={mockCurrentVehicles}
      vehicleLoading={false}
      setVehicleLoading={setVehicleLoading}
    />
  );

  it("renders inputs and search button", () => {
    renderForm();
    expect(screen.getByPlaceholderText("Make")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Model")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Year")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /search button/i })).toBeInTheDocument();
  });

  it("fetches vehicles and shows overlay on search", async () => {
    fetchVehiclesMock.mockResolvedValue(mockFetchedVehicles);

    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => {
      expect(screen.getByText("Select a Vehicle")).toBeInTheDocument();
    });

    expect(fetchVehiclesMock).toHaveBeenCalledTimes(1);
  });

  it("selects a vehicle, calls addVehicle, clears inputs, and closes overlay", async () => {
    fetchVehiclesMock.mockResolvedValue(mockFetchedVehicles);

    renderForm();

    // Click search button
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    // Overlay appears with vehicle options
    const vehicleOption = await screen.findByText(/Toyota Corolla \(2020\)/);

    // First click: select (radio toggle)
    const item = vehicleOption.closest(".vehicle-list-item");
    expect(item).not.toBeNull(); // ensures it exists

    fireEvent.click(item as Element);

    // Assert: addVehicle should be called with selected vehicle
    expect(addVehicle).toHaveBeenCalledWith(mockFetchedVehicles[0]);

    // Overlay should close
    await waitFor(() =>
      expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument()
    );

    // Inputs should be cleared
    expect(screen.getByPlaceholderText("Make")).toHaveValue("");
    expect(screen.getByPlaceholderText("Model")).toHaveValue("");
    expect(screen.getByPlaceholderText("Year")).toHaveValue("");
  });

  it("allows adding multiple vehicles through repeated searches", async () => {
    fetchVehiclesMock.mockResolvedValue(mockFetchedVehicles);

    renderForm();

    // First search
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    // Select vehicle in overlay
    const toyotaOption = await screen.findByText(/Toyota Corolla \(2020\)/);
    const item = toyotaOption.closest(".vehicle-list-item");
    fireEvent.click(item!);

    expect(addVehicle).toHaveBeenCalledWith(mockFetchedVehicles[0]);

    // Second search
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    const hondaOption = await screen.findByText(/Honda Civic \(2019\)/);
    const item2 = hondaOption.closest(".vehicle-list-item");
    fireEvent.click(item2!);

    expect(addVehicle).toHaveBeenCalledWith(mockFetchedVehicles[1]);
  });


  it("closes overlay without selecting vehicle", async () => {
    fetchVehiclesMock.mockResolvedValue(mockFetchedVehicles);

    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText("Select a Vehicle"));

    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeButton);

    expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument();
  });
});