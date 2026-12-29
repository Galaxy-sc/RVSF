import type { Metadata } from "next";
import Link from "next/link";
import { SCENARIOS } from "@/data/scenarios";

export const metadata: Metadata = { title: "Examples" };

export default function Page() {
  return (
    <div className="wrap max-w-3xl space-y-4 py-10">
      <h1 className="h1">Examples</h1>
      <p className="text-muted">Illustrative scenarios, not real products.</p>
      {SCENARIOS.map((s) => (
        <section key={s.title} className="panel">
          <h2 className="h2">{s.title}</h2>
          <p className="text-sm">Risk: <b>{s.risk}</b>. {s.why}</p>
          <Link className="text-sm text-accent underline" href={{ pathname: "/calculator", query: { v: s.vector } }}>Open in calculator</Link>
        </section>
      ))}
    </div>
  );
}
