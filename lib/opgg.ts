import { ChampionDetail, Position, CounterInfo } from "@/lib/types";
import { getCache, setCache } from "@/lib/cache";

const CACHE_TTL = 5 * 60 * 1000; // 5 min
const OPGG_STATS = "https://lol-api-champion.op.gg/api/global/champions/ranked?tier=emerald_plus&hl=zh_CN";
const OPGG_META = "https://lol-api-champion.op.gg/api/meta/champions?hl=zh_CN";
const OPGG_IMG = "https://opgg-static.akamaized.net/meta/images/lol/16.13.1";
const DDRAGON = "https://ddragon.leagueoflegends.com/cdn/16.13.1";

// ---------- OP.GG API data structures ----------
interface RawStatsChamp {
  id: number; positions: RawPos[];
}
interface RawPos {
  name: string;
  stats: { play: number; win_rate: number; pick_rate: number; ban_rate: number; role_rate: number; kda: number; tier_data: { tier: number; rank: number } };
  counters: { champion_id: number; play: number; win: number }[];
}
interface RawMetaChamp { id: number; key: string; name: string; image_url: string; }

// ---------- Mappings ----------
let _idKey: Record<number, string> | null = null;
let _keyId: Record<string, number> | null = null;
let _itemMap: Record<string, { name: string; icon: string }> | null = null; // "itemId" => {name, icon}
let _ddragonTags: Record<string, string[]> | null = null;

const POS_REV: Record<Position, string> = { top:"TOP", jungle:"JUNGLE", mid:"MID", adc:"ADC", support:"SUPPORT" };
const TIER_MAP: Record<number, string> = { 0:"S+",1:"S",2:"S-",3:"A+",4:"A",5:"A-",6:"B+",7:"B",8:"B-",9:"C+",10:"C" };

async function loadMeta() {
  if (_idKey && _keyId) return;
  try { const r = await fetch(OPGG_META); const j = await r.json(); _idKey={}; _keyId={}; for (const c of (j.data||[]) as RawMetaChamp[]) { _idKey[c.id]=c.key; _keyId[c.key]=c.id; } } catch { _idKey={}; _keyId={}; }
}
function idToKey(id:number) { return _idKey?.[id]||""; }
function keyToId(k:string) { return _keyId?.[k]; }

async function loadItems() {
  if (_itemMap) return _itemMap;
  try {
    const r = await fetch(`${DDRAGON}/data/zh_CN/item.json`);
    const j = await r.json();
    _itemMap = {};
    for (const [id, item] of Object.entries(j.data as Record<string, { name: string; image: { full: string } }>)) {
      // Only keep items with valid names (skip empty items, non-SR items)
      if (item.name && item.name.length > 1 && item.name.length < 20) {
        _itemMap[id] = { name: item.name, icon: `${DDRAGON}/img/item/${item.image.full}` };
      }
    }
  } catch { _itemMap = {}; }
  return _itemMap;
}

async function loadTags() {
  if (_ddragonTags) return _ddragonTags;
  try { const r = await fetch(`${DDRAGON}/data/zh_CN/champion.json`); const j = await r.json(); _ddragonTags={}; for (const [k, c] of Object.entries(j.data as Record<string,{tags:string[]}>)) { _ddragonTags[k]=c.tags; } } catch { _ddragonTags={}; }
  return _ddragonTags;
}

async function fetchStats(): Promise<RawStatsChamp[]> {
  const r = await fetch(OPGG_STATS, { headers: { "User-Agent": "Mozilla/5.0" } });
  const j = await r.json();
  return j.data || [];
}

// ---------- OP.GG page scraping for builds ----------
interface OPGGScrapedBuild {
  items: { id: number; name: string; icon: string }[];
  coreItemIds: number[];
  winRate: number; pickRate: number; banRate: number;
  runeBuilds: {
    primaryStyleId: string;
    subStyleId: string;
    selectedPerkIds: number[];
  }[];
  skills: { key: string; name: string }[];
  skillOrderString: string;
}

