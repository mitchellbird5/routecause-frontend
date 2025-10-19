"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChangeEvent } from "react";
import { Trash2 } from 'lucide-react';

interface SortableItemProps {
  id: string;
  value: string;
  onChange: (val: string) => void;
  onRemove: () => void;
  onClear: () => void;
  isDimmed?: boolean;
  placeholder: string
}

export function SortableItem({ 
    id, 
    value, 
    onChange, 
    onRemove, 
    onClear,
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
      <button onClick={onClear} className="close-btn sortable-clear-btn">✕</button>
      <button onClick={onRemove} className="close-btn ">
        <Trash2 className="sortable-remove-btn"/>
      </button>
    </div>
  );
}
