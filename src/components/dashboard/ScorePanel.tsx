import { SeverityBadge, severityColor } from "@/components/ui/SeverityBadge";
import { evaluateImpact } from "@/core/scoring/engine";
import type { Assessment } from "@/core/validation/schema";
import { scoresOf } from "@/lib/report/model";

/** Impact and Attack Feasibility side by side; never combined. */
export function ScorePanel({ assessment, prefix }: { assessment: Assessment; prefix: "live" | "result" }) {
  const impact = evaluateImpact(scoresOf(assessment));
  const af = assessment.dimensions.AF.score;
  return (
    <div className="grid grid-cols-2 gap-px border border-line bg-line">
      <div className="bg-panel p-4">
        <p className="eyebrow">Impact Score</p>
        {impact.status === "complete" ? (
          <>
            <p className={`mt-1 whitespace-nowrap font-mono font-bold ${prefix === "live" ? "text-3xl" : "text-4xl"}`} style={{ color: severityColor(impact.severity) }}>
              <span data-testid={`${prefix}-impact`}>{impact.score}</span><span className={`text-muted ${prefix === "live" ? "text-xs" : "text-base"}`}> /100</span>
            </p>
            <SeverityBadge severity={impact.severity} testId={`${prefix}-severity`} />
          </>
        ) : (
          <>
            <p className="mt-1 font-mono text-2xl font-bold" data-testid={`${prefix}-impact`}>{impact.min}–{impact.max}</p>
            <p className="text-xs text-muted" data-testid={`${prefix}-severity`}>Possible range. Unknown: {impact.missing.join(", ")}</p>
          </>
        )}
      </div>
      <div className="bg-panel p-4">
        <p className="eyebrow">Attack Feasibility</p>
        <p className="mt-1 font-mono text-4xl font-bold text-af">
          <span data-testid={`${prefix}-af`}>{af ?? "?"}</span><span className="text-base text-muted"> /4</span>
        </p>
        <p className="text-xs text-muted">Separate score</p>
      </div>
    </div>
  );
}
