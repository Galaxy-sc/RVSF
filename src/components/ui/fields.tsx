"use client";
import { useId } from "react";
import { LIMITS } from "@/core/validation/schema";

export const humanize = (v: string) => (v.charAt(0).toUpperCase() + v.slice(1)).replace(/-/g, " ");

interface Base { label: React.ReactNode; hint?: React.ReactNode }

export function TextField({ label, hint, value, onChange, placeholder }: Base & { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} className="input" value={value} maxLength={LIMITS.short} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function TextArea({ label, hint, value, onChange, placeholder, rows = 3 }: Base & { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <textarea id={id} className="input" rows={rows} value={value} maxLength={LIMITS.long} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function Select<T extends string>({ label, hint, value, options, onChange }: Base & { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  const id = useId();
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o} value={o}>{o === "unknown" ? "Unknown / not verified" : humanize(o)}</option>)}
      </select>
      {hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export function CheckGroup<T extends string>({ legend, options, selected, onChange }: { legend: string; options: readonly T[]; selected: T[]; onChange: (v: T[]) => void }) {
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {options.map((o) => (
          <label key={o} className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-[var(--color-accent)]" checked={selected.includes(o)}
              onChange={(e) => onChange(options.filter((x) => (x === o ? e.target.checked : selected.includes(x))))} />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
