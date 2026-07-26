import { getChampions } from "@/lib/ddragon";
import { fetchAllPositionCounters } from "@/lib/opgg";
import { Position } from "@/lib/types";
import { championPositions as positionsMap } from "@/lib/search";
import CounterCard from "@/components/CounterCard";
import Link from "next/link";

interface Props {
  searchParams: Promise<{ enemy?: string; position?: string }>;
}

const labels: Record<Position, string> = { top:"上单", jungle:"打野", mid:"中单", adc:"ADC", support:"辅助" };

export default async function CounterPage({ searchParams }: Props) {
  const params = await searchParams;
  const enemyId = params.enemy || "";
  const position = (params.position || "top") as Position;

  const champions = await getChampions();
  const enemyChamp = champions[enemyId];

  const allCounters = enemyId ? await fetchAllPositionCounters(enemyId, position) : [];

  const inPos = allCounters.filter((c) => {
    const pos = positionsMap[c.championId] as Position[] | undefined;
    return pos?.includes(position);
  });
  const otherPos = allCounters.filter((c) => {
    const pos = positionsMap[c.championId] as Position[] | undefined;
    return pos && !pos.includes(position);
  });

  if (!enemyId) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <h2 className="mb-4 text-xl font-bold text-foreground">康特位查询</h2>
        <p className="text-sm text-foreground/40">请从首页搜索对手英雄后跳转至此页面</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-primary px-6 py-2 text-sm font-medium text-background hover:bg-primary-hover transition-colors">返回首页</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="mb-8 rounded-xl border border-card bg-surface p-6">
        <div className="flex items-center gap-4">
          {enemyChamp && (
            <div className="h-20 w-20 overflow-hidden rounded-xl border-2 border-card shrink-0">
              <img src={enemyChamp.image} alt={enemyChamp.name} className="h-full w-full object-cover" />
            </div>
          )}
          <div>
            <div className="mb-1 text-xs text-foreground/40">敌方英雄</div>
            <h1 className="text-2xl font-bold text-foreground">{enemyChamp?.name || enemyId}</h1>
            {enemyChamp && <div className="mt-1 text-sm text-foreground/40">{enemyChamp.title}</div>}
          </div>
          <div className="ml-auto rounded-lg bg-primary/10 px-3 py-1 text-xs text-primary">{labels[position]} 康特位</div>
        </div>
      </div>

      {inPos.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-foreground/60">{labels[position]}位置克制 ({inPos.length})</h2>
          <div className="space-y-2">
            {inPos.map((c, i) => {
              const champ = champions[c.championId];
              if (!champ) return null;
              return <CounterCard key={`p-${c.championId}`} championId={c.championId} name={champ.name} title={champ.title} image={champ.image} winRate={c.winRate} gamesPlayed={c.gamesPlayed} position={position} rank={i + 1} />;
            })}
          </div>
        </div>
      )}

      {otherPos.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold text-foreground/40">其他位置克制 ({otherPos.length})</h2>
          <div className="space-y-2">
            {otherPos.map((c, i) => {
              const champ = champions[c.championId];
              if (!champ) return null;
              return <CounterCard key={`o-${c.championId}`} championId={c.championId} name={champ.name} title={champ.title} image={champ.image} winRate={c.winRate} gamesPlayed={c.gamesPlayed} position={position} rank={inPos.length + i + 1} />;
            })}
          </div>
        </div>
      )}

      {allCounters.length === 0 && (
        <div className="rounded-xl border border-dashed border-foreground/10 p-12 text-center">
          <p className="text-sm text-foreground/30">暂无克制数据</p>
        </div>
      )}
    </div>
  );
}
