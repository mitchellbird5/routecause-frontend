import { render, screen, fireEvent } from "@testing-library/react";
import ThemeToggle from "@/components/header/ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => {
    document.body.className = "";
    localStorage.clear();
  });

  it("renders the button with default label", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("Light Mode");
  });

  it("applies light theme from localStorage on mount", () => {
    localStorage.setItem("theme", "light");
    render(<ThemeToggle />);

    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(screen.getByRole("button")).toHaveTextContent("Dark Mode");
  });

  it("applies dark theme by default if localStorage is empty", () => {
    render(<ThemeToggle />);

    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(screen.getByRole("button")).toHaveTextContent("Light Mode");
  });

  it("toggles to light theme when clicked from dark", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(button).toHaveTextContent("Dark Mode");
  });

  it("toggles back to dark theme when clicked from light", () => {
    // Start with light theme
    localStorage.setItem("theme", "light");
    render(<ThemeToggle />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(button).toHaveTextContent("Light Mode");
  });

  it("toggles multiple times correctly", () => {
    render(<ThemeToggle />);
    const button = screen.getByRole("button");

    // dark → light
    fireEvent.click(button);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");

    // light → dark
    fireEvent.click(button);
    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");

    // dark → light
    fireEvent.click(button);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
  });
});
