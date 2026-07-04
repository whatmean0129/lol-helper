export type Position = "top" | "jungle" | "mid" | "adc" | "support";

export const POSITIONS: { key: Position; label: string }[] = [
  { key: "top", label: "上单" },
  { key: "jungle", label: "打野" },
  { key: "mid", label: "中单" },
  { key: "adc", label: "ADC" },
  { key: "support", label: "辅助" },
];

export interface ChampionEntry {
  id: string;
  key: string;
  name: string;
  title: string;
  tags: string[];
  image: string;
}

export interface ChampionData {
  [id: string]: ChampionEntry;
}

export interface RunePage {
  name: string;
  primaryTree: string;
  secondaryTree: string;
  keystone: number;
  primarySlots: number[];
  secondarySlots: number[];
  shards: number[];
  keystoneId?: number;
  primaryPerkIds?: number[];
  secondaryPerkIds?: number[];
}

export interface ItemBuild {
  name: string;
  starterItems: string[];
  bootItems: { name: string; pickRate?: number }[];
  coreItems: string[];
  fullBuild: string[];
  situationalItems: string[];
  itemIcons?: Record<string, string>;
}

export interface SkillOrder {
  priority: string[];
  order: string[];
}

export interface CounterInfo {
  championId: string;
  winRate: number;
  gamesPlayed: number;
}

export interface SynergyInfo {
  championId: string;
  winRate: number;
  gamesPlayed: number;
}

export interface ChampionDetail {
  championId: string;
  position: Position;
  version: string;
  tier: string;
  winRate: number;
  pickRate: number;
  banRate: number;
  runePages: RunePage[];
  itemBuilds: ItemBuild[];
  skillOrder: SkillOrder;
  counters: CounterInfo[];
  synergies: SynergyInfo[];
}

export interface TierListEntry {
  championId: string;
  position: Position;
  tier: string;
  winRate: number;
  pickRate: number;
  banRate: number;
}

export type PickOrder = "first" | "second";

export interface SearchResult {
  id: string;
  name: string;
  title: string;
  image: string;
  positionTags: Position[];
}
