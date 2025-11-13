import { render, screen, fireEvent } from "@testing-library/react";
import ThemeToggle from "@/components/header/ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();
  });

  it("renders the switch with correct default aria-label", () => {
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;
    expect(switchInput).toBeInTheDocument();
    expect(switchInput).toHaveAttribute("aria-label", "Switch to light mode");
    expect(switchInput.checked).toBe(true); // dark mode by default
  });

  it("applies light theme from localStorage on mount", () => {
    localStorage.setItem("theme", "light");
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;

    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(switchInput.checked).toBe(false); // isLight = true → checked={!isLight} = false
    expect(switchInput).toHaveAttribute("aria-label", "Switch to dark mode");
  });

  it("applies dark theme by default if localStorage is empty", () => {
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;

    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(switchInput.checked).toBe(true);
    expect(switchInput).toHaveAttribute("aria-label", "Switch to light mode");
  });

  it("toggles from dark to light theme when clicked", () => {
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;

    fireEvent.click(switchInput);

    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(switchInput.checked).toBe(false);
    expect(switchInput).toHaveAttribute("aria-label", "Switch to dark mode");
  });

  it("toggles from light to dark theme when clicked", () => {
    localStorage.setItem("theme", "light");
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;

    fireEvent.click(switchInput);

    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(switchInput.checked).toBe(true);
    expect(switchInput).toHaveAttribute("aria-label", "Switch to light mode");
  });

  it("toggles multiple times correctly", () => {
    render(<ThemeToggle />);
    const switchInput = screen.getByRole("switch") as HTMLInputElement;

    // dark → light
    fireEvent.click(switchInput);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(switchInput.checked).toBe(false);

    // light → dark
    fireEvent.click(switchInput);
    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(switchInput.checked).toBe(true);

    // dark → light again
    fireEvent.click(switchInput);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(switchInput.checked).toBe(false);
  });
});
