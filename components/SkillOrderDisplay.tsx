"use client";

import { SkillOrder } from "@/lib/types";

interface SkillOrderDisplayProps {
  skillOrder: SkillOrder;
}

export default function SkillOrderDisplay({ skillOrder }: SkillOrderDisplayProps) {
  const skillLabels: Record<string, string> = { Q: "Q", W: "W", E: "E", R: "R" };

  return (
    <div className="rounded-xl border border-card bg-surface p-5">
      <div className="mb-4">
        <span className="text-sm font-semibold text-foreground">技能加点</span>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <span className="text-xs text-foreground/40">加点顺序：</span>
        <div className="flex items-center gap-1">
          {skillOrder.priority.map((skill, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && <span className="text-foreground/20">{">"}</span>}
              <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                主{skillLabels[skill]}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-2 text-[10px] font-medium text-foreground/30 uppercase">升级顺序</div>
        <div className="flex flex-wrap gap-1">
          {skillOrder.order.map((skill, i) => (
            <span
              key={i}
              className="flex h-7 w-7 items-center justify-center rounded text-xs font-bold text-foreground/60"
              style={{
                background: "var(--color-surface-hover)",
              }}
            >
              {i + 1}:{skillLabels[skill]}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
