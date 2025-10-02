import { useState } from "react";
import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableItem({
  id,
  value,
  width,
  height,
  onChange,
  onRemove, // ⬅️ new
}: {
  id: string;
  value: string;
  width?: string;
  height?: string;
  onChange: (val: string) => void;
  onRemove: () => void; // ⬅️ new
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    padding: "8px",
    margin: "4px 0",
    border: "1px solid #ccc",
    borderRadius: "6px",
    background: "white",
    width: width,
    height: height,
    display: "flex",
    alignItems: "center",
    gap: "8px"
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <span {...listeners} style={{ cursor: "grab" }}>☰</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter location"
        style={{ flex: 1, border: "none", outline: "none" }}
      />
      <button type="button" onClick={onRemove} style={{ color: "red" }}>
        ✕
      </button>
    </div>
  );
}


export default function TripPlanner() {
  const [locations, setLocations] = useState<string[]>(["", ""]); // start + end
  const [tripResult, setTripResult] = useState<Record<string, any> | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 }, // helps input focus
    })
  );

  const addStop = () =>
    setLocations([...locations.slice(0, -1), "", locations[locations.length - 1]]);

  const removeStop = (index: number) => {
    if (locations.length <= 2) {
      alert("Trip must have at least a start and a finish!");
      return;
    }
    const newLocs = locations.filter((_, i) => i !== index);
    setLocations(newLocs);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = locations.findIndex((_, i) => i.toString() === active.id);
      const newIndex = locations.findIndex((_, i) => i.toString() === over.id);
      setLocations(arrayMove(locations, oldIndex, newIndex));
    }
  };

  const updateLocation = (index: number, value: string) => {
    const newLocs = [...locations];
    newLocs[index] = value;
    setLocations(newLocs);
  };

  const planTrip = async () => {
    const selectedVehicleStr = window.localStorage.getItem("selectedVehicle");
    if (!selectedVehicleStr) {
      alert("Please select a vehicle first");
      return;
    }
    const selectedVehicle = JSON.parse(selectedVehicleStr);

    const res = await fetch(`/api/trip`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicle_id: Number(selectedVehicle.id),
        make: selectedVehicle.make,
        model: selectedVehicle.model,
        model_year: selectedVehicle.model_year,
        locations,
      }),
    });

    const data = await res.json();
    setTripResult(data);
  };

  return (
    <div>
      <h2>Step 2: Plan Trip</h2>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={locations.map((_, i) => i.toString())} strategy={verticalListSortingStrategy}>
          {locations.map((loc, i) => (
            <SortableItem
              key={i}
              id={i.toString()}
              value={loc}
              onChange={(val) => updateLocation(i, val)}
              onRemove={() => removeStop(i)}
              width="400px"
              height="20px"
            />
          ))}
        </SortableContext>
      </DndContext>

      <button onClick={addStop}>+ Add Stop</button>
      <button onClick={planTrip}>Plan Trip</button>

      {/* Render trip result nicely */}
      {tripResult && (
        <div style={{ marginTop: "20px" }}>
          <h3>Trip Result</h3>
          <table style={{ borderCollapse: "collapse", width: "100%" }}>
            <thead>
              <tr>
                {Object.keys(tripResult).map((key) => (
                  <th
                    key={key}
                    style={{ border: "1px solid #ccc", padding: "8px", textAlign: "left" }}
                  >
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {Object.values(tripResult!).map((val, i) => (
                  <td key={i} style={{ border: "1px solid #ccc", padding: "8px" }}>
                    {typeof val === "object" ? JSON.stringify(val) : val}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}