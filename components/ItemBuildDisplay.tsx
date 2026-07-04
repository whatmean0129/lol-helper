"use client";

import { ItemBuild } from "@/lib/types";
import { useState } from "react";

interface ItemBuildDisplayProps {
  itemBuilds: ItemBuild[];
}

function getIcon(name: string, iconMap?: Record<string, string>): string | null {
  return iconMap?.[name] || null;
}

export default function ItemBuildDisplay({ itemBuilds }: ItemBuildDisplayProps) {
  const [activeTab, setActiveTab] = useState(0);
  const build = itemBuilds[activeTab] || itemBuilds[0];
  if (!build) return null;

  const icons = build.itemIcons || {};

  return (
    <div className="rounded-xl border border-card bg-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">出装推荐</span>
        <div className="ml-auto flex gap-1">
          {itemBuilds.filter(b => b.name).map((ib, i) => (
            <button key={ib.name || i} onClick={() => setActiveTab(i)}
              className={`rounded-lg px-3 py-1 text-xs transition-colors ${i === activeTab ? "bg-primary/20 text-primary" : "text-foreground/40 hover:text-foreground/70"}`}>
              {ib.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        {/* Starter items */}
        <div>
          <div className="mb-2 text-[10px] font-medium text-foreground/30 uppercase">出门装</div>
          <div className="flex flex-wrap gap-3">
            {build.starterItems.map((name, i) => {
              const img = getIcon(name, icons);
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  {img ? (
                    <img src={img} alt={name} className="h-12 w-12 rounded-lg border border-card bg-background/50" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-card bg-background/50 text-[10px] text-foreground/40">{name.slice(0,2)}</div>
                  )}
                  <span className="text-[10px] text-foreground/40 max-w-[60px] text-center truncate">{name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Boots */}
        {build.bootItems && build.bootItems.length > 0 && (
          <div>
            <div className="mb-2 text-[10px] font-medium text-foreground/30 uppercase">鞋子</div>
            <div className="flex flex-wrap gap-3">
              {build.bootItems.map((boot, i) => {
                const img = getIcon(boot.name, icons);
                return (
                  <div key={i} className="flex flex-col items-center gap-1">
                    {img ? (
                      <img src={img} alt={boot.name} className="h-12 w-12 rounded-lg border border-accent/30 bg-background/50" />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-card bg-background/50 text-[10px] text-foreground/40">{boot.name.slice(0,2)}</div>
                    )}
                    <span className="text-[10px] text-foreground/50 max-w-[60px] text-center truncate">{boot.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Core items */}
        <div>
          <div className="mb-2 text-[10px] font-medium text-foreground/30 uppercase">核心装备</div>
          <div className="flex flex-wrap items-center gap-3">
            {build.coreItems.map((name, i) => {
              const img = getIcon(name, icons);
              return (
                <div key={i} className="flex items-center gap-2">
                  <div className="flex flex-col items-center gap-1">
                    {img ? (
                      <img src={img} alt={name} className="h-14 w-14 rounded-lg border border-primary/30 bg-background/50" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg border border-card bg-background/50 text-[10px] text-foreground/40">{name.slice(0,3)}</div>
                    )}
                    <span className="text-[10px] text-foreground/50 max-w-[70px] text-center truncate">{name}</span>
                  </div>
                  {i < build.coreItems.length - 1 && (
                    <span className="text-lg text-foreground/20">→</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Situational */}
        <div>
          <div className="mb-2 text-[10px] font-medium text-foreground/30 uppercase">可选装备</div>
          <div className="flex flex-wrap gap-3">
            {build.situationalItems.slice(0, 8).map((name, i) => {
              const img = getIcon(name, icons);
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  {img ? (
                    <img src={img} alt={name} className="h-12 w-12 rounded-lg border border-dashed border-foreground/15 bg-background/30" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-card bg-background/30 text-[10px] text-foreground/30">{name.slice(0,2)}</div>
                  )}
                  <span className="text-[10px] text-foreground/40 max-w-[60px] text-center truncate">{name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
