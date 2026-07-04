import { getChampions } from "@/lib/ddragon";
import { fetchTierList } from "@/lib/opgg";
import { Position } from "@/lib/types";
import ChampionCard from "@/components/ChampionCard";

interface Props {
  searchParams: Promise<{ pos?: string; order?: string }>;
}

const labels: Record<Position, string> = {
  top: "上单", jungle: "打野", mid: "中单", adc: "ADC", support: "辅助",
};

const tierOrder = ["S+", "S", "S-", "A+", "A", "A-", "B+", "B", "B-", "C+", "C", "D"];

export default async function ChampionsPage({ searchParams }: Props) {
  const params = await searchParams;
  const position = (params.pos || "top") as Position;
  const order = params.order || "first";

  const champions = await getChampions();
  const tierList = await fetchTierList(position);

  // Group by tier
  const byTier: Record<string, typeof tierList> = {};
  for (const entry of tierList) {
    if (!byTier[entry.tier]) byTier[entry.tier] = [];
    byTier[entry.tier].push(entry);
  }

  const orderedTiers = tierOrder.filter((t) => byTier[t] && byTier[t].length > 0);

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-2">
        <h2 className="mb-1 text-xl font-bold text-foreground">
          {labels[position]} · {order === "first" ? "版本强势英雄" : "康特位英雄"}
        </h2>
        <p className="text-sm text-foreground/40">
          Patch 16.13 · 翡翠+ 排位数据 · Lolalytics 实时同步
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        {(["top", "jungle", "mid", "adc", "support"] as Position[]).map((pos) => (
          <a
            key={pos}
            href={`/champions?pos=${pos}&order=${order}`}
            className={`rounded-lg px-4 py-1.5 text-xs transition-colors ${
              pos === position
                ? "bg-primary/20 text-primary"
                : "bg-surface text-foreground/40 hover:text-foreground/70"
            }`}
          >
            {labels[pos]}
          </a>
        ))}
        <a href="/" className="ml-auto rounded-lg bg-surface px-3 py-1.5 text-xs text-foreground/40 hover:text-foreground/70 transition-colors">
          返回首页
        </a>
      </div>

      {orderedTiers.map((tierName) => {
        const entries = byTier[tierName];
        if (!entries || entries.length === 0) return null;

        return (
          <div key={tierName} className="mb-8">
            <div className="mb-3 flex items-center gap-2">
              <span className={`text-sm font-bold ${
                tierName.startsWith("S+") ? "text-red-400" :
                tierName.startsWith("S") ? "text-orange-400" :
                tierName.startsWith("A") ? "text-cyan-400" :
                tierName.startsWith("B") ? "text-blue-400" : "text-gray-400"
              }`}>
                {tierName} 级
              </span>
              <span className="text-xs text-foreground/25">
                {entries.length} 位英雄
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {entries.map((entry) => {
                const champ = champions[entry.id];
                if (!champ) return null;
                return (
                  <ChampionCard
                    key={entry.id}
                    championId={entry.id}
                    name={champ.name}
                    title={champ.title}
                    image={champ.image}
                    position={position}
                    tier={entry.tier}
                    winRate={entry.winRate}
                    pickRate={entry.pickRate}
                  />
                );
              })}
            </div>
          </div>
        );
      })}

      {orderedTiers.length === 0 && (
        <div className="rounded-xl border border-dashed border-foreground/10 p-12 text-center">
          <p className="text-foreground/30">正在加载 Lolalytics 数据...请刷新重试</p>
        </div>
      )}
    </div>
  );
}