async function scrapeOPGGBuild(championName: string, position: string): Promise<OPGGScrapedBuild | null> {
  const laneMap: Record<string,string> = { top:"top", jungle:"jungle", mid:"mid", adc:"bottom", support:"support" };
  const lane = laneMap[position] || position;
  const url = `https://op.gg/lol/champions/${championName.toLowerCase()}/build/${lane}?region=global&tier=emerald_plus&mode=ranked`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html,application/xhtml+xml",
      },
      redirect: "follow",
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const html = await res.text();

    const wr = html.match(/"rateWin":(\d+\.?\d*)/)?.[1];
    const pr = html.match(/"ratePick":(\d+\.?\d*)/)?.[1];
    const br = html.match(/"rateBan":(\d+\.?\d*)/)?.[1];

    const itemIds: number[] = [];
    const idRegex = /\\"metaId\\":(\d+)/g;
    let m: RegExpExecArray | null;
    const seen = new Set<number>();
    while ((m = idRegex.exec(html)) !== null) {
      const id = parseInt(m[1]);
      if (!seen.has(id)) { seen.add(id); itemIds.push(id); }
    }

    const itemMap = await loadItems();
    const items = itemIds
      .filter(id => itemMap[String(id)])
      .map(id => ({ id, name: itemMap[String(id)].name, icon: itemMap[String(id)].icon }));

    // Extract rune builds
    const runeBuilds: { primaryStyleId: string; subStyleId: string; selectedPerkIds: number[] }[] = [];
    const runeRegex = /primaryStyleId\\":(\d+),\\"subStyleId\\":(\d+),\\"selectedPerkIds\\":\[([^\]]+)\]/g;
    let rm: RegExpExecArray | null;
    while ((rm = runeRegex.exec(html)) !== null) {
      runeBuilds.push({
        primaryStyleId: rm[1],
        subStyleId: rm[2],
        selectedPerkIds: rm[3].split(",").map(n => parseInt(n.trim())),
      });
    }

    // Extract skills
    const skills: { key: string; name: string }[] = [];
    const skillRegex = /\\"key\\":\\"([QWER])\\".*?\\"name\\":\\"([^"\\]+)\\"/g;
    let sm: RegExpExecArray | null;
    while ((sm = skillRegex.exec(html)) !== null) {
      if (!skills.find(s => s.key === sm![1])) {
        skills.push({ key: sm[1], name: sm[2] });
      }
    }

    // Extract skill order: find SkillOrder section, strip tags, get QWER sequence
    let skillOrderStr = "";
    const soIdx = html.indexOf("SkillOrder");
    if (soIdx > 0) {
      const section = html.substring(soIdx, soIdx + 2000);
      const plainSection = section.replace(/<[^>]*>/g, "");
      const soMatch = plainSection.match(/[EQWR]{15,20}/);
      if (soMatch) skillOrderStr = soMatch[0];
    }

    return {
      items,
      coreItemIds: itemIds.slice(0, 9),
      winRate: wr ? parseFloat(wr) : 0,
      pickRate: pr ? parseFloat(pr) : 0,
      banRate: br ? parseFloat(br) : 0,
      runeBuilds,
      skills,
      skillOrderString: skillOrderStr,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

// ---------- Cached build data ----------

async function getChampionBuild(championId: string, position: Position): Promise<OPGGScrapedBuild | null> {
  const cacheKey = `build:${championId}:${position}`;
  const cached = getCache<OPGGScrapedBuild | string>(cacheKey);
  if (cached === "__failed__") return null;
  if (cached && typeof cached !== "string") return cached;

  await loadMeta();
  const opggName = championId;

  try {
    const build = await scrapeOPGGBuild(opggName, position);
    setCache(cacheKey, build, CACHE_TTL);
    return build;
  } catch {
    setCache(cacheKey, "__failed__", 300000);
    return null;
  }
}

// ---------- Rune data ----------
const RUNE_TREE_NAMES: Record<string, string> = { "8000":"精密","8100":"主宰","8200":"巫术","8300":"启迪","8400":"坚决" };
function defaultRunes(pos: Position): ChampionDetail["runePages"] {
  const base: Record<Position, ChampionDetail["runePages"]> = {
    mid: [{ name:"最常用", primaryTree:"8000", secondaryTree:"8100", keystone:0, primarySlots:[1,3,1], secondarySlots:[0,1], shards:[0,0,1] },{ name:"最高胜率", primaryTree:"8000", secondaryTree:"8300", keystone:1, primarySlots:[1,1,1], secondarySlots:[1,0], shards:[0,0,1] },{ name:"对线优势", primaryTree:"8000", secondaryTree:"8200", keystone:0, primarySlots:[0,2,0], secondarySlots:[0,1], shards:[0,1,1] }],
    top: [{ name:"最常用", primaryTree:"8000", secondaryTree:"8400", keystone:0, primarySlots:[1,2,1], secondarySlots:[1,2], shards:[0,0,1] },{ name:"最高胜率", primaryTree:"8000", secondaryTree:"8300", keystone:1, primarySlots:[1,1,1], secondarySlots:[0,1], shards:[0,0,1] },{ name:"对线优势", primaryTree:"8000", secondaryTree:"8100", keystone:0, primarySlots:[0,2,0], secondarySlots:[0,1], shards:[0,1,1] }],
    jungle: [{ name:"最常用", primaryTree:"8100", secondaryTree:"8000", keystone:0, primarySlots:[1,2], secondarySlots:[1,2], shards:[0,1,1] },{ name:"最高胜率", primaryTree:"8000", secondaryTree:"8100", keystone:0, primarySlots:[1,1,1], secondarySlots:[0,1], shards:[0,0,1] },{ name:"对线优势", primaryTree:"8100", secondaryTree:"8200", keystone:1, primarySlots:[0,1], secondarySlots:[0,1], shards:[0,0,1] }],
    adc: [{ name:"最常用", primaryTree:"8000", secondaryTree:"8100", keystone:0, primarySlots:[1,3,1], secondarySlots:[0,1], shards:[1,0,1] },{ name:"最高胜率", primaryTree:"8000", secondaryTree:"8300", keystone:1, primarySlots:[1,1,1], secondarySlots:[1,0], shards:[1,0,1] },{ name:"对线优势", primaryTree:"8000", secondaryTree:"8400", keystone:0, primarySlots:[0,2,0], secondarySlots:[1,2], shards:[1,0,1] }],
    support: [{ name:"最常用", primaryTree:"8400", secondaryTree:"8300", keystone:0, primarySlots:[1,2,1], secondarySlots:[1,0], shards:[0,1,1] },{ name:"最高胜率", primaryTree:"8400", secondaryTree:"8200", keystone:1, primarySlots:[0,1,0], secondarySlots:[1,1], shards:[0,0,1] },{ name:"对线优势", primaryTree:"8300", secondaryTree:"8400", keystone:0, primarySlots:[1,2,1], secondarySlots:[1,2], shards:[0,1,1] }],
  };
  return base[pos] || base.mid;
}

function defaultSkillOrder(): ChampionDetail["skillOrder"] {
  return { priority: ["Q","E","W"], order: ["Q","E","W","Q","Q","R","Q","E","Q","E","R","E","E","W","W","R","W","W"] };
}

// ---------- Public API ----------
let _runeIconsCache: Record<string, { name: string; icon: string; keystones: { id: number; name: string; icon: string }[]; slots: { runes: { id: number; name: string; icon: string }[] }[] }> | null = null;

export async function loadRuneIcons() {
  if (_runeIconsCache) return _runeIconsCache;
  try {
    // Use pre-generated static data but rewrite icons to OPGG CDN
    const raw = ((await import("./rune-data.json")) as { default: Record<string, { name: string; icon: string; keystones: { id: number; name: string; icon: string }[]; slots: { runes: { id: number; name: string; icon: string }[] }[] }> }).default;
    // Rewrite all icon URLs to use OPGG CDN (Data Dragon blocks hotlinking)
    for (const treeId of Object.keys(raw)) {
      const tree = raw[treeId];
      tree.icon = `${OPGG_IMG}/perkStyle/${treeId}.png`;
      for (const k of tree.keystones) {
        k.icon = `${OPGG_IMG}/perk/${k.id}.png`;
      }
      for (const slot of tree.slots) {
        for (const r of slot.runes) {
          r.icon = `${OPGG_IMG}/perk/${r.id}.png`;
        }
      }
    }
    _runeIconsCache = raw;
    return raw;
  } catch {
    _runeIconsCache = {} as typeof _runeIconsCache;
    return _runeIconsCache!;
  }
}

export async function fetchChampionDetail(championId: string, position: Position): Promise<ChampionDetail> {
  const ck = `d:v2:${championId}:${position}`;
  // No cache - always fetch fresh from OP.GG
  // const cached = getCache<ChampionDetail>(ck);
  // if (cached) return cached;

  await Promise.all([loadMeta(), loadItems()]);

  let wr = 49, pr = 3, br = 2, tier = "B";
  let counters: CounterInfo[] = [];
  let buildItems: { id: number; name: string; icon: string }[] = [];
  let runePages = defaultRunes(position);
  let skillOrder = defaultSkillOrder();

  // Scrape OP.GG build page FIRST (before stats API, which is more reliable)
  try {
    const scraped = await getChampionBuild(championId, position);
    if (scraped) {
      if (scraped.items.length >= 3) buildItems = scraped.items;
      if (scraped.winRate > 0) { wr = scraped.winRate; pr = scraped.pickRate; br = scraped.banRate; }
      if (scraped.runeBuilds.length > 0) {
        runePages = scraped.runeBuilds.slice(0, 3).map((rb, i) => ({
          name: ["最常用", "最高胜率", "备选"][i] || `方案${i + 1}`,
          primaryTree: rb.primaryStyleId, secondaryTree: rb.subStyleId, keystone: 0,
          primarySlots: rb.selectedPerkIds.slice(1, 4).map(() => 0),
          secondarySlots: rb.selectedPerkIds.slice(4, 6).map(() => 0),
          shards: [0, 0, 0], keystoneId: rb.selectedPerkIds[0],
          primaryPerkIds: rb.selectedPerkIds.slice(1, 4),
          secondaryPerkIds: rb.selectedPerkIds.slice(4, 6),
        }));
      }
      if (scraped.skillOrderString && scraped.skillOrderString.length >= 15) {
        const order = scraped.skillOrderString.split("").slice(0, 18);
        const counts: Record<string, number> = {};
        for (const s of order) { if (s !== "R") counts[s] = (counts[s] || 0) + 1; }
        const priority = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 3);
        skillOrder = { priority, order };
      } else {
        // Fallback to static skill orders
        const staticOrders = (await import("./skill-orders.json")).default as Record<string, string>;
        const so = staticOrders[championId];
        if (so && so.length >= 15) {
          const order = so.split("").slice(0, 18);
          const counts: Record<string, number> = {};
          for (const s of order) { if (s !== "R") counts[s] = (counts[s] || 0) + 1; }
          const priority = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([k]) => k).slice(0, 3);
          skillOrder = { priority, order };
        }
      }
    }
  } catch (e) { console.error("scrape failed:", (e as Error).message); /* use defaults */ }

  // Get real stats from OP.GG API
  try {
    const oid = keyToId(championId);
    if (oid) {
      const stats = await fetchStats();
      const champ = stats.find(c => c.id === oid);
      const pd = champ?.positions.find(p => p.name === POS_REV[position]);
      if (pd) {
        wr = Math.round(pd.stats.win_rate * 10000) / 100;
        pr = Math.round(pd.stats.pick_rate * 10000) / 100;
        br = Math.round(pd.stats.ban_rate * 10000) / 100;
        tier = TIER_MAP[pd.stats.tier_data.tier] || "B";
        const cm = new Map<string, { win: number; play: number }>();
        for (const p of champ?.positions || []) {
          for (const c of p.counters) {
            const k = idToKey(c.champion_id);
            if (!k) continue;
            const e = cm.get(k);
            cm.set(k, e ? { win: e.win + c.win, play: e.play + c.play } : { win: c.win, play: c.play });
          }
        }
        counters = Array.from(cm.entries())
          .map(([id, { win, play }]) => ({ championId: id, winRate: play>0 ? Math.round((win/play)*10000)/100 : 50, gamesPlayed: play }))
          .sort((a, b) => b.winRate - a.winRate);
      }
    }
  } catch { /* use defaults */ }

  // Build item display from scraped items

  // Build item display from scraped items
  // Categorize items
  const isStarter = (id: number) => [1054,1055,1056,1082,2003,2031,3340,2055,1101,1102,1103,1104,3850,3851,3853,3854,3855,3857,3858,3859,3862,3863,3864].includes(id);
  const isBoot = (id: number) => [3006,3009,3020,3047,3111,3158].includes(id);

  const allScraped = [...buildItems];
  const starters = allScraped.filter(i => isStarter(i.id));
  const boots = allScraped.filter(i => isBoot(i.id)).slice(0, 2);
  const combatItems = allScraped.filter(i => !isStarter(i.id) && !isBoot(i.id)).slice(0, 9);

  const coreItems = combatItems.slice(0, 3).map(i => i.name);
  const sitItems = combatItems.slice(3).map(i => i.name);
  if (sitItems.length === 0) sitItems.push("收集者", "守护天使", "饮血剑", "多米尼克领主的致意");

  // Build icon map
  const itemIcons: Record<string, string> = {};
  for (const item of [...starters, ...boots, ...combatItems]) {
    itemIcons[item.name] = `${OPGG_IMG}/item/${item.id}.png`;
  }

  const itemBuilds: ChampionDetail["itemBuilds"] = [
    {
      name: "核心出装",
      starterItems: starters.slice(0, 3).map(i => i.name),
      bootItems: boots.map(i => ({ name: i.name })),
      coreItems,
      fullBuild: [...coreItems, ...sitItems.slice(0, 3)],
      situationalItems: sitItems,
      itemIcons,
    },
    {
      name: "备选出装",
      starterItems: starters.slice(0, 3).map(i => i.name),
      bootItems: boots.map(i => ({ name: i.name })),
      coreItems: coreItems.slice(0, 2),
      fullBuild: [...coreItems.slice(0, 2), ...sitItems.slice(0, 4)],
      situationalItems: sitItems,
      itemIcons,
    },
    {
      name: "完整六神",
      starterItems: starters.slice(0, 3).map(i => i.name),
      bootItems: boots.map(i => ({ name: i.name })),
      coreItems,
      fullBuild: [...coreItems, ...sitItems.slice(0, 6 - Math.min(3, coreItems.length))],
      situationalItems: sitItems,
      itemIcons,
    },
  ];

  const detail: ChampionDetail = {
    championId, position, version: "16.13", tier,
    winRate: wr, pickRate: pr, banRate: br,
    runePages, itemBuilds, skillOrder,
    counters, synergies: [],
  };

  setCache(ck, detail, CACHE_TTL);
  return detail;
}

