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
import { 
  fetchTripResults,
  fetchGeocode 
} from "@/services/tripService";

export interface TripPlannerProps {
  selectedVehicle?: Vehicle;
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
  onTripPlanned,
  onRouteChange,
  hoveredStopIndex,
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

  const removeStop = (i: number) => {
    if (locations.length <= 2) {
      alert("Start and End point required.");
      return;
    }
    setLocations((prev) => prev.filter((_, idx) => idx !== i));
  };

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
    if (!selectedVehicle) {
      alert("Please select a vehicle before planning a trip.");
      return;
    }

    try {
      // Plan trip from backend
      const data = await fetchTripResults(
        locations,
        selectedVehicle.make,
        selectedVehicle.model,
        selectedVehicle.model_year,
        selectedVehicle.id
      );

      const stopCoords = await Promise.all(
        locations.map(async (loc) => {
          const coords = await fetchGeocode(loc);
          return coords;
        })
      );

      onTripPlanned?.(data);
      onRouteChange?.(data.route ?? [], stopCoords);
    } catch (e) {
      console.error("Trip planning error:", e);
    }
  };

  const clearTrip = () => {
    setLocations(["", ""]); // Reset stop boxes
    onTripPlanned?.({ route: [] }); // Clear trip results
    onRouteChange?.([], []); // Clear map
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
                placeholder={placeholder} // pass placeholder prop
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
        <button 
          onClick={planTrip} 
          className="route-button button plan-trip-button">
            Plan Trip
        </button>
        <button 
          onClick={clearTrip} 
          className="route-button button clear-trip-button">
            Clear Trip
        </button>
      </div>
    </>
  );

}
