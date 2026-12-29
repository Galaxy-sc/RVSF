import { describe, expect, it } from "vitest";
import { assess, warnings, type Values } from "@/core/cps";
import { fromCvss } from "@/core/cvss";
import { fromJson, parseVector, recordGaps, toJson, toVector } from "@/core/io";
import { reportLines } from "@/lib/report";
import { SCENARIOS } from "@/data/scenarios";

const base: Values = { T: "A", AV: "N", AC: "L", PR: "N", UI: "N", AT: "N", EV: "P", EX: "O", H: "3", P: "0", E: "0", O: "0", Hp: "U" };
const a = (patch: Values = {}) => assess({ ...base, ...patch });

describe("CPSF", () => {
  it.each(SCENARIOS)("$title: $risk", (s) => expect(assess(parseVector(s.vector)!).risk.label).toBe(s.risk));
  it("covers the matrix boundaries", () => {
    const rows = ["1", "2", "3", "4"].map((H) => [{ EV: "N", EX: "C" }, { EX: "L" }, {}].map((p) => a({ H, ...p }).risk.label));
    expect(rows).toEqual([["Low", "Low", "Medium"], ["Low", "Medium", "High"], ["Medium", "High", "Critical"], ["High", "Critical", "Critical"]]);
  });
  it("never averages away the worst axis", () => expect(a({ H: "4", P: "1", Pp: "U" }).drivers).toEqual(["Human"]));
  it("keeps exploitability out of risk", () => {
    const hard = a({ AV: "P", PR: "H" });
    expect(hard.exploitability?.label).toBe("Hard");
    expect(hard.risk).toEqual(a().risk);
  });
  it("lets a barrier lower risk but never impact", () => {
    expect(a({ Hp: "B" }).impact).toEqual(a().impact);
    expect(a({ Hp: "B" }).risk.label).toBe("Medium");
  });
  it("shows ranges for unknowns", () => {
    expect(a({ H: "?" }).risk.label).toBe("None to Critical");
    expect(a({ EV: "?", EX: "?" }).event.label).toBe("Unlikely to Likely");
  });
  it("separates failures and fleet", () => {
    expect(a({ T: "F", TR: "P" }).exploitability).toBeNull();
    expect(a({ FS: "F", FM: "Y" }).risk).toEqual(a().risk);
  });
  it("warns on inconsistent evidence without changing results", () => {
    const v = { ...base, H: "0", HZ: "Blades or sharp parts", W: "100" };
    expect(warnings(v)).toHaveLength(1);
    expect(assess(v).risk).toEqual(a({ H: "0" }).risk);
  });
  it("round-trips vectors", () => expect(parseVector(toVector(base))).toEqual(base));
  it.each(["", "junk", "CPS:0.4/T:A", "CPS:0.5", "CPS:0.5/T:X", "CPS:0.5/T:A/H:9", "CPS:0.5/T:A/AV:Z", "CPS:0.5/T:A/H:1/H:4", "CPS:0.5/T:A/ZZ:1", "CPS:0.5/T:A/H:1:2", "CPS:0.5/T:A/W:-1", "CPS:0.5/T:A/HZ:Lasers", "CPS:0.5/T:A/__proto__:1", "CPS:0.5/T:A/"])("rejects %j", (text) => expect(parseVector(text)).toBeNull());
  const V31 = "CVSS:3.1/AV:N/AC:L/PR:N/UI:R/S:U/C:H/I:H/A:H";
  const V40 = "CVSS:4.0/AV:N/AC:L/AT:P/PR:N/UI:P/VC:H/VI:H/VA:H/SC:N/SI:N/SA:N";
  it("accepts complete 3.x and 4.0 vectors and keeps AT apart from AC", () => {
    expect(fromCvss(V31)).toEqual({ ok: true, version: "3.1", values: { T: "A", AV: "N", AC: "L", PR: "N", UI: "R" }, overrides: false });
    expect(fromCvss(V31.replace("3.1", "3.0") + "/E:P/RL:O/MAV:L")).toMatchObject({ ok: true, overrides: true, values: { AV: "N" } });
    expect(fromCvss(V40 + "/E:A/MSI:S/U:Amber")).toMatchObject({ ok: true, values: { AC: "L", AT: "P", UI: "P" } });
  });
  it.each([
    ["AV:N/AC:L", /Start with/],
    ["CVSS:2.0/AV:N", /Start with/],
    ["CVSS:3.1/AV:N/AC:L/PR:N/UI:N", /Missing: S, C, I, A/],
    [V40.replace("/SA:N", ""), /Missing: SA/],
    [V31 + "/AT:N", /Unknown metric/],
    [V40 + "/S:N/ZZ:1", /Unknown metric/],
    [V31 + "/AV:P", /Duplicate/],
    [V31.replace("UI:R", "UI:P"), /value for UI/],
    [V40.replace("AV:N/AC:L", "AC:L/AV:N"), /out of order/],
    [V31 + "/", /malformed/],
  ])("rejects CVSS %s", (text, error) => expect(fromCvss(text)).toMatchObject({ ok: false, error: expect.stringMatching(error) }));
  it.each(["AV:N", "AC:L", "AT:N", "PR:N", "UI:N", "EV:P", "EX:O"])("rejects attack field %s on a failure", (field) => expect(parseVector(`CPS:0.5/T:F/${field}`)).toBeNull());
  it.each(["FT:S", "TR:L"])("rejects failure field %s on an attack", (field) => expect(parseVector(`CPS:0.5/T:A/${field}`)).toBeNull());
  it("rejects a harm path without impact", () => expect(parseVector("CPS:0.5/T:A/H:0/Hp:B")).toBeNull());
  it("reports warnings without changing results", () => {
    const v: Values = { ...base, H: "0", HZ: "Electricity", P: "3", Pp: "B" };
    const before = assess(v);
    expect(reportLines(v, {}).filter((l) => l.startsWith("Warning:"))).toHaveLength(4);
    expect(assess(v)).toEqual(before);
  });
  it.each(["S", "N", "C", "M", "A", "O"])("handles failure type %s without changing risk", (FT) => {
    const v: Values = { T: "F", FT, TR: "P", H: "3", P: "0", E: "0", O: "0", Hp: "U" };
    expect(parseVector(toVector(v))).toEqual(v);
    expect(assess(v).risk.label).toBe("High");
  });
  it("preserves records in JSON and the report", () => {
    const notes = { evidence: "Searched KEV 2026-12-30", impact: "Arm reach", barrier: "Test 7", warning: "Guarded" };
    expect(fromJson(toJson(base, notes))).toEqual({ values: base, notes });
    for (const note of Object.values(notes)) expect(reportLines(base, notes).join("\n")).toContain(note);
    expect(recordGaps({ ...base, Hp: "B" }, {})).toHaveLength(3);
  });
  it.each(["", "null", "{}", '{"format":"cpsf-assessment","version":"0.5","vector":"bad"}'])("rejects JSON %j", (text) => expect(fromJson(text)).toBeNull());
});
