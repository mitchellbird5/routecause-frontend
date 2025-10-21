"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Settings } from "lucide-react";

interface OptionsProps {
  autoScrollEnabled: boolean;
  setAutoScrollEnabled: (value: boolean) => void;
}

export default function OptionsTab({ autoScrollEnabled, setAutoScrollEnabled }: OptionsProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLight, setIsLight] = useState(false);

  // Load theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light") {
      document.body.classList.add("theme-light");
      setIsLight(true);
    }
  }, []);

  // Toggle dark/light mode
  const toggleTheme = () => {
    if (isLight) {
      document.body.classList.remove("theme-light");
      localStorage.setItem("theme", "dark");
      setIsLight(false);
    } else {
      document.body.classList.add("theme-light");
      localStorage.setItem("theme", "light");
      setIsLight(true);
    }
  };

  const modal = (
    <div className="license-overlay" onClick={() => setIsVisible(false)}>
      <div
        className="license-model-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => setIsVisible(false)}
          className="close-btn license-close-button"
        >
          ✕
        </button>

        <h3 className="license-title">Settings</h3>

        <div className="options-menu">
          <div className="option-row">
            <span className="option-label">Dark Mode</span>
            <label className="switch">
              <input type="checkbox" checked={!isLight} onChange={toggleTheme} />
              <span className="slider round"></span>
            </label>
          </div>

          <div className="option-row">
            <span className="option-label">Auto Scroll to Results</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={autoScrollEnabled}
                onChange={(e) => setAutoScrollEnabled(e.target.checked)}
              />
              <span className="slider round"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="license-button-container">
        <button
          onClick={() => setIsVisible(true)}
          className="button license-button"
        >
          <Settings size={25} />
        </button>
      </div>

      {isVisible && createPortal(modal, document.body)}
    </>
  );
}
