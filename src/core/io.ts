/** Portable formats. Nothing here throws on bad input: parsers return null. */
import { assess, AXES, PATHS, QUESTIONS, type Values } from "./cps";

export const VERSION = "0.5";
export const HAZARDS = ["Blades or sharp parts", "Electricity", "Heat or fire", "Pressure", "Chemicals", "Radiation or drug delivery", "Falling or flying"];
export const NOTES = {
  evidence: "Evidence references and search context (where, when, what was found)",
  impact: "Justification of impact levels",
  barrier: "Justification of verified barriers",
  warning: "Justification of evidence warning",
} as const;
export type Notes = Partial<Record<keyof typeof NOTES, string>>;

const ATTACK = ["AV", "AC", "AT", "PR", "UI", "EV", "EX"];
const FAILURE = ["FT", "TR"];
const KEYS = ["T", ...Object.keys(QUESTIONS), ...AXES, ...AXES.map((a) => `${a}p`), "W", "V", "HZ"];

function valid(key: string, value: string): boolean {
  if (key === "T") return value === "A" || value === "F";
  if (key === "W" || key === "V") return /^\d{1,7}(\.\d{1,4})?$/.test(value);
  if (key === "HZ") {
    const items = value.split(",");
    return new Set(items).size === items.length && items.every((i) => HAZARDS.includes(i));
  }
  if ((AXES as readonly string[]).includes(key)) return /^[0-4]$/.test(value);
  if (/^[HPEO]p$/.test(key)) return PATHS.some((p) => p[0] === value);
  return Object.hasOwn(QUESTIONS, key) && QUESTIONS[key]!.options.some((o) => o[0] === value);
}

/** Unknown answers and fields that do not apply are left out. */
export function toVector(v: Values): string {
  const skip = v.T === "F" ? ATTACK : FAILURE;
  const keys = KEYS.filter((k) => v[k] && valid(k, v[k]!) && !skip.includes(k) && !(k.endsWith("p") && v[k[0]!] === "0"));
  return [`CPS:${VERSION}`, ...keys.map((k) => `${k}:${v[k]}`)].join("/");
}

/** Strict: wrong version, unknown key, bad value or duplicate key rejects the whole vector. */
export function parseVector(text: string): Values | null {
  const [head, ...parts] = text.split("/");
  if (head !== `CPS:${VERSION}` || text.length > 1000) return null;
  const out: Values = {};
  for (const part of parts) {
    const [key = "", value, ...rest] = part.split(":");
    if (value === undefined || rest.length || !KEYS.includes(key) || Object.hasOwn(out, key) || !valid(key, value)) return null;
    out[key] = value;
  }
  // Cross-field rules: these combinations are never produced by toVector.
  const foreign = out.T === "F" ? ATTACK : FAILURE;
  if (foreign.some((k) => k in out) || AXES.some((a) => out[a] === "0" && `${a}p` in out)) return null;
  return out.T ? out : null;
}

export function toJson(values: Values, notes: Notes): string {
  const { exploitability, event, impact, risk } = assess(values);
  return JSON.stringify({ format: "cpsf-assessment", version: VERSION, vector: toVector(values), notes,
    results: { exploitability: exploitability?.label ?? null, event: event.label, impact: impact.label, risk: risk.label } }, null, 2);
}

/** Stored results are ignored and recomputed from the vector. */
export function fromJson(text: string): { values: Values; notes: Notes } | null {
  try {
    const data = JSON.parse(text);
    if (data?.format !== "cpsf-assessment" || data.version !== VERSION || typeof data.vector !== "string") return null;
    const values = parseVector(data.vector);
    const notes: Notes = {};
    for (const key of Object.keys(NOTES) as (keyof Notes)[]) {
      const note = data.notes?.[key];
      if (note !== undefined && typeof note !== "string") return null;
      if (note) notes[key] = note;
    }
    return values ? { values, notes } : null;
  } catch {
    return null;
  }
}

/** Missing records. They never change a result. */
export function recordGaps(v: Values, n: Notes): string[] {
  const gaps: string[] = [];
  if (v.T !== "F" ? v.EV : v.TR) if (!n.evidence?.trim()) gaps.push("No evidence reference or search context recorded.");
  if (AXES.some((a) => Number(v[a]) > 0) && !n.impact?.trim()) gaps.push("Impact levels are not justified.");
  if (AXES.some((a) => v[a] !== "0" && v[`${a}p`] === "B") && !n.barrier?.trim()) gaps.push("A verified barrier is selected without justification.");
  return gaps;
}
