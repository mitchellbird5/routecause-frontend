// __tests__/useAutoScroll.test.tsx
import { renderHook } from "@testing-library/react";
import { useAutoScroll } from "@/hooks/options/useAutoScroll";
import { scrollToSection } from "@/lib/scroll";

// Mock scrollToSection
jest.mock("@/lib/scroll", () => ({
  scrollToSection: jest.fn(),
}));

describe("useAutoScroll", () => {
  beforeEach(() => {
    jest.useFakeTimers(); // Use fake timers for setTimeout
    (scrollToSection as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("calls scrollToSection when all conditions are met", () => {
    const emissionsLoaded = { car: true, bike: true };

    const { result } = renderHook(
      (props) => useAutoScroll(props),
      {
        initialProps: {
          tripResult: {
            distance_km: 100,
            hours: 2,
            minutes: 15,
            route: [],
            wayCategory: {
              summary: {},
              values: [],
            },
          },
          routePlotted: true,
          emissionsLoaded,
          tripVersion: 1,
        },
      }
    );

    // Assign a div to the hook's resultsRef
    const div = document.createElement("div");
    result.current.resultsRef.current = div;

    // Fast-forward the timeout
    jest.runAllTimers();

    expect(scrollToSection).toHaveBeenCalledWith(div, {
      offset: 8,
      smooth: true,
    });
  });

  it("does not call scrollToSection if tripResult is false", () => {
    const { result } = renderHook(() =>
      useAutoScroll({
        tripResult: null,
        routePlotted: true,
        emissionsLoaded: { car: true },
        tripVersion: 1,
      })
    );

    // Assign a div to resultsRef just in case
    result.current.resultsRef.current = document.createElement("div");

    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if routePlotted is false", () => {
    const { result } = renderHook(() =>
      useAutoScroll({
        tripResult: {
          distance_km: 100,
          hours: 2,
          minutes: 15,
          route: [],
          wayCategory: {
            summary: {},
            values: [],
          },
        },
        routePlotted: false,
        emissionsLoaded: { car: true },
        tripVersion: 1,
      })
    );

    result.current.resultsRef.current = document.createElement("div");

    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if emissions are not fully loaded", () => {
    const { result } = renderHook(() =>
      useAutoScroll({
        tripResult: {
          distance_km: 100,
          hours: 2,
          minutes: 15,
          route: [],
          wayCategory: {
            summary: {},
            values: [],
          },
        },
        routePlotted: true,
        emissionsLoaded: { car: true, bike: false },
        tripVersion: 1,
      })
    );

    result.current.resultsRef.current = document.createElement("div");

    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if autoScrollEnabled is false", () => {
    const { result } = renderHook(() =>
      useAutoScroll({
        tripResult: {
          distance_km: 100,
          hours: 2,
          minutes: 15,
          route: [],
          wayCategory: {
            summary: {},
            values: [],
          },
        },
        routePlotted: true,
        emissionsLoaded: { car: true, bike: true },
        tripVersion: 1,
        initialAutoScrollEnabled: false, // <-- start disabled
      })
    );

    result.current.resultsRef.current = document.createElement("div");

    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("clears timeout on unmount", () => {
    const emissionsLoaded = { car: true, bike: true };
    const { result, unmount } = renderHook(
      (props) => useAutoScroll(props),
      {
        initialProps: {
          tripResult: {
            distance_km: 100,
            hours: 2,
            minutes: 15,
            route: [],
            wayCategory: {
              summary: {},
              values: [],
            },
          },
          routePlotted: true,
          emissionsLoaded,
          tripVersion: 1,
        },
      }
    );

    // Assign a div to resultsRef
    result.current.resultsRef.current = document.createElement("div");

    const clearTimeoutSpy = jest.spyOn(global, "clearTimeout");
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });
});
