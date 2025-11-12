"use client";

import { useState, useEffect } from "react";

export function useCurrency(initialSymbol: string = "$") {
  const [currency, setCurrency] = useState<string>(initialSymbol);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem("currencySymbol");
    if (saved) setCurrency(saved);
  }, []);

  // Update state and localStorage whenever currency changes
  const updateCurrency = (symbol: string) => {
    setCurrency(symbol);
    localStorage.setItem("currencySymbol", symbol);
  };

  return {
    currency,
    updateCurrency,
  };
}
