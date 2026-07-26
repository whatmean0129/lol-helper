"use client";

import { Position, POSITIONS } from "@/lib/types";

interface PositionSelectorProps {
  selected: Position | null;
  onChange: (position: Position) => void;
}

export default function PositionSelector({ selected, onChange }: PositionSelectorProps) {
  return (
    <div className="grid grid-cols-5 gap-2 sm:gap-3">
      {POSITIONS.map((position) => (
        <button
          key={position.key}
          onClick={() => onChange(position.key)}
          className={`relative flex min-w-0 flex-col items-center gap-1 rounded-xl border px-2 py-3.5 transition-all duration-200 sm:px-5 ${
            selected === position.key
              ? "border-primary bg-primary/10 text-primary shadow-lg shadow-primary/10"
              : "border-card bg-surface/70 text-foreground/60 hover:border-foreground/20 hover:bg-surface-hover"
          }`}
        >
          <span className="text-[11px] font-medium opacity-75 sm:text-xs">{position.label}</span>
          {selected === position.key && (
            <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-[10px] font-bold text-background">
              ✓
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
