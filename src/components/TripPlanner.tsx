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
import "leaflet/dist/leaflet.css";

export type TripResult = {
  [key: string]: any;
  route?: [number, number][];
};

interface TripPlannerProps {
  setTripResult: (result: TripResult | null) => void;
  setRouteCoords: React.Dispatch<React.SetStateAction<[number, number][]>>;
}

interface SortableItemProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onRemove: () => void;
}

function SortableItem({ id, value, onChange, onRemove }: SortableItemProps) {
  const { attributes, listeners, setNodeRef } = useSortable({ id });

  return (
    <div ref={setNodeRef} className="sortable-row" {...attributes}>
      <span {...listeners} className="sortable-grip">
        ☰
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter location"
        className="sortable-input"
      />
      <button type="button" onClick={onRemove} className="sortable-remove-btn">
        ✕
      </button>
    </div>
  );
}

export default function TripPlanner({
  setTripResult,
  setRouteCoords,
}: TripPlannerProps) {
  const [locations, setLocations] = useState<string[]>(["", ""]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const addStop = () =>
    setLocations([
      ...locations.slice(0, -1),
      "",
      locations[locations.length - 1],
    ]);

  const removeStop = (index: number) => {
    if (locations.length <= 2) {
      alert("Trip must have at least a start and a finish!");
      return;
    }
    setLocations(locations.filter((_, i) => i !== index));
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = locations.findIndex(
        (_, i) => i.toString() === active.id
      );
      const newIndex = locations.findIndex(
        (_, i) => i.toString() === over.id
      );
      setLocations(arrayMove(locations, oldIndex, newIndex));
    }
  };

  const updateLocation = (index: number, value: string) => {
    const newLocs = [...locations];
    newLocs[index] = value;
    setLocations(newLocs);
  };

  const planTrip = async () => {
    if (typeof window === "undefined") return;

    const selectedVehicleStr =
      window.localStorage.getItem("selectedVehicle");
    if (!selectedVehicleStr) {
      alert("Please select a vehicle first");
      return;
    }
    const selectedVehicle = JSON.parse(selectedVehicleStr);

    try {
      const res = await fetch(`/api/trip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle_id: Number(selectedVehicle.id),
          make: selectedVehicle.make,
          model: selectedVehicle.model,
          model_year: selectedVehicle.model_year,
          locations: locations,
          overview: "full",
        }),
      });

      const data: TripResult = await res.json();
      const { route, ...rest } = data;

      const formattedRest = Object.fromEntries(
        Object.entries(rest).map(([key, value]) => {
          if (typeof value === "number") {
            return [key, parseFloat(value.toFixed(1))];
          }
          return [key, value];
        })
      );

      setTripResult(formattedRest);

      if (route) {
        setRouteCoords(route as [number, number][]);
      }
    } catch (error) {
      console.error("Error planning trip:", error);
    }
  };

  return (
    <div className="planner-root">
      <h2 style={{ marginBottom: "10px" }}>Choose Route...</h2>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={locations.map((_, i) => i.toString())}
          strategy={verticalListSortingStrategy}
        >
          {locations.map((loc, i) => (
            <SortableItem
              key={i}
              id={i.toString()}
              value={loc}
              onChange={(val) => updateLocation(i, val)}
              onRemove={() => removeStop(i)}
            />
          ))}
        </SortableContext>
      </DndContext>

      <div className="planner-actions">
        <button className="planner-action-btn" onClick={addStop}>
          + Add Stop
        </button>
        <button className="planner-action-btn" onClick={planTrip}>
          Plan Trip
        </button>
      </div>
    </div>
  );
}
