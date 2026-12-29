"use client";
import { DIMENSIONS } from "@/core/scoring/scales";
import type { DimensionId, MaybeScore } from "@/core/types/assessment";
import { TextArea } from "@/components/ui/fields";

export function DimensionPicker({ id, score, justification, onScore, onJustification }: {
  id: DimensionId; score: MaybeScore; justification: string;
  onScore: (s: MaybeScore) => void; onJustification: (v: string) => void;
}) {
  const d = DIMENSIONS[id];
  const options = [...d.levels, { score: null, label: "Unknown / not assessed", description: "Leave unscored. It is not counted as zero." }];
  return (
    <div className="space-y-4">
      <p className="border-l-2 border-accent pl-3 text-sm">{d.caution}</p>
      <fieldset>
        <legend className="label">{d.question}</legend>
        <div className="space-y-1.5">
          {options.map((o) => (
            <label key={String(o.score)} className={`flex cursor-pointer gap-3 border p-3 ${score === o.score ? "border-accent bg-raise" : "border-line"}`}>
              <input type="radio" name={id} className="mt-1 accent-[var(--color-accent)]" checked={score === o.score} onChange={() => onScore(o.score)} />
              <span className="w-4 shrink-0 font-mono font-bold">{o.score ?? "?"}</span>
              <span className="text-sm"><span className="font-medium">{o.label}</span><span className="block text-muted">{o.description}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <details className="text-sm">
        <summary className="cursor-pointer text-muted">What to consider</summary>
        <ul className="mt-2 grid list-disc grid-cols-1 pl-5 sm:grid-cols-2">{d.considerations.map((c) => <li key={c}>{c}</li>)}</ul>
      </details>
      <TextArea label={`Justification for ${d.name} (optional)`} value={justification} onChange={onJustification}
        placeholder="Why this level? What was demonstrated, and what is assumed?" />
    </div>
  );
}
