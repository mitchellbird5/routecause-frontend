import { renderHook, act } from "@testing-library/react";
import { useFuelCost } from "@/hooks/useFuelCost";

describe("useFuelCost hook", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with empty string", () => {
    const { result } = renderHook(() => useFuelCost());
    expect(result.current.fuelCost).toBe("");
  });

  it("updates fuelCost state when setFuelCost is called", () => {
    const { result } = renderHook(() => useFuelCost());

    act(() => {
      result.current.setFuelCost("3.5");
    });

    expect(result.current.fuelCost).toBe("3.5");
  });

  it("saves fuelCost to localStorage when updated", () => {
    const { result } = renderHook(() => useFuelCost());

    act(() => {
      result.current.setFuelCost("4.2");
    });

    expect(localStorage.getItem("fuelCost")).toBe("4.2");
  });

  it("does not save to localStorage if fuelCost is empty", () => {
    const { result } = renderHook(() => useFuelCost());

    act(() => {
      result.current.setFuelCost("");
    });

    expect(localStorage.getItem("fuelCost")).toBeNull();
  });

  it("updates localStorage correctly on multiple changes", () => {
    const { result } = renderHook(() => useFuelCost());

    act(() => {
      result.current.setFuelCost("1.1");
    });
    expect(localStorage.getItem("fuelCost")).toBe("1.1");

    act(() => {
      result.current.setFuelCost("2.2");
    });
    expect(localStorage.getItem("fuelCost")).toBe("2.2");
  });
});
