import type { Metadata } from "next";
import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { evaluateImpact } from "@/core/scoring/engine";
import { DIMENSION_IDS } from "@/core/types/assessment";
import { EXAMPLES } from "@/data/examples";
import { scoresOf } from "@/lib/report/model";

export const metadata: Metadata = { title: "Examples" };

export default function Page() {
  return (
    <div className="wrap max-w-4xl py-10">
      <h1 className="h1">Example assessments</h1>
      <p className="mt-3 text-muted">Fictional robots and findings that illustrate the method. They are not validated benchmarks. Open one in the calculator to edit it.</p>
      <div className="mt-6 space-y-4">
        {EXAMPLES.map(({ id, name, summary, assessment }) => {
          const r = evaluateImpact(scoresOf(assessment));
          return (
            <article key={id} className="panel" data-testid={`example-${id}`}>
              <p className="eyebrow">{assessment.robot.category}</p>
              <h2 className="h2 mt-1">{name}</h2>
              <p className="mt-1 text-sm text-muted">{summary}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-sm">
                {DIMENSION_IDS.map((d) => <span key={d} className={d === "AF" ? "text-af" : ""}>{d} {assessment.dimensions[d].score}</span>)}
                {r.status === "complete" && <span className="flex items-center gap-2">Impact {r.score} <SeverityBadge severity={r.severity} /></span>}
              </div>
              {/* A full navigation so the calculator always reads the query. */}
              <a href={`/calculator?example=${id}`} className="btn mt-4">Open in calculator</a>
            </article>
          );
        })}
      </div>
    </div>
  );
}
