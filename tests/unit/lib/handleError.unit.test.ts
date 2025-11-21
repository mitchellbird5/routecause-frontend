import { handleApiError } from "@/lib/handleError";
import { showPopup } from "@/components/warnings/Popup";
import { showRateLimitWarning } from "@/components/warnings/ApiRateWarning";

// Mock the popup and rate limit warning modules
jest.mock("@/components/warnings/Popup", () => ({
  showPopup: jest.fn(),
}));

jest.mock("@/components/warnings/ApiRateWarning", () => ({
  showRateLimitWarning: jest.fn(),
}));

describe("handleApiError", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("calls showRateLimitWarning for 429 response", async () => {
    const mockData = { limitFreq: "minute", timeToResetMs: 60000 };
    const res = {
      status: 429,
      ok: false,
      json: jest.fn().mockResolvedValue(mockData),
    } as unknown as Response;

    const result = await handleApiError(res);

    expect(res.json).toHaveBeenCalled();
    expect(showRateLimitWarning).toHaveBeenCalledWith(mockData.limitFreq, mockData.timeToResetMs);
    expect(result).toBeNull();
  });

  it("calls showPopup with Input Error for 400 response", async () => {
    const res = {
      status: 400,
      ok: false,
    } as unknown as Response;

    const result = await handleApiError(res);

    expect(showPopup).toHaveBeenCalledWith(
      "Input Error",
      "An input error has occured. Check all inputs."
    );
    expect(result).toBeNull();
  });

  it("calls showPopup with Unexpected Error for other non-ok responses", async () => {
    const res = {
      status: 500,
      ok: false,
    } as unknown as Response;

    const result = await handleApiError(res);

    expect(showPopup).toHaveBeenCalledWith(
      "Unexpected Error",
      "An unexpected error has occured."
    );
    expect(result).toBeNull();
  });

  it("does nothing for ok responses", async () => {
    const res = {
      status: 200,
      ok: true,
    } as unknown as Response;

    const result = await handleApiError(res);

    expect(showPopup).not.toHaveBeenCalled();
    expect(showRateLimitWarning).not.toHaveBeenCalled();
    expect(result).toBeUndefined();
  });
});
