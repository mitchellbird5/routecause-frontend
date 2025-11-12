"use client";

import { useState, useEffect } from "react";

interface CurrencySelectorProps {
  selectedCurrency: string;
  onCurrencyChange: (symbol: string) => void;
}

const currencySymbols = ["$", "€", "£", "¥", "₩", "₿", "₦", "₹", "₽", "₺", "₫", "₴", "₲", "₡", "₱", "₭", "₪", "₨", "₸", "₺", "₼", "₾", "₿"];

export default function CurrencySelector({ selectedCurrency, onCurrencyChange }: CurrencySelectorProps) {
  const [symbol, setSymbol] = useState(selectedCurrency || "$");

  useEffect(() => {
    const saved = localStorage.getItem("currencySymbol");
    if (saved) {
      setSymbol(saved);
      onCurrencyChange(saved);
    }
  }, [onCurrencyChange]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSymbol = e.target.value;
    setSymbol(newSymbol);
    localStorage.setItem("currencySymbol", newSymbol);
    onCurrencyChange(newSymbol);
  };

  return (
    <div>
      <select
        className="currency-select"
        value={symbol}
        onChange={handleChange}
      >
        {currencySymbols.map((sym) => (
          <option key={sym} value={sym}>
            {sym}
          </option>
        ))}
      </select>
    </div>
  );
}
