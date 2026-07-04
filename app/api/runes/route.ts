import { NextResponse } from "next/server";

const DDRAGON = "https://ddragon.leagueoflegends.com/cdn/16.13.1";

export async function GET() {
  try {
    const r = await fetch(`${DDRAGON}/data/zh_CN/runesReforged.json`);
    const dd = await r.json() as { id: number; name: string; icon: string; slots: { runes: { id: number; name: string; icon: string }[] }[] }[];
    const result: Record<string, { name: string; icon: string; keystones: { id: number; name: string; icon: string }[]; slots: { runes: { id: number; name: string; icon: string }[] }[] }> = {};
    for (const tree of dd) {
      result[String(tree.id)] = {
        name: tree.name,
        icon: `${DDRAGON}/img/${tree.icon}`,
        keystones: tree.slots[0].runes.map(r => ({ id: r.id, name: r.name, icon: `${DDRAGON}/img/${r.icon}` })),
        slots: tree.slots.map((s, i) => ({
          runes: (i === 0 ? [] : s.runes).map(r => ({ id: r.id, name: r.name, icon: `${DDRAGON}/img/${r.icon}` })),
        })),
      };
    }
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, max-age=86400, immutable" },
    });
  } catch {
    return NextResponse.json({}, { status: 500 });
  }
}
