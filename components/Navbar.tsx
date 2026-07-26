"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/search", label: "英雄搜索" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-card/80 bg-background/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
        <Link href="/" className="mr-4 flex items-center gap-2 text-base font-bold tracking-tight text-gold sm:mr-8 sm:text-lg">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-primary/35 bg-primary/10 text-sm">✦</span>
          <span>峡谷排位助手</span>
        </Link>
        <nav className="flex gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                pathname === link.href
                  ? "bg-surface-hover text-primary"
                  : "text-foreground/60 hover:bg-surface hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto hidden items-center gap-2 text-xs text-foreground/40 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]" />
          <span>排位数据 · 实时查询</span>
        </div>
      </div>
    </header>
  );
}
