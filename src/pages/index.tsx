import VehicleForm from "../components/VehicleForm";
import TripPlanner from "../components/TripPlanner";
import License from "../components/License";

export default function Home() {
  return (
    <div style={{ padding: "20px" }}>
      <License />
      <h1>Trip Planner</h1>
      <VehicleForm />
      <TripPlanner />
    </div>
  );
}
