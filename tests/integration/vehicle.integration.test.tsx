import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import { fetchVehicles } from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";

// Mock the vehicle service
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

describe("VehicleForm Integration", () => {
  let addVehicle: jest.Mock;
  let removeVehicle: jest.Mock;
  let clearVehicles: jest.Mock;
  let setVehicleLoading: jest.Mock;


  beforeEach(() => {
    (fetchVehicles as jest.Mock).mockResolvedValue(mockFetchedVehicles);
    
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

  it("handles search input and displays overlay", async () => {
    renderForm();

    // Fill inputs
    const makeInput = screen.getByPlaceholderText("Make");
    const modelInput = screen.getByPlaceholderText("Model");
    const yearInput = screen.getByPlaceholderText("Year");

    fireEvent.change(makeInput, { target: { value: "Toyota" } });
    fireEvent.change(modelInput, { target: { value: "Corolla" } });
    fireEvent.change(yearInput, { target: { value: "2020" } });

    expect(makeInput).toHaveValue("Toyota");
    expect(modelInput).toHaveValue("Corolla");
    expect(yearInput).toHaveValue("2020");

    // Trigger search
    const searchButton = screen.getByRole("button", { name: /search button/i });
    fireEvent.click(searchButton);

    // Wait for overlay to appear
    await waitFor(() => {
      expect(screen.getByText("Select a Vehicle")).toBeInTheDocument();
    });

    // Check that vehicles are listed
    expect(screen.getByText(/Toyota Corolla/)).toBeInTheDocument();
    expect(screen.getByText(/Honda Civic/)).toBeInTheDocument();
  });

  it("filters overlay vehicles by search input", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => screen.getByText("Select a Vehicle"));

    const overlaySearch = screen.getByPlaceholderText("Search vehicles...");
    fireEvent.change(overlaySearch, { target: { value: "Honda" } });

    expect(screen.queryByText(/Toyota Corolla/)).not.toBeInTheDocument();
    expect(screen.getByText(/Honda Civic/)).toBeInTheDocument();
  });

  it("selects a vehicle via the overlay and closes correctly", async () => {
    renderForm();

    // Open the search overlay
    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => screen.getByText("Select a Vehicle"));

    // Select the first vehicle radio input
    const firstRadio = screen.getAllByRole("radio")[0];
    fireEvent.click(firstRadio);

    // Click the confirm button
    const confirmButton = screen.getByRole("button", { name: /confirm vehicle/i });
    fireEvent.click(confirmButton);

    // Overlay should close
    await waitFor(() =>
      expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument()
    );

    // addVehicle should be called with first vehicle
    expect(addVehicle).toHaveBeenCalledWith(mockFetchedVehicles[0]);

    // Inputs should be cleared
    expect(screen.getByPlaceholderText("Make")).toHaveValue("");
    expect(screen.getByPlaceholderText("Model")).toHaveValue("");
    expect(screen.getByPlaceholderText("Year")).toHaveValue("");
  });

  it("opens edit vehicles overlay when Edit button is clicked", async () => {
    renderForm();

    // Edit button should appear because selectedVehicles exist
    const editButton = screen.getByRole("button", { name: /edit vehicles/i });
    fireEvent.click(editButton);

    await waitFor(() => {
      expect(screen.getByText(/Camry/)).toBeInTheDocument();
      expect(screen.getByText(/Jazz/)).toBeInTheDocument();
    });
  });

  it("closes overlay without selection", async () => {
    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => screen.getByText("Select a Vehicle"));

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument();
  });
});
