// components/AddressAutocomplete.tsx
"use client";

import { useState, useEffect, useCallback } from "react";
import debounce from "lodash.debounce";
import { fetchGeocodeMulti } from "../services/geocodeService";
import { AddressCoordinates } from "@/types/distance.types";
import { Coordinates } from "@/types/distance.types";

interface AddressAutocompleteProps {
  value: string;
  onSelect: (address: string, coords: Coordinates) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function AddressAutocomplete({ 
  value, 
  onSelect, 
  placeholder, 
  disabled
}: AddressAutocompleteProps) {
  const [input, setInput] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressCoordinates[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSuggestions = useCallback(
    debounce(async (address: string) => {
      if (!address) return setSuggestions([]);
      setLoading(true);
      try {
        // call /geocode-multi endpoint with 5 returned items
        const coords = await fetchGeocodeMulti(address, 5);
        setSuggestions(coords); 
      } catch (err) {
        console.error(err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    setInput(value);
  }, [value]);

  useEffect(() => {
    fetchSuggestions(input);
  }, [input, fetchSuggestions]);

  const handleSelect = (address: string, coords: Coordinates) => {
    onSelect(address, coords);
    setInput(address);
    setSuggestions([]);
  };

  return (
    <div className="relative w-full">
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        className="sortable-input" 
      />
      {loading && (
        <div className="absolute top-full left-0 bg-white p-2 border w-full z-50">
          Loading...
        </div>
      )}
      {suggestions.length > 0 && (
        <ul className="absolute top-full left-0 bg-white border w-full rounded mt-1 z-50">
          {suggestions.map((s, i) => (
            <li
              key={i}
              className="p-2 cursor-pointer hover:bg-gray-200"
              onClick={() => handleSelect(s.address, s.coordinates)}
            >
              {s.address}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
