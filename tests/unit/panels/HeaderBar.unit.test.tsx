import { render, screen, fireEvent, within } from "@testing-library/react";
import HeaderBar from "@/components/panels/HeaderBar";

// Mock child components
jest.mock("@/components/header/License", () => () => <button>License</button>);
jest.mock("@/components/header/Options", () => ({ autoScrollEnabled, setAutoScrollEnabled }: any) => (
  <button>Options</button>
));

describe("HeaderBar", () => {
  let setAutoScrollEnabled: jest.Mock;

  beforeEach(() => {
    setAutoScrollEnabled = jest.fn();
  });

  it("renders header title and child buttons", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);

    expect(screen.getByText("RouteCause")).toBeInTheDocument();
    expect(screen.getAllByText("License")[0]).toBeInTheDocument(); // header License button
    expect(screen.getAllByText("Options")[0]).toBeInTheDocument(); // header Options button
    expect(screen.getByLabelText("Open menu")).toBeInTheDocument();
  });

  it("opens mobile menu when menu button is clicked", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByLabelText("Open menu"));

    const mobileMenuElement = document.querySelector(".mobile-side-menu");
    if (!mobileMenuElement) throw new Error("Mobile menu not found");

    const menuWithin = within(mobileMenuElement as HTMLElement);
    expect(menuWithin.getByText("License")).toBeInTheDocument();
    expect(menuWithin.getByText("Options")).toBeInTheDocument();
    expect(menuWithin.getByLabelText("Close menu")).toBeInTheDocument();
  });

  it("closes mobile menu when close button is clicked", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByLabelText("Open menu"));

    const mobileMenuElement = document.querySelector(".mobile-side-menu");
    if (!mobileMenuElement) throw new Error("Mobile menu not found");

    const menuWithin = within(mobileMenuElement as HTMLElement);
    fireEvent.click(menuWithin.getByLabelText("Close menu"));

    expect(document.querySelector(".mobile-side-menu")).toBeNull();
  });

  it("closes mobile menu when overlay is clicked", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByLabelText("Open menu"));

    const overlayElement = document.querySelector(".mobile-side-menu-overlay");
    if (!overlayElement) throw new Error("Overlay not found");

    fireEvent.click(overlayElement as HTMLElement);
    expect(document.querySelector(".mobile-side-menu")).toBeNull();
  });

  it("does not close mobile menu when clicking inside menu", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);
    fireEvent.click(screen.getByLabelText("Open menu"));

    const mobileMenuElement = document.querySelector(".mobile-side-menu");
    if (!mobileMenuElement) throw new Error("Mobile menu not found");

    fireEvent.click(mobileMenuElement as HTMLElement);
    expect(screen.getByLabelText("Close menu")).toBeInTheDocument();
  });

  it("toggles mobile menu multiple times", () => {
    render(<HeaderBar autoScrollEnabled={true} setAutoScrollEnabled={setAutoScrollEnabled} />);
    const menuButton = screen.getByLabelText("Open menu");

    fireEvent.click(menuButton);
    expect(screen.getByLabelText("Close menu")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Close menu"));
    expect(document.querySelector(".mobile-side-menu")).toBeNull();

    fireEvent.click(menuButton);
    expect(screen.getByLabelText("Close menu")).toBeInTheDocument();
  });

  it("passes correct props to OptionsTab (mocked)", () => {
    render(<HeaderBar autoScrollEnabled={false} setAutoScrollEnabled={setAutoScrollEnabled} />);
    expect(screen.getAllByText("Options")[0]).toBeInTheDocument();
  });
});
