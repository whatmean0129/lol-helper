import Link from "next/link";
import { Position, POSITIONS } from "@/lib/types";

interface ChampionCardProps {
  championId: string;
  name: string;
  title: string;
  image: string;
  position?: Position;
  winRate?: number;
  pickRate?: number;
  tier?: string;
}

const tierColors: Record<string, string> = {
  "S+": "text-red-400",
  "S": "text-red-400",
  "A": "text-orange-400",
  "B": "text-cyan-400",
  "C": "text-gray-400",
};

const positionLabels: Record<string, string> = {};
POSITIONS.forEach((p) => { positionLabels[p.key] = p.label; });

export default function ChampionCard({
  championId,
  name,
  title,
  image,
  position,
  winRate,
  pickRate,
  tier,
}: ChampionCardProps) {
  const href = position
    ? `/champion/${championId}?position=${position}`
    : `/champion/${championId}`;

  return (
    <Link
      href={href}
      className="group relative flex flex-col items-center rounded-xl border border-card bg-surface/80 p-4 transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:bg-surface-hover hover:shadow-xl hover:shadow-primary/10"
    >
      {tier && (
        <span className={`absolute right-2 top-2 rounded bg-background/80 px-2 py-0.5 text-xs font-bold ${tierColors[tier] || "text-gray-400"}`}>
          {tier}
        </span>
      )}
      <div className="relative mb-3 h-20 w-20 overflow-hidden rounded-xl border-2 border-card group-hover:border-primary/40 transition-colors">
        {image && (
          <img
            src={image}
            alt={name}
            className="h-full w-full object-cover"
          />
        )}
      </div>
      <div className="text-center">
        <div className="font-semibold text-foreground text-sm truncate max-w-[100px]">
          {name}
        </div>
        <div className="text-[11px] text-foreground/35 truncate max-w-[100px]">
          {title}
        </div>
        {winRate !== undefined && (
          <div className="mt-1 text-xs text-foreground/50">
            胜率 {winRate.toFixed(1)}%
          </div>
        )}
        {pickRate !== undefined && (
          <div className="text-[10px] text-foreground/35">
            出场 {pickRate.toFixed(1)}%
          </div>
        )}
      </div>
    </Link>
  );
}
