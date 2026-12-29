import { assess, AXIS, AXES, LEVELS, PATHS, QUESTIONS, warnings, type Values } from "@/core/cps";
import { NOTES, recordGaps, toVector, VERSION, type Notes } from "@/core/io";

/** The built-in PDF fonts cover Latin text only. */
export const pdfSafe = (notes: Notes) => Object.values(notes).every((n) => /^[\t\n\r\x20-\x7e\u00a0-\u00ff]*$/.test(n));

export function reportLines(v: Values, notes: Notes): string[] {
  const r = assess(v);
  const answers = toVector(v).split("/").slice(1).map((part) => {
    const [key = "", value = ""] = part.split(":");
    const axis = AXIS[key as keyof typeof AXIS];
    const q = QUESTIONS[key];
    const options = axis?.options ?? q?.options ?? (key.endsWith("p") ? PATHS : []);
    const label = axis?.name ?? q?.label ?? (key.endsWith("p") ? `Path to ${AXIS[key[0] as keyof typeof AXIS].name.toLowerCase()} harm` : ({ T: "Cause", W: "Mass, kg", V: "Speed, m/s", HZ: "Hazards" } as Record<string, string>)[key]);
    return `${label}: ${key === "T" ? (value === "A" ? "Attack" : "Non-malicious failure") : options.find((o) => o[0] === value)?.[1] ?? value}`;
  });
  return [
    `CPSF ${VERSION} assessment (experimental, not validated)`,
    `Exploitability: ${r.exploitability?.label ?? "Not applicable"}`,
    `Physical Impact (0 to 4): ${r.impact.label}`,
    `Risk: ${r.risk.label}`,
    `Event likelihood: ${r.event.label}`,
    ...AXES.map((id, i) => { const a = r.axes[i]!; return `${AXIS[id].name}: impact ${a.lo === a.hi ? a.hi : `${a.lo} to ${a.hi}`}, risk ${a.min === a.max ? LEVELS[a.max] : `${LEVELS[a.min]} to ${LEVELS[a.max]}`}`; }),
    "", "Answers (anything not listed is unknown or not applicable)", ...answers,
    "", ...Object.entries(NOTES).map(([k, label]) => `${label}: ${notes[k as keyof Notes]?.trim() || "not recorded"}`),
    ...[...warnings(v), ...recordGaps(v, notes)].map((w) => `Warning: ${w}`),
    "", toVector(v),
  ];
}

export async function downloadPdf(v: Values, notes: Notes) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  doc.setFontSize(10);
  let y = 15;
  for (const line of reportLines(v, notes).flatMap((l) => doc.splitTextToSize(l, 180) as string[])) {
    if (y > 282) { doc.addPage(); y = 15; }
    doc.text(line, 15, y);
    y += 5;
  }
  doc.save("cpsf-report.pdf");
}

const KEY = "cpsf.saved.v1";
export interface Saved { at: string; json: string }

/** Throws when storage is blocked or damaged, so that nothing is overwritten. */
export function loadSaved(): Saved[] {
  const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
  if (!Array.isArray(list) || !list.every((s) => typeof s?.at === "string" && typeof s?.json === "string")) throw new Error("damaged");
  return list;
}
export const storeSaved = (list: Saved[]) => localStorage.setItem(KEY, JSON.stringify(list));
