/**
 * Browser persistence. The working draft lives in sessionStorage (gone when the
 * tab closes); localStorage is written only when the user presses Save.
 */
import { parseAssessment, serializeAssessment } from "@/core/validation/io";
import type { Assessment } from "@/core/validation/schema";

const SAVED = "rvsf.saved.v1";
const DRAFT = "rvsf.draft.v1";

function readList(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(SAVED) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch { return []; }
}

export function listSaved(): Assessment[] {
  return readList().flatMap((text) => {
    const r = parseAssessment(text);
    return r.ok ? [r.assessment] : [];
  });
}

function write(list: Assessment[]): boolean {
  try {
    localStorage.setItem(SAVED, JSON.stringify(list.map(serializeAssessment)));
    return true;
  } catch { return false; }
}

export const saveAssessment = (a: Assessment) => write([a, ...listSaved().filter((x) => x.id !== a.id)]);
export const deleteAssessment = (id: string) => write(listSaved().filter((x) => x.id !== id));
export function deleteAll() { try { localStorage.removeItem(SAVED); } catch { /* unavailable */ } }

export interface Draft { assessment: Assessment; step: number; dirty: boolean }

export function readDraft(): Draft | null {
  try {
    const v = JSON.parse(sessionStorage.getItem(DRAFT) ?? "null");
    if (!v) return null;
    const r = parseAssessment(v.assessment);
    return r.ok ? { assessment: r.assessment, step: Number(v.step) || 0, dirty: Boolean(v.dirty) } : null;
  } catch { return null; }
}

export function writeDraft(d: Draft) {
  try {
    sessionStorage.setItem(DRAFT, JSON.stringify({ assessment: serializeAssessment(d.assessment), step: d.step, dirty: d.dirty }));
  } catch { /* storage unavailable: the draft simply is not retained */ }
}
