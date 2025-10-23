import "@testing-library/jest-dom";
import { cleanup } from "@testing-library/react";

beforeAll(() => {
  jest.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    cb(0);
    return 0 as unknown as number;
  });
});

beforeEach(() => {
  jest.useRealTimers(); // reset timers BEFORE each test
  jest.clearAllMocks();
  cleanup();
  document.body.innerHTML = ""; // clear DOM manually (helps React Testing Library)
});