import { renderHook, act } from "@testing-library/react";
import { useCurrency } from "@/hooks/options/useCurrency";

describe("useCurrency hook", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with default symbol when no localStorage value exists", () => {
    const { result } = renderHook(() => useCurrency());
    expect(result.current.currency).toBe("$");
  });

  it("initializes with provided initial symbol if no localStorage value exists", () => {
    const { result } = renderHook(() => useCurrency("€"));
    expect(result.current.currency).toBe("€");
  });

  it("initializes with value from localStorage if present", () => {
    localStorage.setItem("currencySymbol", "£");
    const { result } = renderHook(() => useCurrency("$"));
    expect(result.current.currency).toBe("£");
  });

  it("updates the currency correctly when updateCurrency is called", () => {
    const { result } = renderHook(() => useCurrency());
    
    act(() => {
      result.current.updateCurrency("€");
    });

    expect(result.current.currency).toBe("€");
    expect(localStorage.getItem("currencySymbol")).toBe("€");
  });

  it("overwrites localStorage value when updateCurrency is called multiple times", () => {
    localStorage.setItem("currencySymbol", "$");
    const { result } = renderHook(() => useCurrency());

    act(() => {
      result.current.updateCurrency("£");
    });
    expect(result.current.currency).toBe("£");
    expect(localStorage.getItem("currencySymbol")).toBe("£");

    act(() => {
      result.current.updateCurrency("¥");
    });
    expect(result.current.currency).toBe("¥");
    expect(localStorage.getItem("currencySymbol")).toBe("¥");
  });
});
