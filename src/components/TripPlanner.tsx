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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Vehicle } from "../types/vehicle.type";
import { SortableItem } from "./SortableItem";
import {
  OsrmRoute,
  StopCoords,
  TripResult
} from "../types/trip.type"

export interface TripPlannerProps {
  selectedVehicle?: Vehicle;
  locations: string[];
  setLocations: (locs: string[]) => void;
  onTripPlanned?: (result: TripResult) => void;
  onRouteChange?: (
    routeCoords: OsrmRoute, 
    stopCoords: StopCoords
  ) => void;
  hoveredStopIndex?: number | null;
  setHoveredStopIndex?: (i: number | null) => void;
}

export default function TripPlanner({
  selectedVehicle,
  locations,
  setLocations,
  onTripPlanned,
  onRouteChange,
  hoveredStopIndex,
}: TripPlannerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const addStop = () =>
    setLocations([
      ...locations.slice(0, -1),
      "",
      locations[locations.length - 1],
    ]);

  const removeStop = (i: number) => {
    if (locations.length <= 2) {
      alert("Start and End point required.");
      return;
    }
    setLocations(locations.filter((_, idx) => idx !== i));
  };

  const updateLocation = (i: number, val: string) =>
    setLocations(locations.map((loc, idx) => (idx === i ? val : loc)));

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = locations.findIndex((_, i) => i.toString() === active.id);
      const newIndex = locations.findIndex((_, i) => i.toString() === over.id);
      setLocations(arrayMove(locations, oldIndex, newIndex));
    }
  };

  return (
    <>
      <div className="input-column">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={locations.map((_, i) => i.toString())}
          strategy={verticalListSortingStrategy}
        >
          {locations.map((loc, i) => {
            let placeholder = "";

            if (i === 0) {
              placeholder = "Start Address";
            } else if (i === locations.length - 1) {
              placeholder = "Final Address";
            } else {
              placeholder = `Stop ${i}`;
            }

            return (
              <SortableItem
                key={i}
                id={i.toString()}
                value={loc}
                placeholder={placeholder} 
                onChange={(val) => updateLocation(i, val)}
                onRemove={() => removeStop(i)}
                isDimmed={hoveredStopIndex !== null && hoveredStopIndex !== i}
              />
            );
          })}
        </SortableContext>
      </DndContext>
    </div>

      <div className="planner-actions">
        <button 
          onClick={addStop} 
          className="route-button button">
            + Add Stop
        </button>
      </div>
    </>
  );

}
