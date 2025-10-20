"use client";

import { useState, useEffect, useCallback } from "react";
import debounce from "lodash.debounce";
import { fetchGeocodeMulti } from "../services/geocodeService";
import { AddressCoordinates, Coordinates } from "@/types/distance.types";

interface AddressAutocompleteProps {
  value: string;
  onSelect: (address: string, coords: Coordinates) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function AddressAutocomplete({ 
  value, 
  onSelect, 
  placeholder = "", 
  disabled = false,
}: AddressAutocompleteProps) {
  const [input, setInput] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressCoordinates[]>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [isHoveringDropdown, setIsHoveringDropdown] = useState(false);

  const fetchSuggestions = useCallback(
    debounce(async (address: string) => {
      if (!address.trim()) return setSuggestions([]);
      setIsFetching(true);
      try {
        const results = await fetchGeocodeMulti(address, 5);
        setSuggestions(results);
      } catch (err) {
        console.error(err);
        setSuggestions([]);
      } finally {
        setIsFetching(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    setInput(value);
  }, [value]);

  useEffect(() => {
    if (input.trim()) fetchSuggestions(input);
    else setSuggestions([]);
  }, [input, fetchSuggestions]);

  const handleSelect = (address: string, coords: Coordinates) => {
    onSelect(address, coords);
    setInput(address);
    setSuggestions([]);
    setIsFocused(false);
  };

  const hasSuggestions =
    suggestions.some((s) => (s.address ?? "").trim() !== "");

  const shouldShowDropdown =
    isFocused &&
    input.trim().length > 0 &&
    (!isFetching || hasSuggestions);

  const handleBlur = () => {
    // Hide only if the mouse isn't over the dropdown
    if (!isHoveringDropdown) setIsFocused(false);
  };

  return (
    <div className="autocomplete-wrapper">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="autocomplete-input"
        onFocus={() => setIsFocused(true)}
        onBlur={handleBlur}
      />

      {shouldShowDropdown && (
        <div
          className="autocomplete-dropdown"
          onMouseEnter={() => setIsHoveringDropdown(true)}
          onMouseLeave={() => setIsHoveringDropdown(false)}
        >
          {isFetching ? (
            <div className="autocomplete-loading">Loading...</div>
          ) : hasSuggestions ? (
            <ul>
              {suggestions.map((s, i) =>
                s.address.trim() ? (
                  <li key={i} onClick={() => handleSelect(s.address, s.coordinates)}>
                    {s.address}
                  </li>
                ) : null
              )}
            </ul>
          ) : (
            <div className="autocomplete-no-results">No addresses found</div>
          )}
        </div>
      )}
    </div>
  );
}
