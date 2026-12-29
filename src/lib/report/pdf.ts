/** Client-side PDF report. Nothing is uploaded. */
import { jsPDF } from "jspdf";
import type { Assessment } from "@/core/validation/schema";
import { buildReport, DISCLAIMER, factorRows, impactText, pathwayRows, profileRows } from "./model";

// The built-in PDF fonts only cover WinAnsi.
const REPLACEMENTS: Record<string, string> = { "→": "->", "←": "<-", "≥": ">=", "≤": "<=", "−": "-" };
const NOT_WIN_ANSI = /[^\n\x20-\x7E\xA0-\xFF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]/gu;

export function toPdfText(value: string): { text: string; lossy: boolean } {
  let lossy = false;
  const text = value.replace(/\r\n?/g, "\n").replace(/\t/g, " ").replace(/[→←≥≤−]/g, (c) => REPLACEMENTS[c])
    .replace(NOT_WIN_ANSI, () => { lossy = true; return "?"; });
  return { text, lossy };
}

export function createPdf(a: Assessment): { doc: jsPDF; lossy: boolean } {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const report = buildReport(a);
  const M = 16, W = 210 - M * 2, BOTTOM = 280;
  let y = 18, lossy = false;

  const room = (height: number) => { if (y + height > BOTTOM) { doc.addPage(); y = 18; } };
  const write = (value: string, { size = 9.5, bold = false, gap = 1.2, color = 30 } = {}) => {
    const clean = toPdfText(value);
    lossy ||= clean.lossy;
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size).setTextColor(color);
    for (const line of doc.splitTextToSize(clean.text, W) as string[]) {
      room(0);
      doc.text(line, M, y);
      y += size * 0.45;
    }
    y += gap;
  };
  const heading = (t: string) => {
    room(22);
    y += 3;
    write(t, { size: 12, bold: true, gap: 0 });
    doc.setDrawColor(180).line(M, y - 2.5, M + W, y - 2.5);
    y += 3;
  };
  const rows = (list: [string, string][]) => list.forEach(([k, v]) => write(`${k}: ${v}`, { gap: 0.4 }));

  write("RVSF — Robotic Vulnerability Severity Framework", { size: 16, bold: true });
  write(`Assessment report · methodology ${a.methodologyVersion} · schema ${a.schemaVersion} · EXPERIMENTAL`, { color: 90 });
  write(DISCLAIMER, { size: 8, color: 90 });

  heading("Assessment information");
  const v = a.vulnerability;
  rows([
    ["Title", v.title || "Untitled"], ["Identifier", v.identifier || "None"], ["Component", v.component || "Unknown"],
    ["Assessor", v.assessor || "Not recorded"], ["Created", a.createdAt], ["Updated", a.updatedAt], ["Description", v.description || "Not recorded"],
  ]);

  heading("Results");
  write(`Impact Score: ${impactText(a)}`, { size: 13, bold: true });
  write(`Attack Feasibility: ${a.dimensions.AF.score ?? "Unknown"} / 4 (not part of the Impact Score)`, { size: 11, bold: true });
  write(report.drivers);
  write("I = 25 × (0.15×CI + 0.35×PI + 0.20×OI + 0.30×SD)", { color: 90 });

  heading("Scoring dimensions");
  for (const d of report.dimensions) {
    room(22);
    write(`${d.name} (${d.id}): ${d.score ?? "Unknown"}${d.score === null ? "" : " / 4"} — ${d.label}`, { bold: true, gap: 0.5 });
    for (let i = 0; i < 4; i++) {
      const shade = i < (d.score ?? 0) ? 60 : 225;
      doc.setFillColor(shade, shade, shade).rect(M + i * 9, y - 2.5, 8, 2, "F");
    }
    y += 3;
    write(d.meaning, { gap: 0.5 });
    write(`Justification: ${d.justification || "None provided."}`, { color: 70, gap: 2.5 });
  }
  heading("Attack feasibility factors"); rows(factorRows(a));
  heading("Exploitation path and reachability"); rows(pathwayRows(a));
  heading("Robot context profile"); rows(profileRows(a));

  heading("Confidence");
  write(`${a.confidence.level ?? "Not set"}${a.confidence.rationale ? ` — ${a.confidence.rationale}` : ""}`);
  heading("Evidence references");
  if (!a.evidence.length) write("None recorded.");
  a.evidence.forEach((e, i) => write(`${i + 1}. [${e.type}] ${e.reference || "(no reference)"}${e.notes ? ` — ${e.notes}` : ""}`));
  heading("Assumptions and limitations");
  write(`Assumptions: ${a.assumptions || "None recorded."}`);
  write(`Limitations: ${a.limitations || "None recorded."}`);
  if (report.findings.length) {
    heading("Consistency checks");
    report.findings.forEach((f) => write(`${f.level === "warning" ? "Warning" : "Note"}: ${f.message}`));
  }
  if (report.missing.required.length) write(`Missing required information: ${report.missing.required.join(", ")}`, { bold: true });
  if (lossy) write("Some characters are not supported by this PDF's fonts and appear as '?'. Use the browser's Print > Save as PDF for a faithful copy.", { size: 8, color: 90 });

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p).setFont("helvetica", "normal").setFontSize(7.5).setTextColor(110);
    doc.text(`RVSF ${a.methodologyVersion} — experimental, not a validated standard · page ${p} of ${pages}`, M, 290);
  }
  return { doc, lossy };
}
