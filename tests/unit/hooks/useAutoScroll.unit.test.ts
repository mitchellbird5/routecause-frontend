// __tests__/useAutoScroll.test.tsx
import { renderHook } from "@testing-library/react";
import { useAutoScroll } from "@/components/hooks/useAutoScroll";
import { scrollToSection } from "@/utils/scroll";

// Mock scrollToSection
jest.mock("@/utils/scroll", () => ({
  scrollToSection: jest.fn(),
}));

describe("useAutoScroll", () => {
  let resultsRef: { current: HTMLDivElement | null };

  beforeEach(() => {
    jest.useFakeTimers(); // Use fake timers for setTimeout
    resultsRef = { current: document.createElement("div") };
    (scrollToSection as jest.Mock).mockClear();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("calls scrollToSection when all conditions are met", () => {
    const emissionsLoaded = { car: true, bike: true };
    const { rerender } = renderHook(
      (props) => useAutoScroll(props),
      {
        initialProps: {
          tripResult: {},
          routePlotted: true,
          emissionsLoaded,
          autoScrollEnabled: true,
          resultsRef,
          tripVersion: 1,
        },
      }
    );

    // Fast-forward the timeout
    jest.runAllTimers();

    expect(scrollToSection).toHaveBeenCalledWith(resultsRef.current, {
      offset: 8,
      smooth: true,
    });
  });

  it("does not call scrollToSection if tripResult is falsy", () => {
    renderHook(() =>
      useAutoScroll({
        tripResult: null,
        routePlotted: true,
        emissionsLoaded: { car: true },
        autoScrollEnabled: true,
        resultsRef,
        tripVersion: 1,
      })
    );
    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if routePlotted is false", () => {
    renderHook(() =>
      useAutoScroll({
        tripResult: {},
        routePlotted: false,
        emissionsLoaded: { car: true },
        autoScrollEnabled: true,
        resultsRef,
        tripVersion: 1,
      })
    );
    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if emissions are not fully loaded", () => {
    renderHook(() =>
      useAutoScroll({
        tripResult: {},
        routePlotted: true,
        emissionsLoaded: { car: true, bike: false },
        autoScrollEnabled: true,
        resultsRef,
        tripVersion: 1,
      })
    );
    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("does not call scrollToSection if autoScrollEnabled is false", () => {
    renderHook(() =>
      useAutoScroll({
        tripResult: {},
        routePlotted: true,
        emissionsLoaded: { car: true, bike: true },
        autoScrollEnabled: false,
        resultsRef,
        tripVersion: 1,
      })
    );
    jest.runAllTimers();
    expect(scrollToSection).not.toHaveBeenCalled();
  });

  it("clears timeout on unmount", () => {
    const emissionsLoaded = { car: true, bike: true };
    const { unmount } = renderHook(
      (props) => useAutoScroll(props),
      {
        initialProps: {
          tripResult: {},
          routePlotted: true,
          emissionsLoaded,
          autoScrollEnabled: true,
          resultsRef,
          tripVersion: 1,
        },
      }
    );

    const clearTimeoutSpy = jest.spyOn(global, "clearTimeout");
    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
  });
});
