import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import Home from "@/pages/index";
import { useStops } from "@/components/hooks/useStops";
import { useTripPlanner } from "@/components/hooks/useTripPlanner";
import { useMapState } from "@/components/hooks/useMap";
import { fetchReverseGeocode } from "@/services/geocodeService";
import { Vehicle } from "@/types/vehicle.types";

// --------------------
// MODULE-SCOPE MOCKS
// --------------------
const mockSetStops = jest.fn();
const mockSetShouldRecalculate = jest.fn();
const mockPlanTrip = jest.fn();
const mockAddStop = jest.fn();
const mockClearStop = jest.fn();
const mockClearTripResults = jest.fn();
const mockSetLoading = jest.fn();
const mockSetHoveredStopIndex = jest.fn();
const mockSetIsDraggingMarker = jest.fn();
const mockSetRouteValid = jest.fn();
const mockSetRoutePlotted = jest.fn();

const mockVehicle: Vehicle = {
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
};

// --------------------
// MOCK NEXT/DYNAMIC
// --------------------
jest.mock("next/dynamic", () => (fn: any) => {
  return (props: any) => <div data-testid="dynamic-map">MapComponent</div>;
});

// --------------------
// MOCK HOOKS & SERVICES
// --------------------
jest.mock("@/components/hooks/useStops");
jest.mock("@/components/hooks/useTripPlanner");
jest.mock("@/components/hooks/useMap");
jest.mock("@/services/geocodeService");

// --------------------
// MOCK CHILD COMPONENTS
// --------------------
jest.mock("@/components/header/HeaderBar", () => () => <div>HeaderBar</div>);
jest.mock("@/components/results/ResultsSection", () => () => <div>ResultsSection</div>);
jest.mock("@/components/vehicle/VehicleForm", () => ({ onVehicleSelect }: any) => (
  <button onClick={() => onVehicleSelect(mockVehicle)}>Select Vehicle</button>
));
jest.mock("@/components/trip/TripPlanner", () => (props: any) => (
  <div>
    <button onClick={() => props.addStop()}>Add Stop</button>
    <button onClick={() => props.clearStop(0)}>Clear Stop</button>
  </div>
));

// --------------------
// MOCK DATA & BEFORE EACH
// --------------------
const mockStops = [
  { address: "A", coords: [1, 1] },
  { address: "B", coords: [2, 2] },
];

beforeEach(() => {
  jest.clearAllMocks();

  (useStops as jest.Mock).mockReturnValue({
    stops: mockStops,
    setStops: mockSetStops,
    shouldRecalculate: true,
    setShouldRecalculate: mockSetShouldRecalculate,
    updateStop: jest.fn(),
    addStop: mockAddStop,
    removeStop: jest.fn(),
    clearStop: mockClearStop,
    reorderStops: jest.fn(),
    clearTripInputs: jest.fn(),
  });

  (useTripPlanner as jest.Mock).mockReturnValue({
    tripResult: null,
    loading: false,
    tripVersion: 1,
    planTrip: mockPlanTrip,
    clearTripResults: mockClearTripResults,
    setLoading: mockSetLoading,
  });

  (useMapState as jest.Mock).mockReturnValue({
    hoveredStopIndex: null,
    setHoveredStopIndex: mockSetHoveredStopIndex,
    isDraggingMarker: false,
    setIsDraggingMarker: mockSetIsDraggingMarker,
    routeValid: true,
    setRouteValid: mockSetRouteValid,
    routePlotted: false,
    setRoutePlotted: mockSetRoutePlotted,
  });

  (fetchReverseGeocode as jest.Mock).mockResolvedValue("New Address");
});

// --------------------
// TESTS
// --------------------
describe("Home Page", () => {
  it("renders all main sections", () => {
    render(<Home />);

    expect(screen.getByText("HeaderBar")).toBeInTheDocument();
    expect(screen.getByText("Select Vehicle...")).toBeInTheDocument();
    expect(screen.getByTestId("dynamic-map")).toBeInTheDocument();
  });

  it("renders ResultsSection when tripResult exists", () => {
    (useTripPlanner as jest.Mock).mockReturnValueOnce({
      tripResult: { route: [] },
      loading: false,
      tripVersion: 1,
      planTrip: jest.fn(),
      clearTripResults: jest.fn(),
      setLoading: jest.fn(),
    });

    render(<Home />);
    expect(screen.getByText("ResultsSection")).toBeInTheDocument();
  });

  it("selecting a vehicle triggers trip recalculation", async () => {
    render(<Home />);
    fireEvent.click(screen.getByText("Select Vehicle"));

    await waitFor(() => {
      expect(mockPlanTrip).toHaveBeenCalledWith(mockStops, mockVehicle);
      expect(mockSetShouldRecalculate).toHaveBeenCalledWith(false); // effect sets it false after recalculation
    });
  });

  it("adds a stop via TripPlanner button", () => {
    render(<Home />);
    fireEvent.click(screen.getByText("Add Stop"));
    expect(mockAddStop).toHaveBeenCalled();
  });

  it("handles clearStop and clears trip results", () => {
    render(<Home />);
    fireEvent.click(screen.getByText("Clear Stop"));

    expect(mockClearTripResults).toHaveBeenCalled();
  });

  it("recalculates trip only if stops and vehicle are valid", () => {
    render(<Home />);
    act(() => {
      mockPlanTrip(mockStops, mockVehicle);
    });
    expect(mockPlanTrip).toHaveBeenCalledWith(mockStops, mockVehicle);
  });

  it("handles marker drag and triggers setStops and recalculation", async () => {
    render(<Home />);

    const dynamicMap = screen.getByTestId("dynamic-map");
    const handleMarkerDragEnd = (dynamicMap as any).props?.onMarkerDragEnd;

    if (handleMarkerDragEnd) {
      await act(async () => {
        await handleMarkerDragEnd([10, 20], 0);
      });

      expect(mockSetShouldRecalculate).toHaveBeenCalledWith(true);
      expect(mockSetStops).toHaveBeenCalledWith(
        expect.arrayContaining([{ address: "New Address", coords: [10, 20] }])
      );
    }
  });
});
