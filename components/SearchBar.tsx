"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Position, SearchResult } from "@/lib/types";

interface SearchBarProps {
  position: Position;
  pickOrder: "first" | "second";
  placeholder?: string;
  autoFocus?: boolean;
}

const positionLabels: Record<Position, string> = {
  top: "上单",
  jungle: "打野",
  mid: "中单",
  adc: "ADC",
  support: "辅助",
};

export default function SearchBar({ position, pickOrder, placeholder, autoFocus }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  function handleChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!value.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
        const data: SearchResult[] = await response.json();
        setResults(data);
        setShowDropdown(data.length > 0);
      } catch {
        setResults([]);
        setShowDropdown(false);
      } finally {
        setLoading(false);
      }
    }, 200);
  }

  function handleSelect(championId: string) {
    setShowDropdown(false);
    setQuery("");
    setResults([]);
    router.push(
      pickOrder === "first"
        ? `/champion/${championId}?position=${position}`
        : `/counter?enemy=${championId}&position=${position}`,
    );
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (results[0]) handleSelect(results[0].id);
  }

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-xl">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/30"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => handleChange(event.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder={placeholder || `搜索${pickOrder === "first" ? "己方" : "对手"}英雄（支持中文名、外号、缩写）…`}
            className="w-full rounded-xl border border-card bg-background/40 py-4 pl-12 pr-12 text-base text-foreground placeholder:text-foreground/25 outline-none transition-all focus:border-primary/60 focus:bg-surface focus:shadow-lg focus:shadow-primary/10"
          />
          {loading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2" aria-label="加载中">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </div>
      </form>

      {showDropdown && (
        <div className="absolute z-50 mt-2 w-full overflow-hidden rounded-xl border border-card bg-surface shadow-2xl shadow-black/35">
          {results.map((champion) => (
            <button
              key={champion.id}
              onClick={() => handleSelect(champion.id)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-hover"
            >
              {champion.image && (
                <img src={champion.image} alt={champion.name} className="h-10 w-10 rounded-lg border border-card" />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-foreground">{champion.name}</div>
                <div className="truncate text-xs text-foreground/40">{champion.title}</div>
              </div>
              <div className="flex items-center gap-1">
                {champion.positionTags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded px-1.5 py-0.5 text-[10px] ${
                      tag === position ? "bg-primary/20 text-primary" : "bg-foreground/5 text-foreground/30"
                    }`}
                  >
                    {positionLabels[tag]}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
