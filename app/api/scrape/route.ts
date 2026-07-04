import { NextRequest, NextResponse } from "next/server";
import { fetchChampionDetail, fetchTierList, fetchCounterList } from "@/lib/opgg";

export async function POST(request: NextRequest) {
  const key = request.nextUrl.searchParams.get("key");
  if (key !== process.env.SCRAPE_KEY) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Trigger cache refresh by fetching fresh data
    const positions = ["top", "jungle", "mid", "adc", "support"] as const;
    for (const pos of positions) {
      await fetchTierList(pos);
    }
    return NextResponse.json({ success: true, message: "Data refresh triggered" });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
