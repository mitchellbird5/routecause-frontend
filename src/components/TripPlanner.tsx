"use client";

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
import { Builder } from "@builder.io/react";

export type TripResult = { [key: string]: any; route?: [number, number][] };

export interface TripPlannerProps {
  onTripPlanned?: (result: TripResult) => void;
  onRouteChange?: (coords: [number, number][]) => void;
}

function SortableItem({
  id,
  value,
  onChange,
  onRemove,
}: {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef } = useSortable({ id });
  return (
    <div ref={setNodeRef} className="sortable-row" {...attributes}>
      <span {...listeners} className="sortable-grip">☰</span>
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
  onTripPlanned,
  onRouteChange,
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

  const removeStop = (i: number) =>
    setLocations((prev) => prev.filter((_, idx) => idx !== i));

  const updateLocation = (i: number, val: string) =>
    setLocations((prev) => prev.map((loc, idx) => (idx === i ? val : loc)));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = locations.findIndex((_, i) => i.toString() === active.id);
      const newIndex = locations.findIndex((_, i) => i.toString() === over.id);
      setLocations(arrayMove(locations, oldIndex, newIndex));
    }
  };

  const planTrip = async () => {
    try {
      const res = await fetch(`/api/trip`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locations, overview: "full" }),
      });
      const data: TripResult = await res.json();
      onTripPlanned?.(data);
      if (data.route) onRouteChange?.(data.route);
    } catch (e) {
      console.error("Trip planning error:", e);
    }
  };

  return (
    <div className="planner-root">
      <h2>Choose Route...</h2>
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
        <button className="route-button" onClick={addStop}>+ Add Stop</button>
        <button className="route-button" onClick={planTrip}>Plan Trip</button>
      </div>
    </div>
  );
}

Builder.registerComponent(TripPlanner, {
  name: "Trip Planner",
  inputs: [
    { name: "onTripPlanned", type: "event" },
    { name: "onRouteChange", type: "event" },
  ],
});
