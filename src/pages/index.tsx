import VehicleForm from "../components/VehicleForm";
import dynamic from "next/dynamic";
import { TripResult } from "../components/TripPlanner";
import { useState } from "react";
import License from "../components/License";

const TripPlanner = dynamic(
  () => import("../components/TripPlanner"),
  { ssr: false }
);
const DynamicMap = dynamic(
  () => import("../components/MapComponent"),
  { ssr: false }
);

export default function Home() {
  const [tripResult, setTripResult] = useState<TripResult | null>(null);
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);

  return (
    <div className="trip-planner-container-dark">
      <h1 className="page-title">Trip Planner</h1>
      <License />

      <div className="columns">
        <div className="column">
          <VehicleForm />
        </div>
        <div className="column">
          <TripPlanner
            setTripResult={setTripResult}
            setRouteCoords={setRouteCoords}
          />
        </div>
      </div>

      {tripResult && (
        <div className="results-section">
          <h2 className="results-title">Trip Results</h2>
          <table className="results-table">
            <thead>
              <tr>
                {Object.keys(tripResult).map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {Object.values(tripResult).map((val, i) => (
                  <td key={i}>
                    {typeof val === "object"
                      ? JSON.stringify(val)
                      : val}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="map-area">
        <DynamicMap routeCoords={routeCoords} />
      </div>
    </div>
  );
}
