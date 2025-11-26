import { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import OptionsTab from "@/components/header/Options";
import CurrencySelector from "@/components/header/Currency";
import { FuelCategoryType } from "@/types/fuelCategory.types";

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
  let setUseCategories: jest.Mock;
  let setSelectedNoCategoryFuelValue: jest.Mock;
  let setSnapRadius: jest.Mock;
  let setShouldRecalculate: jest.Mock;

  beforeEach(() => {
    setAutoScrollEnabled = jest.fn();
    updateCurrency = jest.fn();
    setUseCategories = jest.fn();
    setSelectedNoCategoryFuelValue = jest.fn();
    setSnapRadius = jest.fn();
    setShouldRecalculate = jest.fn();
    document.body.className = "";
    localStorage.clear();
  });

  const getDefaultProps = () => ({
    autoScrollEnabled: false,
    setAutoScrollEnabled,
    useCategories: true,
    setUseCategories,
    currency: "$",
    updateCurrency,
    selectedNoCategoryFuelValue: "City" as FuelCategoryType,
    setSelectedNoCategoryFuelValue,
    snapRadius: 1000,
    setSnapRadius,
    setShouldRecalculate
  });

  it("renders the settings button", () => {
    render(<OptionsTab {...getDefaultProps()} />);
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("opens modal when button is clicked", () => {
    render(<OptionsTab {...getDefaultProps()} />);
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    expect(overlay).toBeInTheDocument();

    const panel = overlay!.querySelector(".options-panel");
    expect(panel).toBeInTheDocument();
    expect(panel).toHaveTextContent("Settings");
    expect(panel).toHaveTextContent("Dark Mode");
    expect(panel).toHaveTextContent("Auto Scroll to Results");
    expect(panel).toHaveTextContent("Use Route Categories");
    expect(panel).toHaveTextContent("Currency");
    expect(panel).toHaveTextContent("Fuel consumption to use for \"No Category\" roads");
  });

    it("removes fuel consumption option when falsse", () => {
    render(
      <OptionsTab 
        autoScrollEnabled={true}
        setAutoScrollEnabled={setAutoScrollEnabled}
        useCategories={false}
        setUseCategories={setUseCategories}
        currency={"$"}
        updateCurrency={updateCurrency}
        selectedNoCategoryFuelValue={"City" as FuelCategoryType}
        setSelectedNoCategoryFuelValue={setSelectedNoCategoryFuelValue}
        snapRadius={1000}
        setSnapRadius={setSnapRadius}
        setShouldRecalculate={setShouldRecalculate}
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
    expect(panel).toHaveTextContent("Use Route Categories");
    expect(panel).toHaveTextContent("Currency");
    expect(panel).not.toHaveTextContent("Fuel consumption to use for \"No Category\" roads");
  });

  it("closes modal when overlay is clicked", () => {
    render(<OptionsTab {...getDefaultProps()} />);
    fireEvent.click(screen.getByRole("button"));

    const overlay = document.body.querySelector(".license-overlay");
    fireEvent.click(overlay as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("closes modal when close button inside modal is clicked", () => {
    render(<OptionsTab {...getDefaultProps()} />);
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    const closeButton = panel!.querySelector(".license-close-button") as HTMLElement;
    fireEvent.click(closeButton);
    expect(document.body.querySelector(".license-overlay")).toBeNull();
  });

  it("calls setAutoScrollEnabled when auto-scroll checkbox is clicked", () => {
    const Wrapper = () => {
      const [enabled, setEnabled] = useState(false);
      return (
        <OptionsTab
          autoScrollEnabled={enabled}
          setAutoScrollEnabled={setEnabled}
          useCategories={false}
          setUseCategories={() => {}}
          currency="$"
          updateCurrency={() => {}}
          selectedNoCategoryFuelValue="City"
          setSelectedNoCategoryFuelValue={() => {}}
          snapRadius={1000}
          setSnapRadius={setSnapRadius}
          setShouldRecalculate={setShouldRecalculate}
        />
      );
    };

    render(<Wrapper />);
    fireEvent.click(screen.getByRole("button"));

    const autoScrollCheckbox = document.body.querySelector(
      '.option-row:nth-child(2) input[type="checkbox"]'
    ) as HTMLInputElement;

    expect(autoScrollCheckbox.checked).toBe(false);

    // Click once → should enable
    fireEvent.click(autoScrollCheckbox);
    expect(autoScrollCheckbox.checked).toBe(true);

    // Click again → should disable
    fireEvent.click(autoScrollCheckbox);
    expect(autoScrollCheckbox.checked).toBe(false);
  });


  it("calls setUseCategories when use categories checkbox is clicked", () => {
    const Wrapper = () => {
      const [enabled, setEnabled] = useState(false);
      return (
        <OptionsTab
          autoScrollEnabled={false}
          setAutoScrollEnabled={() => {}}
          useCategories={enabled}
          setUseCategories={setEnabled}
          currency="$"
          updateCurrency={() => {}}
          selectedNoCategoryFuelValue="City"
          setSelectedNoCategoryFuelValue={() => {}}
          snapRadius={1000}
          setSnapRadius={setSnapRadius}
          setShouldRecalculate={setShouldRecalculate}
        />
      );
    };

    render(<Wrapper />);
    fireEvent.click(screen.getByRole("button"));

    const useCategoriesCheckbox = document.body.querySelector(
      '.option-row:nth-child(3) input[type="checkbox"]'
    ) as HTMLInputElement;

    expect(useCategoriesCheckbox.checked).toBe(false);

    // Click once → enable
    fireEvent.click(useCategoriesCheckbox);
    expect(useCategoriesCheckbox.checked).toBe(true);

    // Click again → disable
    fireEvent.click(useCategoriesCheckbox);
    expect(useCategoriesCheckbox.checked).toBe(false);
  });


  it("does not close modal when clicking inside panel", () => {
    render(<OptionsTab {...getDefaultProps()} />);
    fireEvent.click(screen.getByRole("button"));

    const panel = document.body.querySelector(".options-panel");
    fireEvent.click(panel as HTMLElement);
    expect(document.body.querySelector(".license-overlay")).toBeInTheDocument();
  });
});

// ---------------------
// CurrencySelector tests
// ---------------------
describe("CurrencySelector", () => {
  const mockUpdateCurrency = jest.fn();

  beforeEach(() => {
    mockUpdateCurrency.mockClear();
  });

  it("renders the selected currency", () => {
    render(<CurrencySelector selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    expect(screen.getByText("$")).toBeInTheDocument();
  });

  it("opens dropdown and shows other currencies", () => {
    render(<CurrencySelector selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    fireEvent.click(screen.getByText("$"));

    expect(screen.getByText("€")).toBeInTheDocument();
    expect(screen.getByText("£")).toBeInTheDocument();
  });

  it("calls updateCurrency and closes dropdown when selecting a new currency", () => {
    render(<CurrencySelector selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    fireEvent.click(screen.getByText("$"));

    const euroOption = screen.getByText("€");
    fireEvent.mouseDown(euroOption);

    expect(mockUpdateCurrency).toHaveBeenCalledWith("€");
    expect(screen.queryByText("€")).not.toBeInTheDocument();
  });

  it("highlights the selected currency in the dropdown", () => {
    render(<CurrencySelector selectedCurrency="$" onCurrencyChange={mockUpdateCurrency} />);
    fireEvent.click(screen.getByText("$"));

    const activeOption = screen.getByText("$", { selector: "li.active" });
    expect(activeOption).toHaveClass("active");
  });
});

describe("OptionsTab Snap Radius input", () => {
  let setSnapRadius: jest.Mock;
  let setShouldRecalculate: jest.Mock;

  beforeEach(() => {
    setSnapRadius = jest.fn();
    setShouldRecalculate = jest.fn();
  });

  const renderComponent = (snapRadiusValue = 1000) => {
    render(
      <OptionsTab
        autoScrollEnabled={false}
        setAutoScrollEnabled={() => {}}
        useCategories={false}
        setUseCategories={() => {}}
        currency="$"
        updateCurrency={() => {}}
        selectedNoCategoryFuelValue="City"
        setSelectedNoCategoryFuelValue={() => {}}
        snapRadius={snapRadiusValue}
        setSnapRadius={setSnapRadius}
        setShouldRecalculate={setShouldRecalculate}
      />
    );

    fireEvent.click(screen.getByRole("button")); // open modal
  };

  it("renders snap radius input with initial value", () => {
    renderComponent(2500);
    const input = screen.getByDisplayValue("2500") as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe("2500");
  });

  it("updates value when user types", () => {
    renderComponent(1000);
    const input = screen.getByDisplayValue("1000") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "5000" } });
    expect(setSnapRadius).toHaveBeenCalledWith(5000);
  });

  it("calls setShouldRecalculate when Enter is pressed", () => {
    renderComponent(1000);
    const input = screen.getByDisplayValue("1000") as HTMLInputElement;

    fireEvent.keyDown(input, { key: "Enter" });
    expect(setShouldRecalculate).toHaveBeenCalledWith(true);
  });

  it("calls setShouldRecalculate when Escape is pressed", () => {
    renderComponent(1000);
    const input = screen.getByDisplayValue("1000") as HTMLInputElement;

    fireEvent.keyDown(input, { key: "Escape" });
    expect(setShouldRecalculate).toHaveBeenCalledWith(true);
  });
});
