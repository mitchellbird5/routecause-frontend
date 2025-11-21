import { fetchVehicles } from "@/services/vehicleService";
import { handleApiError } from "@/lib/handleError";
import { Vehicle } from "@/types/vehicle.types";

jest.mock("@/lib/handleError", () => ({
  handleApiError: jest.fn(),
}));

describe("fetchVehicles", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    process.env = { ...OLD_ENV, NEXT_PUBLIC_API_URL: "http://mock-api" };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  const mockMake = "Toyota";
  const mockModel = "Corolla";
  const mockYear = "2020";

  const mockVehicles: Vehicle[] = [
    {
      id: 1,
      make: "Toyota",
      model: "Corolla",
      modelYear: "2020",
      transmission: "Automatic",
      vehicleClass: "Sedan",
      fuelType: "Gasoline",
      cylinders: 4,
      engineSize_L: 1.8,
      fuelConsumptionCity_L100km: 20,
      fuelConsumptionHwy_L100km: 30,
      fuelConsumptionComb_L100km: 25,
      CO2Emissions_gKm: 40,
    },
  ];

  it("calls fetch with correct URL and returns data", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue(mockVehicles),
    });

    const result = await fetchVehicles(mockMake, mockModel, mockYear);

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-api/api/vehicles?make=Toyota&model=Corolla&year=2020"
    );
    expect(handleApiError).toHaveBeenCalled();
    expect(result).toEqual(mockVehicles);
  });

  it("calls handleApiError even on non-ok responses", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      json: jest.fn().mockResolvedValue([]),
    });

    await fetchVehicles(mockMake, mockModel, mockYear);

    expect(handleApiError).toHaveBeenCalled();
  });

  it("throws if fetch rejects", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

    await expect(fetchVehicles(mockMake, mockModel, mockYear)).rejects.toThrow("Network error");
  });
});
