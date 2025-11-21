import { fetchEmissionsComparison } from "@/services/emissionsService";
import { handleApiError } from "@/lib/handleError";
import { EmissionEquivalentRow } from "@/types/emissions.types";

jest.mock("@/lib/handleError", () => ({
  handleApiError: jest.fn(),
}));

describe("fetchEmissionsComparison", () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
    process.env = { ...OLD_ENV, NEXT_PUBLIC_API_URL: "http://mock-api" };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  const mockColumn = "vehicle";
  const mockFilter = "Car";
  const mockEmissions = [10, 20];

  const mockResponse: EmissionEquivalentRow[] = [
    {
      label: "Car A",
      category: "Transport",
      emission_equivalent_value: [10, 20],
      emission_equivalent_unit: "kg CO2e",
      description: "Some description",
      source: "Test Source",
      equivalent_description: "Equivalent desc"
    },
  ];

  it("calls fetch with correct URL and returns data", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
      json: jest.fn().mockResolvedValue(mockResponse),
    });

    const result = await fetchEmissionsComparison(mockColumn, mockFilter, mockEmissions);

    expect(global.fetch).toHaveBeenCalledWith(
      "http://mock-api/api/emissions-comparison?column=vehicle&filter=Car&emissions=10,20"
    );

    expect(handleApiError).toHaveBeenCalled();
    expect(result).toEqual(mockResponse);
  });

  it("calls handleApiError even on non-ok responses", async () => {
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 400,
      json: jest.fn().mockResolvedValue([]),
    });

    await fetchEmissionsComparison(mockColumn, mockFilter, mockEmissions);

    expect(handleApiError).toHaveBeenCalled();
  });

  it("handles fetch rejection", async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error("Network error"));

    await expect(fetchEmissionsComparison(mockColumn, mockFilter, mockEmissions))
      .rejects
      .toThrow("Network error");
  });
});
