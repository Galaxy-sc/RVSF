/** Report content shared by the text summary, the PDF and the on-screen dashboard. */
import { checkConsistency, missingInformation } from "@/core/scoring/consistency";
import { contributions, evaluateImpact } from "@/core/scoring/engine";
import { DIMENSIONS } from "@/core/scoring/scales";
import { DIMENSION_IDS, FEASIBILITY_FACTORS, type FeasibilityFactorId } from "@/core/types/assessment";
import type { Assessment } from "@/core/validation/schema";

export const DISCLAIMER =
  "RVSF methodology 0.1.0 is provisional and experimental. Its weights and severity boundaries have not been validated and it is not an industry standard. Results support, and do not replace, expert judgement and formal safety assessment.";

const words = (v: string) => (v === "unknown" ? "Unknown / not verified" : v.replace(/-/g, " "));
const key = (v: string) => v.replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, (c) => c.toUpperCase());

export const scoresOf = (a: Assessment) => ({
  CI: a.dimensions.CI.score, PI: a.dimensions.PI.score, OI: a.dimensions.OI.score, SD: a.dimensions.SD.score,
});

export function impactText(a: Assessment): string {
  const r = evaluateImpact(scoresOf(a));
  return r.status === "complete"
    ? `${r.score} / 100 (${r.severity})`
    : `Incomplete: ${r.min} to ${r.max} (${r.minSeverity} to ${r.maxSeverity}); unknown ${r.missing.join(", ")}`;
}

export function profileRows(a: Assessment): [string, string][] {
  const r = a.robot;
  const rows: [string, string][] = [
    ["Manufacturer", r.manufacturer], ["Model", r.model], ["Category", r.category ?? ""],
    ["Firmware / software", r.version], ["Description", r.description],
    ["Mass", r.physical.mass], ["Dimensions", r.physical.dimensions], ["Maximum speed", r.physical.maxSpeed],
    ["Maximum actuator force", r.physical.maxForce], ["Maximum torque", r.physical.maxTorque],
    ["Payload capacity", r.physical.payload], ["Reach", r.physical.reach], ["Mobility", r.physical.mobility],
    ["Capabilities", [...r.capabilities, r.otherCapability].filter(Boolean).join(", ")],
    ["Environment", r.environments.join(", ")],
    ...Object.entries(r.humanExposure).map(([k, v]): [string, string] => [key(k), words(v)]),
    ...Object.entries(r.safety).filter(([k]) => k !== "notes").map(([k, v]): [string, string] => [key(k), words(v)]),
    ["Safety notes", r.safety.notes],
  ];
  return rows.map(([k, v]) => [k, v || "Unknown"]);
}

export function pathwayRows(a: Assessment): [string, string][] {
  return [
    ["Actuator pathway", words(a.reachability.actuatorPathway)],
    ["Reachable components", a.reachability.reachableComponents || "Not recorded"],
    ["Operational scope", words(a.reachability.operationalScope)],
    ["Fleet propagation", words(a.reachability.fleetPropagation)],
    ["Attack path", a.vulnerability.attackPath || "Not recorded"],
  ];
}

export function factorRows(a: Assessment): [string, string][] {
  return (Object.keys(FEASIBILITY_FACTORS) as FeasibilityFactorId[]).map((k) => [FEASIBILITY_FACTORS[k].label, words(a.feasibilityFactors[k])]);
}

/** Plain-language account of what produced the Impact Score. */
function drivers(a: Assessment): string {
  if (evaluateImpact(scoresOf(a)).status === "incomplete")
    return "The Impact Score cannot be fixed until every impact dimension is assessed. Unknown values are not counted as zero.";
  const rows = contributions(scoresOf(a)).filter((c) => (c.points ?? 0) > 0).sort((x, y) => y.points! - x.points!);
  if (!rows.length) return "All four impact dimensions are 0, so no impact is scored.";
  return `Points come from ${rows.map((c) => `${DIMENSIONS[c.id].name} (${c.points})`).join(", ")}. Attack Feasibility is reported separately and adds nothing.`;
}

export function buildReport(a: Assessment) {
  return {
    impact: evaluateImpact(scoresOf(a)),
    contributions: contributions(scoresOf(a)),
    dimensions: DIMENSION_IDS.map((id) => {
      const { score, justification } = a.dimensions[id];
      const level = score === null ? null : DIMENSIONS[id].levels[score];
      return { id, name: DIMENSIONS[id].name, score, label: level?.label ?? "Unknown", meaning: level?.description ?? "Not assessed.", justification };
    }),
    findings: checkConsistency(a),
    missing: missingInformation(a),
    drivers: drivers(a),
  };
}

export function textSummary(a: Assessment): string {
  const v = a.vulnerability;
  return [
    `RVSF ${a.methodologyVersion} (experimental): ${v.title || "Untitled vulnerability"}${v.identifier ? ` [${v.identifier}]` : ""}`,
    `Robot: ${[a.robot.manufacturer, a.robot.model].filter(Boolean).join(" ") || "Unspecified"}${a.robot.category ? ` (${a.robot.category})` : ""}`,
    `Impact: ${impactText(a)}`,
    `Attack Feasibility: ${a.dimensions.AF.score ?? "?"} / 4 (separate from Impact)`,
    DIMENSION_IDS.map((id) => `${id} ${a.dimensions[id].score ?? "?"}`).join(" | "),
    `Confidence: ${a.confidence.level ?? "Not set"}`,
  ].join("\n");
}

export const fileStem = (a: Assessment) =>
  `rvsf-${(a.vulnerability.identifier || a.vulnerability.title || "assessment").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").slice(0, 60).replace(/^-+|-+$/g, "") || "assessment"}`;
