jest.mock("lodash.debounce", () => (fn: any) => {
  fn.cancel = jest.fn();
  return fn;
});


import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import AddressAutocomplete from "@/components/trip/AddressAutocomplete";
import { fetchGeocodeMulti } from "@/services/geocodeService";
import { useApiRateLimit } from "@/hooks/useApiRateLimit";

jest.mock("@/services/geocodeService", () => ({
  fetchGeocodeMulti: jest.fn(),
}));

const clearRateLimit = jest.fn();
const triggerRateLimit = jest.fn();

jest.mock("@/hooks/useApiRateLimit", () => ({
  useApiRateLimit: jest.fn(() => ({
    rateLimitExceeded: false,
    rateLimitType: null,
    triggerRateLimit,
    clearRateLimit,
  })),
}));

const mockFetch = fetchGeocodeMulti as jest.Mock;
const mockUseApiRateLimit = useApiRateLimit as jest.Mock;

function setup(props: Partial<React.ComponentProps<typeof AddressAutocomplete>> = {}) {
  const onSelect = jest.fn();
  render(<AddressAutocomplete value="" onSelect={onSelect} {...props} />);
  const input = screen.getByRole("textbox");
  return { input, onSelect };
}

describe("AddressAutocomplete", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ---------------------------------------------
  // INITIAL RENDER
  // ---------------------------------------------
  it("renders input with placeholder", () => {
    setup({ placeholder: "Enter address" });
    expect(screen.getByPlaceholderText("Enter address")).toBeInTheDocument();
  });

  it("disables input when disabled=true", () => {
    setup({ disabled: true });
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  // ---------------------------------------------
  // FETCHING BEHAVIOR
  // ---------------------------------------------
  it("fetches suggestions when typing", async () => {
    mockFetch.mockResolvedValueOnce([
      { address: "123 Test St", coordinates: [1, 2] },
    ]);

    const { input } = setup();
    await act(async () => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "123" } });
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith("123", 3);
    });

    const suggestion = await screen.findByText("123 Test St");
    expect(suggestion).toBeInTheDocument();
  });

  it("does not fetch suggestions for blank input", async () => {
    const { input } = setup();
    fireEvent.change(input, { target: { value: "   " } });
    await waitFor(() => {
      expect(mockFetch).not.toHaveBeenCalled();
    });
  });

  it("shows 'Loading...' while fetching", async () => {
    mockFetch.mockImplementationOnce(
      () => new Promise((resolve) => setTimeout(() => resolve([]), 0))
    );

    const { input } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Main" } });

    expect(await screen.findByText("Loading...")).toBeInTheDocument();
  });

  it("shows 'No addresses found' if fetch returns empty", async () => {
    mockFetch.mockResolvedValueOnce([]);
    const { input } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "NoMatch" } });

    await screen.findByText("No addresses found");
  });

  // ---------------------------------------------
  // DROPDOWN BEHAVIOR
  // ---------------------------------------------
  it("shows suggestions dropdown when focused and has results", async () => {
    mockFetch.mockResolvedValueOnce([
      { address: "A Street", coordinates: [1, 1] },
    ]);

    const { input } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "A" } });

    await screen.findByText("A Street");
    expect(screen.getByRole("list")).toBeInTheDocument();
  });

  it("calls onSelect when a suggestion is clicked", async () => {
    mockFetch.mockResolvedValueOnce([
      { address: "Click St", coordinates: [5, 6] },
    ]);

    const { input, onSelect } = setup();
    fireEvent.focus(input);
    fireEvent.change(input, { target: { value: "Click" } });

    const suggestion = await screen.findByText("Click St");
    fireEvent.mouseDown(suggestion); // important: onMouseDown, not click

    expect(onSelect).toHaveBeenCalledWith("Click St", [5, 6]);
    expect(input).toHaveValue("Click St");
  });

  // ---------------------------------------------
  // MANUAL SELECTION (Enter / Blur)
  // ---------------------------------------------
  it("calls onSelect manually when pressing Enter", async () => {
    const { input, onSelect } = setup();
    fireEvent.change(input, { target: { value: "Manual Input" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(onSelect).toHaveBeenCalledWith("Manual Input");
  });

  it("calls onSelect manually on blur if not hovering dropdown", async () => {
    const { input, onSelect } = setup();
    fireEvent.change(input, { target: { value: "Blur Address" } });

    // simulate blur
    fireEvent.blur(input);

    expect(onSelect).toHaveBeenCalledWith("Blur Address");
  });

  it("does NOT call onSelect on blur while hovering dropdown", async () => {
    const { input, onSelect } = setup();

    // Set the fetch mock **before change**
    mockFetch.mockResolvedValueOnce([{ address: "Hover St", coordinates: [0, 0] }]);

    // Focus input and type
    await act(async () => {
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: "Hover Addr" } });
    });

    // Wait for the dropdown suggestion to appear
    const dropdownItem = await screen.findByText("Hover St");

    // Hover the dropdown
    fireEvent.mouseEnter(dropdownItem.parentElement!);

    // Blur the input while hovering
    fireEvent.blur(input);

    // onSelect should NOT be called
    expect(onSelect).not.toHaveBeenCalled();
  });

  // ---------------------------------------------
  // VALUE SYNC & CLEARING
  // ---------------------------------------------
  it("syncs external value prop changes", async () => {
    const { rerender } = render(
      <AddressAutocomplete value="Old" onSelect={jest.fn()} />
    );

    expect(screen.getByDisplayValue("Old")).toBeInTheDocument();

    rerender(<AddressAutocomplete value="New Address" onSelect={jest.fn()} />);
    expect(screen.getByDisplayValue("New Address")).toBeInTheDocument();
  });

  it("clears suggestions when value becomes empty", async () => {
    const { rerender } = render(
      <AddressAutocomplete value="HasValue" onSelect={jest.fn()} />
    );

    rerender(<AddressAutocomplete value="" onSelect={jest.fn()} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("AddressAutocomplete - ApiRateWarning", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders ApiRateWarning when rate limit exceeded", () => {
    mockUseApiRateLimit.mockReturnValue({
      rateLimit: { limitFreq: "minute", timeToResetMs: 60000 },
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });

    setup();

    // Match the paragraph specifically
    const warning = screen.getByText(
      /Minute API rate limit exceeded\. Please wait \d{2}:\d{2}:\d{2} until it resets\./i
    );
    expect(warning).toBeInTheDocument();
  });

  it("calls clearRateLimit when ApiRateWarning is closed", () => {
    const clearRateLimit = jest.fn();
    mockUseApiRateLimit.mockReturnValue({
      rateLimit: { limitFreq: "daily", timeToResetMs: 60000 },
      triggerRateLimit: jest.fn(),
      clearRateLimit,
    });

    setup();

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(clearRateLimit).toHaveBeenCalled();
  });

  it("does not render ApiRateWarning when rate limit is null", () => {
    mockUseApiRateLimit.mockReturnValue({
      rateLimit: null,
      triggerRateLimit: jest.fn(),
      clearRateLimit: jest.fn(),
    });

    setup();

    const warning = screen.queryByText(/rate limit exceeded/i);
    expect(warning).not.toBeInTheDocument();
  });
});
