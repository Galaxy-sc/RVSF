import { describe, expect, it } from "vitest";
import { checkConsistency, missingInformation } from "@/core/scoring/consistency";
import { emptyAssessment, parseAssessment, serializeAssessment } from "@/core/validation/io";
import { EXAMPLES } from "@/data/examples";

const base = () => structuredClone(EXAMPLES[1].assessment);
const errorsOf = (text: string) => {
  const r = parseAssessment(text);
  return r.ok ? [] : r.errors;
};
const mutate = (f: (o: any) => void) => { // eslint-disable-line
  const o = JSON.parse(serializeAssessment(base()));
  f(o);
  return JSON.stringify(o);
};

describe("JSON import", () => {
  it.each(EXAMPLES)("round-trips $id", ({ assessment }) => {
    const r = parseAssessment(serializeAssessment(assessment));
    expect(r).toEqual({ ok: true, assessment, warnings: [] });
  });
  it("can re-import the largest non-Latin assessment the form allows", () => {
    const a = base();
    a.evidence = Array.from({ length: 100 }, (_, i) => ({ id: `${i}`, type: "Other" as const, reference: "ر".repeat(2000), notes: "ر".repeat(5000) }));
    expect(parseAssessment(serializeAssessment(a)).ok).toBe(true);
  });
  it("accepts an empty assessment with unknown values", () => {
    expect(parseAssessment(serializeAssessment(emptyAssessment())).ok).toBe(true);
  });
  it("recalculates tampered results", () => {
    const r = parseAssessment(mutate((o) => { o.results.impactScore = 1; }));
    expect(r.ok && r.warnings[0]).toMatch(/recalculated/);
  });
  it.each([
    ["not JSON", "{oops", /valid JSON/],
    ["an array", "[]", /assessment object/],
    ["null", "null", /assessment object/],
    ["oversized", `"${"a".repeat(5_000_001)}"`, /5 MB/],
  ])("rejects %s", (_n, text, message) => expect(errorsOf(text)[0]).toMatch(message));
  it.each<[string, (o: any) => void]>([ // eslint-disable-line
    ["a future schema", (o) => { o.schemaVersion = "9.0.0"; }],
    ["another methodology", (o) => { o.methodologyVersion = "9.0.0"; }],
    ["an out-of-range score", (o) => { o.dimensions.CI.score = 5; }],
    ["a string score", (o) => { o.dimensions.CI.score = "4"; }],
    ["a missing dimension", (o) => { delete o.dimensions.SD; }],
    ["an unknown property", (o) => { o.extra = 1; }],
    ["an unknown nested property", (o) => { o.robot.onload = "x"; }],
    ["a bad category", (o) => { o.robot.category = "Toaster"; }],
    ["an over-long string", (o) => { o.vulnerability.title = "a".repeat(301); }],
    ["too much evidence", (o) => { o.evidence = Array(101).fill({ id: "1", type: "Other", reference: "", notes: "" }); }],
  ])("rejects %s", (_n, f) => expect(errorsOf(mutate(f)).length).toBeGreaterThan(0));
  it.each(["__proto__", "constructor", "prototype"])("rejects the %s key", (key) => {
    const text = serializeAssessment(base()).replace('"vulnerability": {', `"vulnerability": { "${key}": {"x":1},`);
    expect(errorsOf(text)[0]).toMatch(/forbidden/);
  });
  it("keeps markup as inert text", () => {
    const a = base();
    a.vulnerability.title = "<img src=x onerror=alert(1)>";
    const r = parseAssessment(serializeAssessment(a));
    expect(r.ok && r.assessment.vulnerability.title).toBe(a.vulnerability.title);
  });
});

describe("consistency checks", () => {
  const codes = (f: (a: ReturnType<typeof base>) => void) => {
    const a = base(); f(a); return checkConsistency(a).map((x) => x.code);
  };
  it("flags physical impact without an actuator pathway", () => {
    expect(codes((a) => { a.reachability.actuatorPathway = "not-reachable"; })).toContain("PI_UNREACHABLE");
    expect(codes((a) => { a.reachability.actuatorPathway = "unknown"; })).toContain("PI_PATHWAY_UNKNOWN");
  });
  it("flags fleet-wide scope without propagation", () => {
    expect(codes((a) => { a.reachability.operationalScope = "fleet-wide"; })).toContain("OI_FLEET_PATH");
  });
  it("flags SD 1 / SD 4 contradictions", () => {
    expect(codes((a) => { a.dimensions.SD.score = 1; })).toContain("SD1_NO_INDEPENDENT");
    expect(codes((a) => { a.dimensions.SD.score = 4; a.robot.safety.hardwareProtection = "yes"; })).toContain("SD4_INDEPENDENT_PRESENT");
  });
  it("flags unsupported High confidence and hypothetical impact", () => {
    expect(codes((a) => { a.confidence.level = "High"; })).toContain("CONFIDENCE_EVIDENCE");
    expect(codes((a) => { a.dimensions.AF.score = 0; })).toContain("AF0_WITH_IMPACT");
  });
  it("finds no warnings in the shipped examples", () => {
    for (const e of EXAMPLES) expect(checkConsistency(e.assessment).filter((f) => f.level === "warning"), e.id).toEqual([]);
  });
  it("lists missing information", () => {
    expect(missingInformation(emptyAssessment()).required).toEqual(["AF score", "CI score", "PI score", "OI score", "SD score", "Confidence level"]);
    expect(missingInformation(base()).required).toEqual([]);
  });
});
