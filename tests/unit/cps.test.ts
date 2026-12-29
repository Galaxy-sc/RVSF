import { expect, it } from "vitest";
import { cpsScore, fromCvss, hazard, parseVector } from "@/core/scoring/cps";

const arm = parseVector("T:A/AV:N/AC:L/PR:N/UI:N/W:4/V:3/FL:N/TL:N/CT:F/AU:0/HI:X/EX:A/NP:1/VP:N/PD:N/EN:N/SV:N/RV:Q/SS:N/HU:N/DT:N/SP:O");
const score = (patch: Record<string, string> = {}) => cpsScore({ ...arm, ...patch })!.score;

it("weighs mass and speed", () => {
  expect(hazard(arm)).toBe(3);
  expect(hazard({ ...arm, W: "1" })).toBe(1);
  expect(score({ W: "1" })).toBeLessThan(score());
});
it("lowers the score for defenses and harder access", () => {
  expect(score({ SS: "E" })).toBeLessThan(score());
  expect(score({ AV: "P" })).toBeLessThan(score());
});
it("gives zero without physical effect", () => {
  expect(score({ CT: "N" })).toBe(0);
  expect(score({ EX: "N" })).toBe(0);
});
it("waits for answers, round-trips and reads CVSS", () => {
  expect(cpsScore({ T: "A" })).toBeNull();
  expect(parseVector(cpsScore(arm)!.vector)).toEqual(arm);
  expect(fromCvss("CVSS:3.1/AV:A/AC:L/PR:L/UI:N")).toEqual({ T: "A", AV: "A", AC: "L", PR: "L", UI: "N" });
  expect(fromCvss("hello")).toBeNull();
});
