import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import * as vehicleService from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";

// Mock the vehicle service module
jest.mock("@/services/vehicleService");
jest.mock("@/hooks/useApiRateLimit");
const mockUseApiRateLimit = useApiRateLimit as jest.Mock;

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

  let setVehicleLoading: jest.Mock;
  let onVehicleSelect: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    fetchVehiclesMock.mockReset();

    setVehicleLoading = jest.fn();
    onVehicleSelect = jest.fn();

    mockUseApiRateLimit.mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });
  });

  const renderForm = () =>
  render(
    <VehicleForm
      onVehicleSelect={onVehicleSelect}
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
    fetchVehiclesMock.mockResolvedValue(mockVehicles);

    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => {
      expect(screen.getByText("Select a Vehicle")).toBeInTheDocument();
    });

    expect(fetchVehiclesMock).toHaveBeenCalledTimes(1);
  });

  it("selects a vehicle and closes overlay", async () => {
    fetchVehiclesMock.mockResolvedValue(mockVehicles);
    const onVehicleSelectMock = jest.fn();

    render(
      <VehicleForm
        onVehicleSelect={onVehicleSelectMock}
        vehicleLoading={false}
        setVehicleLoading={setVehicleLoading}
      />
    );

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

    render(
      <VehicleForm
        onVehicleSelect={onVehicleSelectMock}
        vehicleLoading={false}
        setVehicleLoading={setVehicleLoading}
      />
    );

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

    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    await waitFor(() => screen.getByText("Select a Vehicle"));

    const closeButton = screen.getByRole("button", { name: "Close" });
    fireEvent.click(closeButton);

    expect(screen.queryByText("Select a Vehicle")).not.toBeInTheDocument();
  });
});

describe("VehicleForm - ApiRateWarning", () => {
  let setVehicleLoading: jest.Mock;
  let onVehicleSelect: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();

    setVehicleLoading = jest.fn();
    onVehicleSelect = jest.fn();
  });

  const renderForm = () =>
  render(
    <VehicleForm
      onVehicleSelect={onVehicleSelect}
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
  let setVehicleLoading: jest.Mock;
  let onVehicleSelect: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    (useApiRateLimit as jest.Mock).mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });
    
    setVehicleLoading = jest.fn();
    onVehicleSelect = jest.fn();
  });

  const renderForm = () =>
  render(
    <VehicleForm
      onVehicleSelect={onVehicleSelect}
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
      { id: 0, make: "", model: "", model_year: "", fuel_type: "", transmission: "", cylinders: 0, engine_size: 0, vehicle_class: "", fuel_consumption_city: 0, fuel_consumption_hwy: 0, fuel_consumption_comb: 0, co2_emissions: 0 },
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
      { id: 0, make: "", model: "", model_year: "", fuel_type: "", transmission: "", cylinders: 0, engine_size: 0, vehicle_class: "", fuel_consumption_city: 0, fuel_consumption_hwy: 0, fuel_consumption_comb: 0, co2_emissions: 0 },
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
        model_year: "2020",
        fuel_type: "Gasoline",
        transmission: "Automatic",
        cylinders: 4,
        engine_size: 1.8,
        vehicle_class: "Sedan",
        fuel_consumption_city: 20,
        fuel_consumption_hwy: 30,
        fuel_consumption_comb: 25,
        co2_emissions: 40,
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
