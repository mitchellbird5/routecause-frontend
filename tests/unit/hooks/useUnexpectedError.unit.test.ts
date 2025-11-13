import { renderHook, act } from "@testing-library/react";
import { useUnexpectedError } from "@/hooks/useUnexpectedError";

describe("useUnexpectedError hook", () => {
  it("should initialize with unexpectedError as false", () => {
    const { result } = renderHook(() => useUnexpectedError());

    expect(result.current.unexpectedError).toBe(false);
  });

  it("should update unexpectedError when setUnexpectedError is called", () => {
    const { result } = renderHook(() => useUnexpectedError());

    act(() => {
      result.current.setUnexpectedError(true);
    });

    expect(result.current.unexpectedError).toBe(true);

    act(() => {
      result.current.setUnexpectedError(false);
    });

    expect(result.current.unexpectedError).toBe(false);
  });

  it("should return an object with expected properties", () => {
    const { result } = renderHook(() => useUnexpectedError());

    expect(result.current).toHaveProperty("unexpectedError");
    expect(result.current).toHaveProperty("setUnexpectedError");
    expect(typeof result.current.setUnexpectedError).toBe("function");
  });
});
