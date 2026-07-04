import Link from "next/link";
import { Position, SynergyInfo } from "@/lib/types";

interface SynergySectionProps {
  synergies: SynergyInfo[];
  position: Position;
  championImages: Record<string, string>;
  championNames: Record<string, string>;
}

const SYNERGY_TITLES: Record<Position, string> = {
  top: "推荐打野组合",
  mid: "推荐打野组合",
  jungle: "推荐上中组合",
  adc: "推荐辅助组合",
  support: "推荐ADC组合",
};

export default function SynergySection({
  synergies,
  position,
  championImages,
  championNames,
}: SynergySectionProps) {
  if (!synergies.length) return null;

  return (
    <div className="rounded-xl border border-card bg-surface p-5">
      <div className="mb-4">
        <span className="text-sm font-semibold text-foreground">
          {SYNERGY_TITLES[position]}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {synergies.map((synergy, i) => (
          <Link
            key={synergy.championId}
            href={`/champion/${synergy.championId}?position=${position}`}
            className="flex items-center gap-3 rounded-lg border border-card bg-background/50 p-3 transition-colors hover:border-primary/20 hover:bg-surface-hover"
          >
            <span className="w-6 text-center text-sm font-bold text-foreground/15">
              {i + 1}
            </span>
            <div className="h-10 w-10 overflow-hidden rounded-lg border border-card">
              {championImages[synergy.championId] && (
                <img
                  src={championImages[synergy.championId]}
                  alt={championNames[synergy.championId] || synergy.championId}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-foreground truncate">
                {championNames[synergy.championId] || synergy.championId}
              </div>
              <div className="text-xs text-green-400">
                {synergy.winRate.toFixed(1)}% 胜率
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
