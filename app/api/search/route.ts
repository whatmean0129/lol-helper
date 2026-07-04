import { NextRequest, NextResponse } from "next/server";
import { searchChampions } from "@/lib/search";
import { getChampions } from "@/lib/ddragon";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") || "";
  if (q.trim().length < 1) {
    return NextResponse.json([]);
  }

  try {
    const champions = await getChampions();
    const results = searchChampions(q, champions, 10);
    return NextResponse.json(results);
  } catch {
    const results = searchChampions(q, undefined, 10);
    return NextResponse.json(results);
  }
}
