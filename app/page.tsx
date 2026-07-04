"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Position, PickOrder } from "@/lib/types";
import PositionSelector from "@/components/PositionSelector";
import PickOrderToggle from "@/components/PickOrderToggle";
import SearchBar from "@/components/SearchBar";

export default function Home() {
  const [position, setPosition] = useState<Position | null>(null);
  const [pickOrder, setPickOrder] = useState<PickOrder>("second");
  const router = useRouter();

  useEffect(() => {
    if (position && pickOrder === "first") {
      router.replace(`/champions?pos=${position}&order=first`);
    }
  }, [position, pickOrder, router]);

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-12 text-center">
        <h1 className="mb-3 text-3xl font-bold tracking-tight">
          英雄联盟<span className="text-gold">排位助手</span>
        </h1>
        <p className="text-foreground/45">
          BP 阶段快速查克制、符文出装、组合推荐
        </p>
      </div>

      <div className="space-y-8">
        <div>
          <label className="mb-3 block text-sm font-medium text-foreground/50">
            你的位置
          </label>
          <PositionSelector selected={position} onChange={setPosition} />
        </div>

        {position && (
          <div>
            <label className="mb-3 block text-sm font-medium text-foreground/50">
              选人顺序
            </label>
            <PickOrderToggle selected={pickOrder} onChange={setPickOrder} />
          </div>
        )}

        {position && pickOrder === "second" && (
          <div className="pt-4">
            <SearchBar
              position={position}
              pickOrder={pickOrder}
              placeholder="输入对手英雄（支持中文名/外号/缩写）……"
              autoFocus
            />
          </div>
        )}

        {position && pickOrder === "first" && (
          <div className="pt-4 text-center">
            <p className="text-sm text-foreground/40">正在跳转到版本热门排行榜...</p>
          </div>
        )}
      </div>

      {!position && (
        <div className="mt-16 text-center text-sm text-foreground/25">
          请先选择你的位置开始
        </div>
      )}
    </div>
  );
}
