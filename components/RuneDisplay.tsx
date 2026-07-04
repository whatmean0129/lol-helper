"use client";

import { RunePage } from "@/lib/types";
import { useState } from "react";

interface RuneIcons {
  [treeId: string]: {
    name: string;
    icon: string;
    keystones: { id: number; name: string; icon: string }[];
    slots: { runes: { id: number; name: string; icon: string }[] }[];
  };
}

interface RuneDisplayProps {
  runePages: RunePage[];
  runeIcons: RuneIcons;
}

const TREE_NAMES: Record<string, string> = {
  "8100": "主宰", "8300": "启迪", "8000": "精密", "8400": "坚决", "8200": "巫术",
};

const SHARD_LABELS = [
  ["适应之力", "攻速", "技能急速"],
  ["适应之力", "护甲", "魔抗"],
  ["生命值", "护甲", "魔抗"],
];

export default function RuneDisplay({ runePages, runeIcons }: RuneDisplayProps) {
  const [activeTab, setActiveTab] = useState(0);
  const page = runePages[activeTab] || runePages[0];
  if (!page) return null;

  const treeData = runeIcons[page.primaryTree];
  const secondaryData = runeIcons[page.secondaryTree];
  const primaryTreeName = treeData?.name || TREE_NAMES[page.primaryTree] || "未知";
  const secondaryTreeName = secondaryData?.name || TREE_NAMES[page.secondaryTree] || "未知";

  // Match perk IDs to find actual indices
  function findKeystoneIndex() {
    if (!treeData) return page.keystone;
    const id = page.keystoneId;
    if (!id) return page.keystone;
    return treeData.keystones.findIndex(k => k.id === id);
  }

  function findPrimarySlotIndex(slotIdx: number) {
    if (!treeData || !treeData.slots[slotIdx + 1]) return 0;
    const id = page.primaryPerkIds?.[slotIdx];
    if (!id) return page.primarySlots[slotIdx] || 0;
    const idx = treeData.slots[slotIdx + 1].runes.findIndex(r => r.id === id);
    return idx >= 0 ? idx : (page.primarySlots[slotIdx] || 0);
  }

  function findSecondarySlotIndex(slotIdx: number) {
    if (!secondaryData || !secondaryData.slots[slotIdx + 1]) return 0;
    const id = page.secondaryPerkIds?.[slotIdx];
    if (!id) return page.secondarySlots[slotIdx] || 0;
    const idx = secondaryData.slots[slotIdx + 1].runes.findIndex(r => r.id === id);
    return idx >= 0 ? idx : (page.secondarySlots[slotIdx] || 0);
  }

  const keystoneIdx = findKeystoneIndex();

  return (
    <div className="rounded-xl border border-card bg-surface p-5">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-sm font-semibold text-foreground">符文推荐</span>
        <div className="ml-auto flex gap-1">
          {runePages.filter(rp => rp.name).map((rp, i) => (
            <button key={rp.name || i} onClick={() => setActiveTab(i)}
              className={`rounded-lg px-3 py-1 text-xs transition-colors ${i === activeTab ? "bg-primary/20 text-primary" : "text-foreground/40 hover:text-foreground/70"}`}>
              {rp.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-6">
        {/* Primary tree */}
        <div className="flex-1 rounded-lg bg-background/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            {treeData?.icon && <img src={treeData.icon} alt="" className="h-6 w-6 rounded" />}
            <span className="text-sm font-bold text-primary">{primaryTreeName}</span>
          </div>
          <div className="space-y-2">
            {/* Keystone row */}
            <div className="flex justify-center gap-2 mb-1">
              {treeData?.keystones.map((k, ki) => (
                <div key={k.id}
                  className={`relative h-12 w-12 overflow-hidden rounded-full border-2 transition-all ${
                    ki === keystoneIdx
                      ? "border-primary shadow-[0_0_12px_rgba(200,170,110,0.5)] scale-110"
                      : "border-card opacity-40 scale-90"
                  }`}>
                  <img src={k.icon} alt={k.name} className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
            {/* Other primary slots */}
            {(treeData?.slots.slice(1) || []).map((slot, si) => {
              const activeIdx = findPrimarySlotIndex(si);
              return (
                <div key={si} className="flex justify-center gap-2">
                  {slot.runes.map((r, ri) => (
                    <div key={r.id}
                      className={`relative h-12 w-12 overflow-hidden rounded-full border-2 transition-all ${
                        ri === activeIdx
                          ? "border-primary/70 scale-105"
                          : "border-card opacity-30 scale-90"
                      }`}>
                      <img src={r.icon} alt={r.name} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Secondary tree */}
        <div className="flex-1 rounded-lg bg-background/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            {secondaryData?.icon && <img src={secondaryData.icon} alt="" className="h-6 w-6 rounded" />}
            <span className="text-sm font-bold text-foreground/60">{secondaryTreeName}</span>
          </div>
          <div className="space-y-2">
            {(secondaryData?.slots.slice(1, 3) || []).map((slot, si) => {
              const activeIdx = findSecondarySlotIndex(si);
              return (
                <div key={si} className="flex justify-center gap-2">
                  {slot.runes.map((r, ri) => (
                    <div key={r.id}
                      className={`relative h-12 w-12 overflow-hidden rounded-full border-2 transition-all ${
                        ri === activeIdx
                          ? "border-primary/60 scale-105"
                          : "border-card opacity-30 scale-90"
                      }`}>
                      <img src={r.icon} alt={r.name} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              );
            })}

            {/* Shards */}
            <div className="mt-4 pt-3 border-t border-card">
              <div className="text-[10px] text-foreground/35 mb-2">属性碎片</div>
              <div className="flex gap-2">
                {page.shards.map((shard, i) => {
                  const labels = SHARD_LABELS[i] || [];
                  return (
                    <div key={i} className="flex-1 rounded-lg border border-card bg-surface-hover px-3 py-2 text-center text-xs text-foreground/60">
                      {labels[shard] || "?"}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
