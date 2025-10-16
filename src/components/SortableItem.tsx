"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChangeEvent } from "react";

interface SortableItemProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onRemove: () => void;
  isDimmed?: boolean;
  placeholder: string
}

export function SortableItem({ 
    id, 
    value, 
    onChange, 
    onRemove, 
    isDimmed,
    placeholder="", 
}: SortableItemProps) {

  const { 
    attributes, 
    listeners, 
    setNodeRef, 
    transform, 
    transition 
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transform ? "transform 200ms ease" : "none",
  };
  
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style} 
      className={`sortable-row ${isDimmed ? "sortable-dimmed-row" : ""}`}
    >
      <span
        {...listeners}
        {...attributes}
        className="sortable-grip"
        onTouchStart={(e) => e.preventDefault()} 
      >
        ☰
      </span>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={handleInputChange}
        className="sortable-input"
      />
      <button onClick={onRemove} className="close-btn sortable-remove-btn">✕</button>
    </div>
  );
}
