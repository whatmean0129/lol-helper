import { getChampions } from "@/lib/ddragon";
import { fetchChampionDetail, loadRuneIcons } from "@/lib/opgg";
import { Position } from "@/lib/types";
import RuneDisplay from "@/components/RuneDisplay";
import ItemBuildDisplay from "@/components/ItemBuildDisplay";
import SkillOrderDisplay from "@/components/SkillOrderDisplay";
import CounterCard from "@/components/CounterCard";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ position?: string }>;
}

const posLabels: Record<Position, string> = {
  top: "上单", jungle: "打野", mid: "中单", adc: "ADC", support: "辅助",
};

export default async function ChampionDetailPage({ params, searchParams }: Props) {
  const { id: championId } = await params;
  const sp = await searchParams;
  const position = (sp.position || "top") as Position;

  const champions = await getChampions();
  const champion = champions[championId];
  const detail = await fetchChampionDetail(championId, position);
  const runeIcons = await loadRuneIcons();

  if (!champion) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h2 className="mb-4 text-xl font-bold text-foreground">英雄未找到</h2>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-primary px-6 py-2 text-sm font-medium text-background hover:bg-primary-hover transition-colors">返回首页</Link>
      </div>
    );
  }

  const tcm: Record<string, string> = {
    "S+": "bg-red-500/10 text-red-400 border-red-500/20",
    "S": "bg-red-500/10 text-red-400 border-red-500/20",
    "S-": "bg-orange-500/10 text-orange-400 border-orange-500/20",
    "A+": "bg-orange-500/10 text-orange-400 border-orange-500/20",
    "A": "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    "B": "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "C": "bg-gray-500/10 text-gray-400 border-gray-500/20",
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex items-start gap-6 rounded-xl border border-card bg-surface p-6">
        <div className="h-28 w-28 overflow-hidden rounded-xl border-2 border-card shrink-0">
          <img src={champion.image} alt={champion.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-foreground">{champion.name}</h1>
          <div className="mt-1 text-sm text-foreground/40">{champion.title}</div>
          <div className="mt-2 flex items-center gap-2 text-xs text-foreground/50">
            {champion.tags.map((tag) => (
              <span key={tag} className="rounded-md bg-background/50 px-2 py-0.5">{tag}</span>
            ))}
            <span className="text-foreground/20">·</span>
            <span>{posLabels[position]}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          {detail.tier && (
            <span className={`rounded-lg border px-3 py-1 text-sm font-bold ${tcm[detail.tier] || "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
              {detail.tier}
            </span>
          )}
          <div className="text-right text-xs text-foreground/40">
            <div>胜率 {detail.winRate.toFixed(1)}%</div>
            <div>出场 {detail.pickRate.toFixed(1)}%</div>
            <div>禁用 {detail.banRate.toFixed(1)}%</div>
          </div>
        </div>
      </div>

      {/* Position Tabs */}
      <div className="mb-8 flex gap-2">
        {(["top", "jungle", "mid", "adc", "support"] as Position[]).map((pos) => (
          <a key={pos} href={`/champion/${championId}?position=${pos}`}
             className={`rounded-lg px-4 py-1.5 text-xs transition-colors ${pos === position ? "bg-primary/20 text-primary" : "bg-surface text-foreground/40 hover:text-foreground/70"}`}>
            {posLabels[pos]}
          </a>
        ))}
      </div>

      {/* Runes */}
      <div className="mb-6">
        <RuneDisplay runePages={detail.runePages} runeIcons={runeIcons} />
      </div>

      {/* Items */}
      <div className="mb-6">
        <ItemBuildDisplay itemBuilds={detail.itemBuilds} />
      </div>

      {/* Skill Order */}
      <div className="mb-6">
        <SkillOrderDisplay skillOrder={detail.skillOrder} />
      </div>

      {/* Counters (all positions merged) */}
      {detail.counters.length > 0 && (
        <div className="mb-6 rounded-xl border border-card bg-surface p-5">
          <div className="mb-4">
            <span className="text-sm font-semibold text-foreground">克制关系</span>
            <span className="ml-2 text-xs text-foreground/40">({detail.counters.length} 个英雄)</span>
          </div>
          <div className="space-y-2">
            {detail.counters.map((counter, i) => {
              const c = champions[counter.championId];
              if (!c) return null;
              return (
                <CounterCard
                  key={counter.championId}
                  championId={counter.championId}
                  name={c.name}
                  title={c.title}
                  image={c.image}
                  winRate={counter.winRate}
                  gamesPlayed={counter.gamesPlayed}
                  position={position}
                  rank={i + 1}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
