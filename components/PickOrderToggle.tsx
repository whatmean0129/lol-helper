"use client";

import { PickOrder } from "@/lib/types";

interface PickOrderToggleProps {
  selected: PickOrder;
  onChange: (order: PickOrder) => void;
}

export default function PickOrderToggle({ selected, onChange }: PickOrderToggleProps) {
  return (
    <div className="flex rounded-xl border border-card bg-background/40 p-1.5">
      <button
        onClick={() => onChange("first")}
        className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-all sm:px-5 ${
          selected === "first"
            ? "bg-primary text-background shadow-lg"
            : "text-foreground/50 hover:text-foreground"
        }`}
      >
        我先选（先手）
      </button>
      <button
        onClick={() => onChange("second")}
        className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-medium transition-all sm:px-5 ${
          selected === "second"
            ? "bg-primary text-background shadow-lg"
            : "text-foreground/50 hover:text-foreground"
        }`}
      >
        我后选（康特位）
      </button>
    </div>
  );
}
