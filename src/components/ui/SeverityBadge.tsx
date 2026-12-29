import type { Severity } from "@/core/scoring/engine";

export const severityColor = (s: Severity) => `var(--sev-${s.toLowerCase()})`;

export function SeverityBadge({ severity, testId }: { severity: Severity; testId?: string }) {
  return (
    <span data-testid={testId} className="inline-block border px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider"
      style={{ color: severityColor(severity), borderColor: severityColor(severity) }}>
      {severity}
    </span>
  );
}
