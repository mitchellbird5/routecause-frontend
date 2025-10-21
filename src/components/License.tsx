"use client";
import { useState } from "react";
import { createPortal } from "react-dom";
import { Copyright } from "lucide-react";

function LicenseTab({ buttonLabel = "License" }: { buttonLabel?: string }) {
  const [isVisible, setIsVisible] = useState(false);

  const model = (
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

        <h3 className="license-title"> License Information</h3>
        
        <h4 className="license-subheading">Vehicle Data</h4>
        <p className="license-body-text">
          Data licensed under the Open Government Licence – Canada.
        </p>
        <ul className="vehicle-reference-list tight-list">
          <li>
            <em>
              <a 
                href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/42495676-28b7-40f3-b0e0-3d7fe005ca56" 
                target="_blank" 
                rel="noopener noreferrer">
                Fuel Consumption Ratings (1995–2014)
              </a>
            </em>
          </li>
          <li>
            <em>
              <a 
                href="https://open.canada.ca/data/en/dataset/98f1a129-f628-4ce4-b24d-6f16bf24dd64/resource/505e609e-624c-443f-9155-97431e5e3732" 
                target="_blank" 
                rel="noopener noreferrer">
                Fuel Consumption Ratings (2015–2024)
              </a>
            </em>
          </li>
        </ul>

        <h4 className="license-subheading">Route Data</h4>
        <p className="license-body-text">
          <a href="https://openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
            OpenStreetMap (OSM)
          </a>{" "}
          data, served by{" "}
          <a href="https://www.geofabrik.de/geofabrik/index.html" target="_blank" rel="noopener noreferrer">
            Geofabrik GmbH
          </a>
          , was used by{" "}
          <a href="https://project-osrm.org/" target="_blank" rel="noopener noreferrer">
            Open Source Routing Machine (OSRM)
          </a> 
          {" "}for routing and by{" "}
          <a href="https://nominatim.openstreetmap.org/ui/about.html" target="_blank" rel="noopener noreferrer">
            Nominatim
          </a>
          {" "}for geocoding, licensed under the{" "}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">
            ODbL v1.0
          </a>.
        </p>

        <h4 className="license-subheading">Emission Data</h4>
        <p className="license-body-text">
          Food emission data provided by Poore and Nemecek (2018), presented and published online by Hannah Ritchie (2020) on{" "}
          <a href="https://ourworldindata.org/food-choice-vs-eating-local" target="_blank" rel="noopener noreferrer">
            Our World in Data
          </a>.
          Transportation emission data provided by{" "}
          <a href="https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2022" target="_blank" rel="noopener noreferrer">
            UK Government, Department of Energy Security and Net Zero (2022)
          </a>
          , presented and published online by Hannah Ritchie (2023) on {" "}
          <a href="https://ourworldindata.org/travel-carbon-footprint" target="_blank" rel="noopener noreferrer">
            Our World in Data
          </a>.
          Electrical appliance data was calculated by assuming an average CO2 emission per kilowatt of power from coal / gas power stations - Weisser (2007), A guide to life-cycle greenhouse gas (GHG) emissions from electric supply technologies. Power consumptions of common household appliances was taken from{" "}
          <a href="https://www.electricalsafetyfirst.org.uk/guidance/safety-around-the-home/home-appliances-ratings/" target="_blank" rel="noopener noreferrer">
            Electrical Safety First
          </a>.
          Values will vary depending on the actual CO2 emission from power generation method and appliance power rating.
        </p>

        <h4 className="license-subheading">Icons</h4>
        <p className="license-body-text">
          Map marker from{" "}
          <a href="https://www.reshot.com/free-svg-icons/item/map-marker-TDJ2KX5LNA/" target="_blank" rel="noopener noreferrer">
            Reshot
          </a>
          {" "}under the{" "}
          <a href="https://www.reshot.com/license/" target="_blank" rel="noopener noreferrer">
            Reshot Stock Icon Free License
          </a>.
          Emmision card icons and scroll icons by{" "}
          <a href="https://lucide.dev/" target="_blank" rel="noopener noreferrer">
            Lucide
          </a>.
        </p>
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
          <Copyright size={25}/>
        </button>
      </div>

      {isVisible && createPortal(model, document.body)}
    </>
  );
}

export default LicenseTab;
