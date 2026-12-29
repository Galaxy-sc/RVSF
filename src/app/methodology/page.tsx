import type { Metadata } from "next";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { impactScore, SEVERITY_BANDS, WEIGHTS } from "@/core/scoring/engine";
import { CONFIDENCE_DEFINITIONS, DIMENSIONS } from "@/core/scoring/scales";
import { DIMENSION_IDS, IMPACT_DIMENSION_IDS } from "@/core/types/assessment";

export const metadata: Metadata = { title: "Methodology" };

const RULES = [
  "Score the demonstrated or credible exploitation path, not the most frightening thing the robot could do.",
  "Software compromise does not imply actuator control. Show the path to the component that moves.",
  "Robot category and size never set a score by themselves. They inform what is credible.",
  "Do not assign fleet-wide impact without a credible propagation path.",
  "Treat a protection as independent only if it still works when the compromised software is hostile.",
  "Unknown is not zero. Unscored dimensions produce a range instead of a score.",
  "Confidence describes the evidence and never changes a score.",
];

const PROPERTIES: [string, Parameters<typeof impactScore>[0]][] = [
  ["Full digital compromise and nothing else", { CI: 4, PI: 0, OI: 0, SD: 0 }],
  ["Critical physical harm and nothing else", { CI: 0, PI: 4, OI: 0, SD: 0 }],
  ["Critical physical harm with safety protections defeated", { CI: 0, PI: 4, OI: 0, SD: 4 }],
  ["Full compromise and operational failure, no physical or safety effect", { CI: 4, PI: 0, OI: 4, SD: 0 }],
];

export default function Page() {
  return (
    <div className="wrap max-w-4xl py-10">
      <p className="eyebrow">Version 0.1.0 · provisional and experimental</p>
      <h1 className="h1 mt-2">Methodology</h1>
      <p className="mt-3 text-muted">The weights and boundaries below are a starting proposal for discussion and testing. They are not a validated industry standard.</p>

      <h2 className="h2 mt-10">Assessment rules</h2>
      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm">{RULES.map((r) => <li key={r}>{r}</li>)}</ol>

      <h2 className="h2 mt-10">Scoring dimensions</h2>
      {DIMENSION_IDS.map((id) => (
        <section key={id} className="panel mt-4">
          <h3 className="font-semibold"><span className={`mr-2 font-mono ${id === "AF" ? "text-af" : "text-accent"}`}>{id}</span>{DIMENSIONS[id].name}</h3>
          <table className="mt-3 w-full text-sm">
            <tbody>{DIMENSIONS[id].levels.map((l) => (
              <tr key={l.score} className="border-t border-line align-top"><td className="w-8 py-1.5 font-mono">{l.score}</td><td className="w-28 py-1.5 pr-3 font-medium sm:w-40">{l.label}</td><td className="py-1.5 text-muted">{l.description}</td></tr>
            ))}</tbody>
          </table>
          <p className="hint">Consider: {DIMENSIONS[id].considerations.join(", ").toLowerCase()}.</p>
          <p className="mt-1 text-sm">{DIMENSIONS[id].caution}</p>
        </section>
      ))}

      <h2 className="h2 mt-10">Calculation</h2>
      <p className="panel mt-3 overflow-x-auto font-mono text-sm">I = 25 × ({IMPACT_DIMENSION_IDS.map((id) => `${WEIGHTS[id].toFixed(2)} × ${id}`).join(" + ")})</p>
      <p className="mt-3 text-sm">The result runs from 0 to 100 in steps of 1.25. Attack Feasibility is not an input.</p>

      <h2 className="h2 mt-10">Severity classification</h2>
      <table className="mt-3 w-full text-sm">
        <tbody>{SEVERITY_BANDS.map((b) => <tr key={b.severity} className="border-t border-line"><td className="py-2"><SeverityBadge severity={b.severity} /></td><td className="py-2 font-mono">{b.range}</td></tr>)}</tbody>
      </table>
      <p className="hint">Bands are half-open, so fractional scores such as 38.75 or 58.75 have exactly one band.</p>

      <h2 className="h2 mt-10">Properties of the weighted sum to keep in mind</h2>
      <p className="mt-2 text-sm">A weighted sum lets a low dimension offset a high one. Read the dimension scores alongside the band.</p>
      <table className="mt-3 w-full text-sm">
        <tbody>{PROPERTIES.map(([label, input]) => <tr key={label} className="border-t border-line"><td className="py-2 pr-3">{label}</td><td className="py-2 text-right font-mono">{impactScore(input)}</td></tr>)}</tbody>
      </table>

      <h2 className="h2 mt-10">Confidence</h2>
      <dl className="mt-3 space-y-2 text-sm">{Object.entries(CONFIDENCE_DEFINITIONS).map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline text-muted">{v}</dd></div>)}</dl>
    </div>
  );
}
