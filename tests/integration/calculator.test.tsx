// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { parseAssessment, serializeAssessment } from "@/core/validation/io";
import { EXAMPLES } from "@/data/examples";
import { initialState, LAST_STEP, reducer } from "@/lib/calculator-state";
import { buildReport, fileStem, textSummary } from "@/lib/report/model";
import { createPdf, toPdfText } from "@/lib/report/pdf";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = vi.fn() as never;
  window.history.replaceState(null, "", "/calculator");
});

describe("state transitions", () => {
  it("clamps navigation and tracks edits", () => {
    let s = initialState();
    s = reducer(s, { type: "back" });
    expect(s.step).toBe(0);
    s = reducer(s, { type: "goto", step: 99 });
    expect(s.step).toBe(LAST_STEP);
    expect(s.dirty).toBe(false);
    const before = s.assessment;
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 2; }, now: "2026-02-01T00:00:00.000Z" });
    expect(s).toMatchObject({ dirty: true, assessment: { updatedAt: "2026-02-01T00:00:00.000Z" } });
    expect(before.dimensions.PI.score).toBeNull();
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 3; } });
    expect(s.assessment.dimensions.PI.score).toBe(3);
  });
  it("loading does not mutate the source example", () => {
    let s = reducer(initialState(), { type: "load", assessment: EXAMPLES[0].assessment });
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 4; } });
    expect(EXAMPLES[0].assessment.dimensions.PI.score).toBe(0);
    expect(reducer(s, { type: "reset" }).assessment.dimensions.PI.score).toBeNull();
  });
});

describe("result generation", () => {
  const a = EXAMPLES[1].assessment;
  it("builds the report, summary and file name", () => {
    expect(buildReport(a).impact).toMatchObject({ score: 92.5, severity: "Severe" });
    expect(textSummary(a)).toContain("Impact: 92.5 / 100 (Severe)");
    expect(textSummary(a)).toContain("Attack Feasibility: 3 / 4");
    expect(fileStem(a)).toBe("rvsf-example-002");
  });
  it("writes the required content into the PDF", () => {
    const { doc, lossy } = createPdf(a);
    const raw = doc.output();
    expect(raw.startsWith("%PDF-")).toBe(true);
    expect(lossy).toBe(false);
    for (const needle of ["RVSF", "92.5 / 100", "Attack Feasibility: 3 / 4", "Scoring dimensions", "Robot context profile", "Evidence references", "Confidence", "methodology 0.1.0", "EXPERIMENTAL"])
      expect(raw, needle).toContain(needle);
  });
  it("reports characters the PDF cannot show", () => {
    expect(toPdfText("a → b")).toEqual({ text: "a -> b", lossy: false });
    expect(toPdfText("ربات")).toEqual({ text: "????", lossy: true });
  });
});

