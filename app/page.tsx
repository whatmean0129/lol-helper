"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PickOrder, Position } from "@/lib/types";
import PickOrderToggle from "@/components/PickOrderToggle";
import PositionSelector from "@/components/PositionSelector";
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-20">
      <section className="rise-in mx-auto max-w-2xl text-center">
        <p className="eyebrow mb-4">Rank smarter, climb faster</p>
        <h1 className="mb-5 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          让每一次 BP，<span className="text-gold">都有答案</span>
        </h1>
        <p className="mx-auto max-w-xl text-sm leading-7 text-foreground/55 sm:text-base">
          一键查克制关系、符文出装和版本强势英雄，把选择留给判断，不留给猜测。
        </p>
      </section>

      <section
        className="panel rise-in mx-auto mt-10 max-w-2xl rounded-3xl p-5 sm:mt-12 sm:p-8"
        style={{ animationDelay: "100ms" }}
      >
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">01</span>
          <div>
            <h2 className="font-semibold">选择你的位置</h2>
            <p className="text-xs text-foreground/45">定位对线环境，获取更准确的推荐</p>
          </div>
        </div>
        <PositionSelector selected={position} onChange={setPosition} />

        {position && (
          <div className="mt-8 border-t border-card/70 pt-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">02</span>
              <div>
                <h2 className="font-semibold">确认选人顺序</h2>
                <p className="text-xs text-foreground/45">根据先后手给出不同的决策入口</p>
              </div>
            </div>
            <PickOrderToggle selected={pickOrder} onChange={setPickOrder} />
          </div>
        )}

        {position && pickOrder === "second" && (
          <div className="mt-8 border-t border-card/70 pt-7">
            <p className="mb-3 text-sm font-medium text-foreground/75">输入对手英雄</p>
            <SearchBar
              position={position}
              pickOrder={pickOrder}
              placeholder="输入中文名、英文名或常用外号…"
              autoFocus
            />
          </div>
        )}

        {position && pickOrder === "first" && (
          <div className="mt-8 border-t border-card/70 pt-7 text-center">
            <p className="text-sm text-foreground/40">正在为你打开当前版本的强势英雄榜…</p>
          </div>
        )}
      </section>

      {!position && (
        <div
          className="rise-in mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-3 text-center text-xs text-foreground/40"
          style={{ animationDelay: "180ms" }}
        >
          <div className="rounded-xl border border-card/60 bg-surface/40 px-3 py-4">克制推荐</div>
          <div className="rounded-xl border border-card/60 bg-surface/40 px-3 py-4">符文出装</div>
          <div className="rounded-xl border border-card/60 bg-surface/40 px-3 py-4">版本强度</div>
        </div>
      )}
    </div>
  );
}
