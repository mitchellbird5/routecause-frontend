"use client";

import { useState } from "react";
import License from "../header/License";
import OptionsTab from "../header/Options";

interface HeaderBarProps {
  autoScrollEnabled: boolean;
  setAutoScrollEnabled: (value: boolean) => void;
}

export default function HeaderBar({ autoScrollEnabled, setAutoScrollEnabled }: HeaderBarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="header-bar">
        <div className="header-title"><h2>RouteCause</h2></div>
        <div className="header-buttons">
          <License />
          <OptionsTab autoScrollEnabled={autoScrollEnabled} setAutoScrollEnabled={setAutoScrollEnabled} />
        </div>
        <button
          className="mobile-menu-button"
          onClick={() => setIsMobileMenuOpen(true)}
          aria-label="Open menu"
        >
          &#9776;
        </button>
      </header>

      {isMobileMenuOpen && (
        <div className="mobile-side-menu-overlay" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="mobile-side-menu" onClick={e => e.stopPropagation()}>
            <div className="mobile-side-menu-header">
              <button
                className="close-btn mobile-side-menu-close"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>
            <div className="mobile-side-menu-buttons">
              <License />
              <OptionsTab autoScrollEnabled={autoScrollEnabled} setAutoScrollEnabled={setAutoScrollEnabled} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}