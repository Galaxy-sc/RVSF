import { SeverityBadge } from "@/components/ui/SeverityBadge";
import { CONFIDENCE_DEFINITIONS } from "@/core/scoring/scales";
import { SEVERITY_BANDS } from "@/core/scoring/engine";
import type { Assessment } from "@/core/validation/schema";
import { buildReport, DISCLAIMER, factorRows, pathwayRows, profileRows } from "@/lib/report/model";
import { Radar } from "./Radar";
import { ScorePanel } from "./ScorePanel";

const safeHref = (v: string) => (/^https?:\/\/\S+$/i.test(v.trim()) ? v.trim() : null);

function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="border-b border-line pb-1.5">
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="whitespace-pre-wrap break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Results({ assessment: a, onEdit }: { assessment: Assessment; onEdit?: (step: number) => void }) {
  const report = buildReport(a);
  const stepFor = { AF: 1, CI: 2, PI: 4, OI: 5, SD: 6 } as const;
  const scores = Object.fromEntries(report.dimensions.map((d) => [d.id, d.score])) as Parameters<typeof Radar>[0]["scores"];

  return (
    <section aria-labelledby="results-title" className="space-y-4">
      <div>
        <p className="eyebrow">Result · methodology {a.methodologyVersion} · experimental</p>
        <h2 id="results-title" className="h2 mt-1 break-words">{a.vulnerability.title || "Untitled vulnerability"}</h2>
        <p className="text-sm text-muted">{[a.vulnerability.identifier, a.robot.manufacturer, a.robot.model, a.robot.category].filter(Boolean).join(" · ")}</p>
      </div>

      {report.missing.required.length > 0 && (
        <p className="border border-accent p-3 text-sm" role="status"><strong>Incomplete assessment.</strong> Missing: {report.missing.required.join(", ")}.</p>
      )}

      <ScorePanel assessment={a} prefix="result" />
      <p className="text-sm">{report.drivers}</p>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="panel"><Radar scores={scores} /></div>
        <div className="panel space-y-4">
          <h3 className="font-semibold">Dimension scores and reasons</h3>
          {report.dimensions.map((d) => (
            <div key={d.id} className={d.id === "AF" ? "border-b border-line pb-4" : ""}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm font-medium"><span className="mr-2 font-mono text-muted">{d.id}</span>{d.name}: <span data-testid={`result-${d.id}`}>{d.score ?? "?"}</span> · {d.label}</p>
                {onEdit && <button type="button" className="link no-print cursor-pointer text-xs" onClick={() => onEdit(stepFor[d.id])}>Edit {d.id}</button>}
              </div>
              <div className="mt-1.5 flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className="h-1.5 flex-1 border"
                    style={{ borderColor: "var(--color-line)", background: n <= (d.score ?? 0) ? `var(--color-${d.id === "AF" ? "af" : "accent"})` : "transparent", printColorAdjust: "exact" }} />
                ))}
              </div>
              <p className="mt-1 text-xs text-muted">{d.meaning}</p>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm">{d.justification || <em className="text-muted">No justification provided.</em>}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="panel">
        <h3 className="mb-2 font-semibold">Impact Score breakdown</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-xs text-muted"><tr><th>Dimension</th><th>Score</th><th>Weight</th><th className="text-right">Points</th></tr></thead>
          <tbody className="font-mono">
            {report.contributions.map((c) => (
              <tr key={c.id} className="border-t border-line"><td>{c.id}</td><td>{c.score ?? "?"}</td><td>{c.weight.toFixed(2)}</td><td className="text-right">{c.points ?? "?"}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
          {SEVERITY_BANDS.map((b) => <span key={b.severity}><SeverityBadge severity={b.severity} /> {b.range}</span>)}
        </p>
      </div>

      {report.findings.length > 0 && (
        <div className="panel">
          <h3 className="mb-2 font-semibold">Consistency checks</h3>
          <ul className="space-y-1.5 text-sm">
            {report.findings.map((f) => <li key={f.code}><span className={`mr-2 font-mono text-xs uppercase ${f.level === "warning" ? "text-accent" : "text-muted"}`}>{f.level}</span>{f.message}</li>)}
          </ul>
        </div>
      )}
      {report.missing.recommended.length > 0 && <p className="text-xs text-muted">Recommended but not recorded: {report.missing.recommended.join("; ")}.</p>}

      <div className="panel"><h3 className="mb-3 font-semibold">Exploitation path and reachability</h3><Rows rows={pathwayRows(a)} /></div>
      <div className="panel"><h3 className="mb-3 font-semibold">Attack feasibility factors</h3><Rows rows={factorRows(a)} /></div>
      <div className="panel"><h3 className="mb-3 font-semibold">Robot context profile</h3><Rows rows={profileRows(a)} /></div>

      <div className="panel space-y-3 text-sm">
        <div>
          <h3 className="font-semibold">Confidence: <span data-testid="result-confidence">{a.confidence.level ?? "Not set"}</span></h3>
          {a.confidence.level && <p className="text-muted">{CONFIDENCE_DEFINITIONS[a.confidence.level]}</p>}
          {a.confidence.rationale && <p className="whitespace-pre-wrap">{a.confidence.rationale}</p>}
        </div>
        <div>
          <h3 className="font-semibold">Evidence references</h3>
          {a.evidence.length === 0 ? <p className="text-muted">None recorded.</p> : (
            <ol className="list-decimal space-y-1 pl-5">
              {a.evidence.map((e) => (
                <li key={e.id} className="break-words">
                  <span className="text-muted">[{e.type}] </span>
                  {safeHref(e.reference) ? <a className="link" href={safeHref(e.reference)!} target="_blank" rel="noopener noreferrer nofollow">{e.reference}</a> : e.reference || <em>no reference</em>}
                  {e.notes && <span className="whitespace-pre-wrap"> — {e.notes}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div><h3 className="font-semibold">Assumptions</h3><p className="whitespace-pre-wrap break-words">{a.assumptions || "None recorded."}</p></div>
        <div><h3 className="font-semibold">Limitations</h3><p className="whitespace-pre-wrap break-words">{a.limitations || "None recorded."}</p></div>
        <p className="border-t border-line pt-3 text-xs text-muted">{DISCLAIMER}</p>
      </div>
    </section>
  );
}
