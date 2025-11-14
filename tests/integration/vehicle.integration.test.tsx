import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import VehicleForm from "@/components/vehicle/VehicleForm";
import { fetchVehicles } from "@/services/vehicleService";
import { Vehicle } from "@/types/vehicle.types";

// Mock the vehicle service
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

describe("VehicleForm Integration", () => {
  let setVehicleLoading: jest.Mock;
  let onVehicleSelect: jest.Mock;

  beforeEach(() => {
    (fetchVehicles as jest.Mock).mockResolvedValue(mockVehicles);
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

  it("handles search input and displays overlay", async () => {
    const onVehicleSelect = jest.fn();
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

  it("selects a vehicle and displays SelectedVehicleCard", async () => {
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => screen.getByText("Select a Vehicle"));

    // Select the first vehicle
    const firstRadio = screen.getAllByRole("radio")[0];
    fireEvent.click(firstRadio);

    // Confirm selection
    const confirmButton = screen.getByRole("button", { name: /confirm vehicle/i });
    fireEvent.click(confirmButton);

    // Check that SelectedVehicleCard is rendered
    await waitFor(() => {
      expect(screen.getByText(/Toyota Corolla \(2020\)/)).toBeInTheDocument();
    });

    // Ensure onVehicleSelect is called
    expect(onVehicleSelect).toHaveBeenCalledWith(mockVehicles[0]);
  });

  it("clears selected vehicle", async () => {
    renderForm();

    fireEvent.click(screen.getByRole("button", { name: /search button/i }));

    await waitFor(() => screen.getByText("Select a Vehicle"));

    // Select and confirm
    fireEvent.click(screen.getAllByRole("radio")[0]);
    fireEvent.click(screen.getByRole("button", { name: /confirm vehicle/i }));

    const clearButton = screen.getByRole("button", { name: /clear selected vehicle/i });
    fireEvent.click(clearButton);

    expect(screen.queryByText(/Toyota Corolla/)).not.toBeInTheDocument();
    expect(onVehicleSelect).toHaveBeenCalledWith(undefined);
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
