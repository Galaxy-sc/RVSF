import { describe, expect, it } from "vitest";
import { assertScore, contributions, evaluateImpact, impactScore, severityFor, ScoringError, WEIGHTS } from "@/core/scoring/engine";
import { DIMENSIONS } from "@/core/scoring/scales";
import { DIMENSION_IDS, type Score } from "@/core/types/assessment";
import { scoreSchema } from "@/core/validation/schema";

const SCORES: Score[] = [0, 1, 2, 3, 4];

describe("dimension ranges", () => {
  it.each(DIMENSION_IDS)("%s defines exactly levels 0-4 and accepts them", (id) => {
    expect(DIMENSIONS[id].levels.map((l) => l.score)).toEqual(SCORES);
    for (const s of SCORES) {
      expect(() => assertScore(s, id)).not.toThrow();
      expect(scoreSchema.parse(s)).toBe(s);
    }
  });
  it.each([-1, 5, 1.5, NaN, Infinity, "3", null, undefined, true])("rejects %s", (bad) => {
    expect(() => assertScore(bad, "CI")).toThrow(ScoringError);
    expect(scoreSchema.safeParse(bad).success).toBe(false);
    expect(() => impactScore({ CI: bad as Score, PI: 0, OI: 0, SD: 0 })).toThrow(ScoringError);
  });
  it("rejects a missing dimension", () => {
    expect(() => impactScore({ CI: 1, PI: 1, OI: 1 } as never)).toThrow(/SD/);
  });
});

describe("impact formula", () => {
  it("uses weights that sum to 1", () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b)).toBeCloseTo(1, 12);
  });
  it("matches the published formula for all 625 combinations", () => {
    for (const CI of SCORES) for (const PI of SCORES) for (const OI of SCORES) for (const SD of SCORES) {
      const published = 25 * (0.15 * CI + 0.35 * PI + 0.2 * OI + 0.3 * SD);
      const actual = impactScore({ CI, PI, OI, SD });
      expect(actual).toBeCloseTo(published, 9);
      expect(actual % 1.25).toBe(0);
    }
  });
  it("is monotonic in every dimension", () => {
    for (const id of ["CI", "PI", "OI", "SD"] as const) {
      let previous = -1;
      for (const s of SCORES) {
        const v = impactScore({ CI: 2, PI: 2, OI: 2, SD: 2, [id]: s });
        expect(v).toBeGreaterThan(previous);
        previous = v;
      }
    }
  });
  it("covers zero and maximum", () => {
    expect(evaluateImpact({ CI: 0, PI: 0, OI: 0, SD: 0 })).toMatchObject({ score: 0, severity: "None" });
    expect(evaluateImpact({ CI: 4, PI: 4, OI: 4, SD: 4 })).toMatchObject({ score: 100, severity: "Severe" });
  });
  it("reproduces the two specification examples", () => {
    expect(evaluateImpact({ CI: 4, PI: 0, OI: 2, SD: 0 })).toMatchObject({ score: 25, severity: "Moderate" });
    expect(evaluateImpact({ CI: 4, PI: 4, OI: 4, SD: 3 })).toMatchObject({ score: 92.5, severity: "Severe" });
  });
  it("reports bounds, not a score, when a dimension is unknown", () => {
    const r = evaluateImpact({ CI: 4, PI: null, OI: 2, SD: 0 });
    expect(r).toEqual({ status: "incomplete", missing: ["PI"], min: 25, max: 60, minSeverity: "Moderate", maxSeverity: "Critical" });
  });
  it("breaks the score into contributions that add up", () => {
    const rows = contributions({ CI: 4, PI: 4, OI: 4, SD: 3 });
    expect(rows.map((r) => r.points)).toEqual([15, 35, 20, 22.5]);
  });
});

describe("severity boundaries", () => {
  it.each([
    [0, "None"], [1, "Low"], [3.75, "Low"], [19, "Low"], [19.99, "Low"], [20, "Moderate"], [39.99, "Moderate"],
    [40, "High"], [59.99, "High"], [60, "Critical"], [79.99, "Critical"], [80, "Severe"], [100, "Severe"],
  ])("%s is %s", (score, severity) => expect(severityFor(score)).toBe(severity));
  it.each([-0.1, 100.1, NaN])("rejects %s", (v) => expect(() => severityFor(v)).toThrow(ScoringError));
});
