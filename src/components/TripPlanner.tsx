"use client";

import {
  DndContext,
  closestCenter,
  useSensor,
  useSensors,
  PointerSensor,
  TouchSensor
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableItem } from "./SortableItem";
import { Stops } from "../types/trip.type";

export interface TripPlannerProps {
  stops: Stops;
  hoveredStopIndex?: number | null;
  isDraggingMarker?: boolean;
  onStopChange: (index: number, address: string) => void;
  addStop: () => void;
  removeStop: (index: number) => void;
  reorderStops: (oldIndex: number, newIndex: number) => void;
}

export default function TripPlanner({
  stops,
  hoveredStopIndex,
  isDraggingMarker = false,
  onStopChange,
  addStop,
  removeStop,
  reorderStops,
}: TripPlannerProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 10 } })
  );

  const updateLocation = (i: number, val: string) => {
    onStopChange(i, val);
  };

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over.id) {
      const oldIndex = parseInt(active.id);
      const newIndex = parseInt(over.id);
      reorderStops(oldIndex, newIndex);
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
            items={stops.map((_, i) => i.toString())}
            strategy={verticalListSortingStrategy}
          >
            {stops.map((stop, i) => {
              let placeholder = "";

              if (i === 0) placeholder = "Start Address";
              else if (i === stops.length - 1) placeholder = "Final Address";
              else placeholder = `Stop ${i}`;

              const shouldDim =
                hoveredStopIndex !== null &&
                hoveredStopIndex !== i &&
                (isDraggingMarker || hoveredStopIndex !== null);

              return (
                <SortableItem
                  key={i}
                  id={i.toString()}
                  value={stop.address}
                  placeholder={placeholder}
                  onChange={(val) => updateLocation(i, val)}
                  onRemove={() => removeStop(i)}
                  isDimmed={shouldDim}
                />
              );
            })}
          </SortableContext>
        </DndContext>
      </div>

      <div className="planner-actions">
        <button onClick={addStop} className="route-button button">
          + Add Stop
        </button>
      </div>
    </>
  );
}
