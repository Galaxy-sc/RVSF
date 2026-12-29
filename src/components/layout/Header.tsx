"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";

const NAV = [
  ["/calculator", "Calculator"], ["/methodology", "Methodology"], ["/documentation", "Documentation"],
  ["/examples", "Examples"], ["/about", "About"],
] as const;

export function Header() {
  const path = usePathname();
  return (
    <header className="no-print border-b border-line bg-panel">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
        <Link href="/" className="flex items-center gap-2.5" aria-label="RVSF home">
          <Logo />
          <span className="font-mono text-lg font-bold tracking-[0.2em]">RVSF</span>
          <span className="border border-line px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">v0.1 experimental</span>
        </Link>
        <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {NAV.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
              className={path === href ? "border-b-2 border-accent pb-1" : "pb-1 text-muted hover:text-ink"}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
