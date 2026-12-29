import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import { Markdown } from "@/lib/markdown";

export const metadata: Metadata = { title: "Documentation" };

/** docs/*.md is the single source; this page is rendered from it at build time. */
function load() {
  const dir = path.join(process.cwd(), "docs");
  return readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort().map((file) => {
    const source = readFileSync(path.join(dir, file), "utf8");
    return { id: file.replace(/^\d\d-|\.md$/g, ""), title: source.match(/^# (.*)/)?.[1] ?? file, source };
  });
}

export default function Page() {
  const docs = load();
  return (
    <div className="wrap grid gap-8 py-10 lg:grid-cols-[14rem_1fr]">
      <nav aria-label="Documentation sections" className="self-start lg:sticky lg:top-4">
        <p className="eyebrow mb-3">Documentation</p>
        <ul className="space-y-1.5 text-sm">{docs.map((d) => <li key={d.id}><a className="text-muted hover:text-ink" href={`#${d.id}`}>{d.title}</a></li>)}</ul>
      </nav>
      <div className="prose-doc min-w-0 max-w-3xl">
        {docs.map((d) => <section key={d.id} id={d.id}><Markdown source={d.source} /></section>)}
      </div>
    </div>
  );
}
