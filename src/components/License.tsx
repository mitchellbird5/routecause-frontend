import { useState } from "react";

export default function LicenseTab() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <>
      {/* License Button */}
      <div
        style={{
          position: "fixed",
          top: "10px",
          right: "10px",
          zIndex: 1000,
        }}
      >
        <button
          onClick={() => setIsVisible(true)}
          style={{
            background: "#007bff",
            color: "white",
            padding: "10px 14px",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          License
        </button>
      </div>

      {/* Modal Overlay */}
      {isVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.5)",
            zIndex: 1001,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
          onClick={() => setIsVisible(false)}
        >
          {/* Modal Box */}
          <div
            style={{
              background: "white",
              padding: "20px",
              borderRadius: "8px",
              maxWidth: "900px",
              maxHeight: "80vh",
              overflowY: "auto",
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
              position: "relative",
            }}
            onClick={(e) => e.stopPropagation()} // prevent closing when clicking inside modal
          >
            {/* Close Button */}
            <button
              onClick={() => setIsVisible(false)}
              style={{
                position: "absolute",
                top: "10px",
                right: "10px",
                background: "transparent",
                border: "none",
                fontSize: "20px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>

            <h3>License Information</h3>
            <p>
              This application contains information licensed under the <strong>Open Government Licence – Canada</strong>.
            </p>

            <h4>Vehicle Data</h4>
            <p>
              Vehicle data is sourced from:
              <ul>
                <li><em>Fuel Consumption Ratings (1995–2014)</em></li>
                <li><em>Fuel Consumption Ratings (2015–2024)</em> (updated July 24, 2025)</li>
              </ul>
              Authored by the Government of Canada.<br/>
              <a href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/42495676-28b7-40f3-b0e0-3d7fe005ca56" target="_blank" rel="noopener noreferrer">
                Dataset Link (1995–2014)
              </a><br/>
              <a href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/505e609e-624c-443f-9155-97431e5e3732" target="_blank" rel="noopener noreferrer">
                Dataset Link (2015–2024)
              </a>
            </p>

            <h4>Routing Data</h4>
            <p>
              Provided by the <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">Open Source Routing Machine (OSRM)</a>.
            </p>

            <h4>Map Data</h4>
            <p>
              Sourced from <a href="https://openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap (OSM)</a> and <a href="https://nominatim.openstreetmap.org/ui/about.html" target="_blank" rel="noopener noreferrer">Nominatim</a>.<br/>
              Licensed under the <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">Open Database License (ODbL) v1.0</a>.
            </p>

            <h4>OSM Data Sources</h4>
            <p>
              Files sourced from <a href="https://www.geofabrik.de/geofabrik/index.html" target="_blank" rel="noopener noreferrer">Geofabrik</a>.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
