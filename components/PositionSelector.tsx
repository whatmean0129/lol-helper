"use client";

import { Position, POSITIONS } from "@/lib/types";

interface PositionSelectorProps {
  selected: Position | null;
  onChange: (pos: Position) => void;
}

export default function PositionSelector({ selected, onChange }: PositionSelectorProps) {
  return (
    <div className="flex gap-3">
      {POSITIONS.map((pos) => (
        <button
          key={pos.key}
          onClick={() => onChange(pos.key)}
          className={`relative flex flex-col items-center gap-1 rounded-xl border px-5 py-3 transition-all duration-200 ${
            selected === pos.key
              ? "border-primary bg-primary/10 text-primary shadow-lg shadow-primary/10"
              : "border-card bg-surface hover:border-foreground/20 hover:bg-surface-hover text-foreground/60"
          }`}
        >
          <span className="text-xs opacity-60">{pos.label}</span>
          {selected === pos.key && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-background">
              ✓
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
