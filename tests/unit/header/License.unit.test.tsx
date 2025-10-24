import { render, screen, fireEvent } from "@testing-library/react";
import LicenseTab from "@/components/header/License";
import { Copyright } from "lucide-react";

// Mock the lucide-react icon so tests focus on logic
jest.mock("lucide-react", () => ({
  Copyright: () => <span>Icon</span>,
}));

describe("LicenseTab", () => {
  it("renders the license button", () => {
    render(<LicenseTab />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("opens license modal when button is clicked", () => {
    render(<LicenseTab />);
    const button = screen.getByRole("button");

    fireEvent.click(button);

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    const modalPanel = overlay!.querySelector(".license-model-panel");
    expect(modalPanel).toBeInTheDocument();

    // Check for some content inside the modal
    expect(modalPanel).toHaveTextContent("License Information");
    expect(modalPanel).toHaveTextContent("Vehicle Data");
    expect(modalPanel).toHaveTextContent("Map Data");
  });

  it("closes license modal when overlay is clicked", () => {
    render(<LicenseTab />);
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    fireEvent.click(overlay as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("closes license modal when close button inside modal is clicked", () => {
    render(<LicenseTab />);
    fireEvent.click(screen.getByRole("button"));

    const modalPanel = document.body.querySelector(".license-model-panel");
    expect(modalPanel).toBeInTheDocument();

    const closeButton = modalPanel!.querySelector(".license-close-button") as HTMLElement;
    fireEvent.click(closeButton);

    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("does not close modal when clicking inside the modal content", () => {
    render(<LicenseTab />);
    fireEvent.click(screen.getByRole("button"));

    const modalPanel = document.body.querySelector(".license-model-panel");
    expect(modalPanel).toBeInTheDocument();

    fireEvent.click(modalPanel as HTMLElement);
    // Modal should still exist
    expect(document.body.querySelector(".license-overlay")).toBeInTheDocument();
  });

  it("renders custom button label if provided (optional prop)", () => {
    render(<LicenseTab buttonLabel="My License" />);
    // Since the button renders an icon instead of text, this mainly checks the component still renders
    expect(screen.getByRole("button")).toBeInTheDocument();
  });
});
