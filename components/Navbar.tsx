"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "首页" },
  { href: "/search", label: "搜索" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-card bg-background/80 backdrop-blur-lg">
      <div className="mx-auto flex h-14 max-w-7xl items-center px-6">
        <Link href="/" className="mr-8 flex items-center gap-2 text-lg font-bold text-gold">
          <span className="text-xl">⚔</span>
          LOL排位助手
        </Link>
        <nav className="flex gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                pathname === link.href
                  ? "bg-surface-hover text-primary"
                  : "text-foreground/60 hover:text-foreground hover:bg-surface"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2 text-xs text-foreground/40">
          <span>数据仅供参考 · 排位模式</span>
        </div>
      </div>
    </header>
  );
}
