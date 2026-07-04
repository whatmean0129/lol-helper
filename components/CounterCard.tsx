import Link from "next/link";
import { Position } from "@/lib/types";

interface CounterCardProps {
  championId: string;
  name: string;
  title: string;
  image: string;
  winRate: number;
  gamesPlayed: number;
  position: Position;
  rank: number;
}

export default function CounterCard({
  championId,
  name,
  title,
  image,
  winRate,
  gamesPlayed,
  position,
  rank,
}: CounterCardProps) {
  return (
    <Link
      href={`/champion/${championId}?position=${position}`}
      className="flex items-center gap-4 rounded-xl border border-card bg-surface p-4 transition-all hover:border-primary/30 hover:bg-surface-hover"
    >
      <span className="w-8 text-center text-lg font-bold text-foreground/20">
        {rank}
      </span>
      <div className="h-14 w-14 overflow-hidden rounded-xl border-2 border-card">
        {image && (
          <img src={image} alt={name} className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-foreground">{name}</div>
        <div className="text-xs text-foreground/40">{title}</div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-1">
          <span className={`text-lg font-bold ${winRate > 52 ? "text-green-400" : winRate > 48 ? "text-foreground/60" : "text-red-400"}`}>
            {winRate.toFixed(1)}%
          </span>
          <span className="text-[10px] text-foreground/35">胜率</span>
        </div>
        <div className="text-[10px] text-foreground/30">
          {gamesPlayed >= 10000
            ? `${(gamesPlayed / 10000).toFixed(1)}万局`
            : `${gamesPlayed}局`}
        </div>
      </div>
    </Link>
  );
}
