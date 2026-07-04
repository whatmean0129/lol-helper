const BASE = "https://ddragon.leagueoflegends.com";

let cachedVersion: string | null = null;

export async function getLatestVersion(): Promise<string> {
  if (cachedVersion) return cachedVersion;
  const res = await fetch(`${BASE}/api/versions.json`);
  const versions: string[] = await res.json();
  cachedVersion = versions[0];
  return cachedVersion;
}

export async function getChampions(version?: string): Promise<Record<string, {
  id: string; key: string; name: string; title: string; tags: string[]; image: string;
}>> {
  const v = version || await getLatestVersion();
  const res = await fetch(`${BASE}/cdn/${v}/data/zh_CN/champion.json`);
  const json = await res.json();
  const data = json.data as Record<string, {
    id: string; key: string; name: string; title: string; tags: string[]; image: { full: string };
  }>;
  const result: Record<string, unknown> = {};
  for (const [id, champ] of Object.entries(data)) {
    result[id] = {
      id: champ.id,
      key: champ.key,
      name: champ.name,
      title: champ.title,
      tags: champ.tags,
      image: `${BASE}/cdn/${v}/img/champion/${champ.image.full}`,
    };
  }
  return result as Record<string, { id: string; key: string; name: string; title: string; tags: string[]; image: string; }>;
}

export function championImageUrl(championId: string, version?: string): string {
  const v = version || "latest";
  return `${BASE}/cdn/${v}/img/champion/${championId}.png`;
}

export function championSplashUrl(championName: string): string {
  return `${BASE}/cdn/img/champion/splash/${championName}_0.jpg`;
}

export function championLoadingUrl(championName: string): string {
  return `${BASE}/cdn/img/champion/loading/${championName}_0.jpg`;
}
