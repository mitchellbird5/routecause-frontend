import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import * as vehicleService from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";

// Mock the vehicle service module
jest.mock("@/services/vehicleService");
jest.mock("@/hooks/useApiRateLimit");
const mockUseApiRateLimit = useApiRateLimit as jest.Mock;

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

    mockUseApiRateLimit.mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });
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

    // Must click confirm button (new UI behavior)
    fireEvent.click(screen.getByRole("button", { name: "Confirm Vehicle" }));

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

    // Click Confirm Vehicle button
    fireEvent.click(screen.getByRole("button", { name: "Confirm Vehicle" }));

    expect(addVehicle).toHaveBeenCalledWith(mockFetchedVehicles[0]);

    // Second search
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    const hondaOption = await screen.findByText(/Honda Civic \(2019\)/);
    const item2 = hondaOption.closest(".vehicle-list-item");
    fireEvent.click(item2!);

    fireEvent.click(screen.getByRole("button", { name: "Confirm Vehicle" }));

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

describe("VehicleForm - ApiRateWarning", () => {
  let addVehicle: jest.Mock;
  let removeVehicle: jest.Mock;
  let clearVehicles: jest.Mock;
  let setVehicleLoading: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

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

  it("renders minute warning message with formatted countdown", () => {
    // Mock a rate limit for testing
    const now = Date.now();
    const oneHourOneMinuteOneSecondLater = now + 3661000; // 1h 1m 1s in ms

    mockUseApiRateLimit.mockReturnValue({
      rateLimit: { limitFreq: "minute", timeToResetMs: oneHourOneMinuteOneSecondLater },
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });

    renderForm();

    // Find the warning by static text + flexible countdown
    const warning = screen.getByText((content) =>
      content.startsWith("Minute API rate limit exceeded")
    );
    expect(warning).toBeInTheDocument();

    // Optional: parse HH:MM:SS and verify numeric format
    const timeMatch = warning.textContent?.match(/(\d{2}):(\d{2}):(\d{2})/);
    expect(timeMatch).not.toBeNull();

    const [hours, minutes, seconds] = timeMatch!.slice(1, 4).map(Number);
    expect(hours).toBeGreaterThanOrEqual(0);
    expect(minutes).toBeGreaterThanOrEqual(0);
    expect(seconds).toBeGreaterThanOrEqual(0);
  });

  it("calls clearRateLimit when close button is clicked", () => {
    const clearRateLimit = jest.fn();

    mockUseApiRateLimit.mockReturnValue({
      rateLimit: { limitFreq: "minute", timeToResetMs: Date.now() + 60000 },
      triggerRateLimit: jest.fn(),
      clearRateLimit,
    });

    renderForm();

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(clearRateLimit).toHaveBeenCalled();
  });

  it("does not render warning when rateLimit is null", () => {
    mockUseApiRateLimit.mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });

    renderForm();

    const warning = screen.queryByText(/rate limit exceeded/i);
    expect(warning).not.toBeInTheDocument();
  });
  
});

describe("VehicleForm - UnexpectedError handling", () => {
  let addVehicle: jest.Mock;
  let removeVehicle: jest.Mock;
  let clearVehicles: jest.Mock;
  let setVehicleLoading: jest.Mock;


  beforeEach(() => {
    jest.clearAllMocks();
    (useApiRateLimit as jest.Mock).mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });
    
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

  it("sets unexpectedError to true when fetchVehicles throws", async () => {
    jest.spyOn(vehicleService, "fetchVehicles").mockRejectedValueOnce(new Error("Network error"));

    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() =>
      expect(screen.getByText(/An unexpected error has occurred./i)).toBeInTheDocument()
    );
  });

  it("sets unexpectedError to true when API returns invalid sentinel result", async () => {
    jest.spyOn(vehicleService, "fetchVehicles").mockResolvedValueOnce([
      { id: 0, make: "", model: "", modelYear: "", fuelType: "", transmission: "", cylinders: 0, engineSize_L: 0, vehicleClass: "", fuelConsumptionCity_L100km: 0, fuelConsumptionHwy_L100km: 0, fuelConsumptionComb_L100km: 0, CO2Emissions_gKm: 0 },
    ]);

    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    await waitFor(() =>
      expect(screen.getByText(/An unexpected error has occurred./i)).toBeInTheDocument()
    );
  });

  it("resets unexpectedError to false after valid search", async () => {
    // First: trigger unexpectedError
    jest.spyOn(vehicleService, "fetchVehicles").mockResolvedValueOnce([
      { id: 0, make: "", model: "", modelYear: "", fuelType: "", transmission: "", cylinders: 0, engineSize_L: 0, vehicleClass: "", fuelConsumptionCity_L100km: 0, fuelConsumptionHwy_L100km: 0, fuelConsumptionComb_L100km: 0, CO2Emissions_gKm: 0 },
    ]);

    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText(/An unexpected error has occurred./i));
    expect(screen.getByText(/An unexpected error has occurred./i)).toBeInTheDocument();

    // Then: return valid data on next search
    jest.spyOn(vehicleService, "fetchVehicles").mockResolvedValueOnce([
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
        CO2Emissions_gKm: 40,
      },
    ]);

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText(/select a vehicle/i));

    expect(screen.queryByText(/An unexpected error has occurred./i)).not.toBeInTheDocument();
  });

  it("hides UnexpectedErrorWarning when close button clicked", async () => {
    jest.spyOn(vehicleService, "fetchVehicles").mockRejectedValueOnce(new Error("Network error"));

    renderForm();
    fireEvent.click(screen.getByRole("button", { name: /search/i }));

    const warning = await screen.findByText(/An unexpected error has occurred./i);
    expect(warning).toBeInTheDocument();

    const popup = warning.closest(".emission-popup-overlay")! as HTMLElement;
    const closeButton = within(popup).getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    await waitFor(() =>
      expect(screen.queryByText(/An unexpected error has occurred./i)).not.toBeInTheDocument()
    );
  });
});
