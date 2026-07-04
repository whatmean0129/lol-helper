"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SearchResult, Position } from "@/lib/types";

interface SearchBarProps {
  position: Position;
  pickOrder: "first" | "second";
  placeholder?: string;
  autoFocus?: boolean;
}

export default function SearchBar({ position, pickOrder, placeholder, autoFocus }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  function handleChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.trim().length < 1) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(value)}`);
        const data = await res.json();
        setResults(data);
        setShowDropdown(data.length > 0);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
  }

  function handleSelect(championId: string) {
    setShowDropdown(false);
    setQuery("");
    setResults([]);
    if (pickOrder === "first") {
      router.push(`/champion/${championId}?position=${position}`);
    } else {
      router.push(`/counter?enemy=${championId}&position=${position}`);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (results.length > 0) {
      handleSelect(results[0].id);
    }
  }

  const positionLabels: Record<Position, string> = {
    top: "上单",
    jungle: "打野",
    mid: "中单",
    adc: "ADC",
    support: "辅助",
  };

  return (
    <div ref={ref} className="relative w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <svg
            className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-foreground/30"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            onFocus={() => results.length > 0 && setShowDropdown(true)}
            placeholder={placeholder || `搜索${pickOrder === "first" ? "本方" : "对手"}英雄（支持中文名/外号/缩写）……`}
            className="w-full rounded-xl border border-card bg-surface-hover py-4 pl-12 pr-4 text-base text-foreground placeholder:text-foreground/25 outline-none transition-all focus:border-primary/50 focus:bg-surface focus:shadow-lg focus:shadow-primary/5"
          />
          {loading && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          )}
        </div>
      </form>

      {showDropdown && (
        <div className="absolute mt-2 w-full rounded-xl border border-card bg-surface shadow-2xl overflow-hidden z-50">
          {results.map((champ) => (
            <button
              key={champ.id}
              onClick={() => handleSelect(champ.id)}
              className="flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover text-left"
            >
              {champ.image && (
                <img
                  src={champ.image}
                  alt={champ.name}
                  className="h-10 w-10 rounded-lg border border-card"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-foreground truncate">{champ.name}</div>
                <div className="text-xs text-foreground/40 truncate">{champ.title}</div>
              </div>
              <div className="flex items-center gap-1">
                {champ.positionTags.map((pos) => (
                  <span
                    key={pos}
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      pos === position
                        ? "bg-primary/20 text-primary"
                        : "bg-foreground/5 text-foreground/30"
                    }`}
                  >
                    {positionLabels[pos]}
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
