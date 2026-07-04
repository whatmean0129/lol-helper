"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchResult } from "@/lib/types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSearch = async (value: string) => {
    setQuery(value);
    if (value.trim().length < 1) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
      const data = await res.json();
      setResults(data);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <h2 className="mb-2 text-xl font-bold text-foreground">英雄搜索</h2>
        <p className="text-sm text-foreground/40">
          支持中文名、外号、简称、英文名搜索
        </p>
      </div>

      <div className="relative mb-8">
        <svg
          className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/30"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="搜索英雄……"
          autoFocus
          className="w-full rounded-xl border border-card bg-surface-hover py-4 pl-12 pr-4 text-base text-foreground placeholder:text-foreground/25 outline-none transition-all focus:border-primary/50 focus:bg-surface"
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {results.map((champ) => (
          <button
            key={champ.id}
            onClick={() => router.push(`/champion/${champ.id}`)}
            className="flex flex-col items-center gap-2 rounded-xl border border-card bg-surface p-4 transition-all hover:border-primary/30 hover:bg-surface-hover hover:shadow-lg hover:shadow-primary/5"
          >
            {champ.image && (
              <div className="h-16 w-16 overflow-hidden rounded-xl border-2 border-card">
                <img src={champ.image} alt={champ.name} className="h-full w-full object-cover" />
              </div>
            )}
            <div className="text-center">
              <div className="text-sm font-semibold text-foreground">{champ.name}</div>
              <div className="text-[11px] text-foreground/35">{champ.title}</div>
            </div>
          </button>
        ))}
      </div>

      {query && !loading && results.length === 0 && (
        <div className="mt-12 text-center text-sm text-foreground/30">
          未找到匹配的英雄
        </div>
      )}
    </div>
  );
}