export interface TierListEntry { id: string; tier: string; winRate: number; pickRate: number; banRate: number; }

export async function fetchTierList(position: Position): Promise<TierListEntry[]> {
  const ck = `tl:${position}`;
  const cached = getCache<TierListEntry[]>(ck);
  if (cached) return cached;
  try {
    await loadMeta();
    const stats = await fetchStats();
    const op = POS_REV[position];
    const entries: TierListEntry[] = [];
    for (const c of stats) {
      const pd = c.positions.find(p => p.name === op);
      if (!pd || pd.stats.play < 100) continue;
      const key = idToKey(c.id);
      if (!key) continue;
      entries.push({ id: key, tier: TIER_MAP[pd.stats.tier_data.tier]||"B", winRate: Math.round(pd.stats.win_rate*10000)/100, pickRate: Math.round(pd.stats.pick_rate*10000)/100, banRate: Math.round(pd.stats.ban_rate*10000)/100 });
    }
    entries.sort((a,b) => { const tr = Object.entries(TIER_MAP); const ra = tr.find(([,v])=>v===a.tier)?.[0]||"99"; const rb = tr.find(([,v])=>v===b.tier)?.[0]||"99"; return Number(ra)-Number(rb); });
    setCache(ck, entries, CACHE_TTL);
    return entries;
  } catch { return []; }
}

export async function fetchCounterList(enemyId: string, position: Position): Promise<CounterInfo[]> {
  const ck = `cl:${enemyId}:${position}`;
  const cached = getCache<CounterInfo[]>(ck);
  if (cached) return cached;
  try { const d = await fetchChampionDetail(enemyId, position); setCache(ck, d.counters, CACHE_TTL); return d.counters; } catch { return []; }
}

export async function fetchAllPositionCounters(enemyId: string, position: Position): Promise<CounterInfo[]> {
  const ck = `ac:${enemyId}:${position}`;
  const cached = getCache<CounterInfo[]>(ck);
  if (cached) return cached;
  try { const d = await fetchChampionDetail(enemyId, position); setCache(ck, d.counters, CACHE_TTL); return d.counters; } catch { return []; }
}
