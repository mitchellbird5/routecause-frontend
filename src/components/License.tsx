"use client";
import { useState } from "react";
import { Builder } from "@builder.io/react";

function LicenseTab({ buttonLabel = "License" }: { buttonLabel?: string }) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <>
      <div className="license-button-container">
        <button
          onClick={() => setIsVisible(true)}
          className="button license-button"
        >
          {buttonLabel}
        </button>
      </div>

      {isVisible && (
        <div className="license-overlay" onClick={() => setIsVisible(false)}>
          <div
            className="license-modal-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsVisible(false)}
              className="button planner-action-btn"
            >
              ✕
            </button>

            <h3>License Information</h3>
            <p>
              This application contains information licensed under the{" "}
              <strong>Open Government Licence – Canada</strong>.
            </p>

            <h4>Vehicle Data</h4>
            <ul>
              <li><em>Fuel Consumption Ratings (1995–2014)</em></li>
              <li><em>Fuel Consumption Ratings (2015–2024)</em> (updated July 24, 2025)</li>
            </ul>

            <a
              href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/42495676-28b7-40f3-b0e0-3d7fe005ca56"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dataset Link (1995–2014)
            </a>
            <br />
            <a
              href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/505e609e-624c-443f-9155-97431e5e3732"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dataset Link (2015–2024)
            </a>

            <h4>Routing Data</h4>
            <p>
              Provided by the{" "}
              <a
                href="https://project-osrm.org/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Open Source Routing Machine (OSRM)
              </a>
              .
            </p>

            <h4>Map Data</h4>
            <p>
              Sourced from{" "}
              <a
                href="https://openstreetmap.org/copyright"
                target="_blank"
                rel="noopener noreferrer"
              >
                OpenStreetMap (OSM)
              </a>{" "}
              and{" "}
              <a
                href="https://nominatim.openstreetmap.org/ui/about.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                Nominatim
              </a>
              . Licensed under the{" "}
              <a
                href="https://opendatacommons.org/licenses/odbl/1-0/"
                target="_blank"
                rel="noopener noreferrer"
              >
                ODbL v1.0
              </a>
              .
            </p>

            <h4>OSM Data Sources</h4>
            <p>
              Files sourced from{" "}
              <a
                href="https://www.geofabrik.de/geofabrik/index.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                Geofabrik
              </a>
              .
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default LicenseTab;

Builder.registerComponent(LicenseTab, {
  name: "License Tab",
  inputs: [{ name: "buttonLabel", type: "string", defaultValue: "License" }],
});
