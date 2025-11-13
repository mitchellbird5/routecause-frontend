import { useState } from "react";
import { render, screen, fireEvent, within } from "@testing-library/react";
import OptionsTab from "@/components/header/Options";
import Currency from "@/components/header/Currency";

// Mock lucide-react icon
jest.mock("lucide-react", () => ({
  Settings: () => <span>Icon</span>,
}));

// Mock createPortal to render children normally
import ReactDOM from "react-dom";
jest.spyOn(ReactDOM, "createPortal").mockImplementation((node) => node as any);

describe("OptionsTab", () => {
  let setAutoScrollEnabled: jest.Mock;
  let updateCurrency: jest.Mock;

  beforeEach(() => {
    setAutoScrollEnabled = jest.fn();
    updateCurrency = jest.fn();
    // Reset theme
    document.body.className = "";
    localStorage.clear();
  });

  it("renders the settings button", () => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("opens modal when button is clicked", () => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    const panel = overlay!.querySelector(".options-panel");
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveTextContent("Settings");
    expect(panel).toHaveTextContent("Dark Mode");
    expect(panel).toHaveTextContent("Auto Scroll to Results");
    expect(panel).toHaveTextContent("Currency");
  });

  it("closes modal when overlay is clicked", () => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    fireEvent.click(overlay as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("closes modal when close button inside modal is clicked", () => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    const closeButton = panel!.querySelector(".license-close-button") as HTMLElement;
    fireEvent.click(closeButton);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("toggles dark/light mode when checkbox is clicked", () => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    fireEvent.click(screen.getByRole("button"));

    const darkModeCheckbox = document.body.querySelector(
      '.option-row:nth-child(1) input[type="checkbox"]'
    ) as HTMLInputElement;

    fireEvent.click(darkModeCheckbox);
    expect(document.body.classList.contains("theme-light")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");

    fireEvent.click(darkModeCheckbox);
    expect(document.body.classList.contains("theme-light")).toBe(false);
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("calls setAutoScrollEnabled when auto-scroll checkbox is clicked", () => {
    const Wrapper = () => {
      const [enabled, setEnabled] = useState(false);
      return (
        <OptionsTab
          autoScrollEnabled={enabled}
          setAutoScrollEnabled={setEnabled}
          currency="$"
          updateCurrency={updateCurrency}
        />
      );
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
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={setAutoScrollEnabled}
        currency="$"
        updateCurrency={updateCurrency}
      />
    );
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    fireEvent.click(panel as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeInTheDocument();
  });
});

// ---------------------
// New tests for CurrencySelector
// ---------------------
describe("CurrencySelector", () => {
  const mockUpdateCurrency = jest.fn();

  beforeEach(() => {
    mockUpdateCurrency.mockClear();
  });

  it("renders the selected currency", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    expect(screen.getByText("$")).toBeInTheDocument();
  });

  it("opens dropdown and shows other currencies", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector);

    expect(screen.getByText("€")).toBeInTheDocument();
    expect(screen.getByText("£")).toBeInTheDocument();
  });

  it("calls updateCurrency and closes dropdown when selecting a new currency", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector); // open dropdown

    const euroOption = screen.getByText("€");
    fireEvent.mouseDown(euroOption);

    expect(mockUpdateCurrency).toHaveBeenCalledWith("€");
    // Dropdown closes
    expect(screen.queryByText("€")).not.toBeInTheDocument();
  });

  it("highlights the selected currency in the dropdown", () => {
    render(<Currency selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    const selector = screen.getByText("$");
    fireEvent.click(selector);

    // Find the active option
    const activeOption = screen.getByText("$", { selector: "li.active" });
    expect(activeOption).toHaveClass("active");
  });
});
