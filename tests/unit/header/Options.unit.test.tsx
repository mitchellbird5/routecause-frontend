import { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import OptionsTab from "@/components/header/Options";

// Mock lucide-react icon
jest.mock("lucide-react", () => ({
  Settings: () => <span>Icon</span>,
}));

describe("OptionsTab", () => {
  let setAutoScrollEnabled: jest.Mock;

  beforeEach(() => {
    setAutoScrollEnabled = jest.fn();
    // Reset theme
    document.body.className = "";
    localStorage.clear();
  });

  it("renders the settings button", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("opens modal when button is clicked", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    const panel = overlay!.querySelector(".options-panel");
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveTextContent("Settings");
    expect(panel).toHaveTextContent("Dark Mode");
    expect(panel).toHaveTextContent("Auto Scroll to Results");
  });

  it("closes modal when overlay is clicked", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    fireEvent.click(overlay as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("closes modal when close button inside modal is clicked", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    expect(panel).toBeInTheDocument();

    const closeButton = panel!.querySelector(".license-close-button") as HTMLElement;
    fireEvent.click(closeButton);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("toggles dark/light mode when checkbox is clicked", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByRole("button"));

    const darkModeCheckbox = document.body.querySelector(
      '.option-row:nth-child(1) input[type="checkbox"]'
    ) as HTMLInputElement;

    // Default is dark (unchecked = dark), clicking toggles to light
    fireEvent.click(darkModeCheckbox);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");

    // Click again toggles back to dark
    fireEvent.click(darkModeCheckbox);
    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("calls setAutoScrollEnabled when auto-scroll checkbox is clicked", () => {
    const Wrapper = () => {
      const [enabled, setEnabled] = useState(false);
      return <OptionsTab autoScrollEnabled={enabled} setAutoScrollEnabled={setEnabled} />;
    };

    render(<Wrapper />);

    fireEvent.click(screen.getByRole("button"));

    const autoScrollCheckbox = document.body.querySelector(
      '.option-row:nth-child(2) input[type="checkbox"]'
    ) as HTMLInputElement;

    expect(autoScrollCheckbox.checked).toBe(false);

    fireEvent.click(autoScrollCheckbox);
    expect(autoScrollCheckbox.checked).toBe(true);

    fireEvent.click(autoScrollCheckbox);
    expect(autoScrollCheckbox.checked).toBe(false);
  });

  it("modal does not close when clicking inside panel", () => {
    render(<OptionsTab autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    fireEvent.click(panel as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeInTheDocument();
  });
});
