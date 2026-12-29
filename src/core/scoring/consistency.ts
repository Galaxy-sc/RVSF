/**
 * Advisory checks. They never change a score: they point out answers that
 * contradict each other or lack the support the methodology expects.
 */
import { DIMENSION_IDS, type DimensionId } from "../types/assessment";
import type { Assessment } from "../validation/schema";

export interface Finding {
  code: string;
  level: "warning" | "note";
  dimension?: DimensionId;
  message: string;
}

export function checkConsistency(a: Assessment): Finding[] {
  const out: Finding[] = [];
  const s = Object.fromEntries(DIMENSION_IDS.map((id) => [id, a.dimensions[id].score])) as Record<DimensionId, number | null>;
  const at = (id: DimensionId, n: number) => (s[id] ?? -1) >= n;
  const blank = (id: DimensionId) => a.dimensions[id].justification.trim() === "";
  const add = (code: string, level: Finding["level"], message: string, dimension?: DimensionId) =>
    out.push({ code, level, message, dimension });
  const { actuatorPathway, fleetPropagation, operationalScope } = a.reachability;
  const safety = a.robot.safety;

  if (at("PI", 2) && actuatorPathway === "not-reachable")
    add("PI_UNREACHABLE", "warning", "Physical Impact is 2 or higher although no actuator pathway is reachable. Explain the other route to physical harm, or lower PI.", "PI");
  if (at("PI", 2) && actuatorPathway === "unknown")
    add("PI_PATHWAY_UNKNOWN", "warning", "Physical Impact is 2 or higher but actuator reachability is unknown. Software compromise alone does not establish physical control.", "PI");
  if (at("PI", 3) && blank("PI"))
    add("PI_UNJUSTIFIED", "warning", "Serious or critical Physical Impact should be justified with the credible harm scenario.", "PI");
  if (operationalScope === "fleet-wide" && (fleetPropagation === "none" || fleetPropagation === "unknown"))
    add("OI_FLEET_PATH", "warning", "Fleet-wide scope is selected without a demonstrated or plausible propagation path.", "OI");
  if (s.SD === 1 && safety.independentController !== "yes" && safety.hardwareProtection !== "yes")
    add("SD1_NO_INDEPENDENT", "warning", "SD 1 assumes independent protections remain effective, but none is verified in the safety architecture.", "SD");
  if (s.SD === 4 && (safety.independentController === "yes" || safety.hardwareProtection === "yes"))
    add("SD4_INDEPENDENT_PRESENT", "warning", "SD 4 is selected although independent protection is recorded. Explain why it does not prevent the hazard.", "SD");
  if (at("SD", 3) && blank("SD"))
    add("SD_UNJUSTIFIED", "warning", "Major or critical Safety Degradation should name the mechanisms affected and those that remain.", "SD");
  if (s.AF === 0 && (at("CI", 1) || at("PI", 1) || at("OI", 1) || at("SD", 1)))
    add("AF0_WITH_IMPACT", "warning", "No practical exploitation path is demonstrated (AF 0), so the impact scores are hypothetical.", "AF");
  if (a.confidence.level === "High" && !a.evidence.some((e) => ["Proof of concept", "Reproduction steps", "Physical testing", "Safety mechanism testing"].includes(e.type) && e.reference.trim()))
    add("CONFIDENCE_EVIDENCE", "warning", "High confidence means directly demonstrated and repeatable, but no demonstration or reproduction evidence is referenced.");
  if (s.PI === 4)
    add("PI4_REVIEW", "note", "PI 4 (life-threatening potential): review this finding on its own merits, whatever band the weighted Impact Score falls in.", "PI");
  return out;
}

/** Information still missing before an assessment can be considered complete. */
export function missingInformation(a: Assessment): { required: string[]; recommended: string[] } {
  const required = DIMENSION_IDS.filter((id) => a.dimensions[id].score === null).map((id) => `${id} score`);
  if (a.confidence.level === null) required.push("Confidence level");
  const recommended: string[] = [];
  if (!a.vulnerability.title.trim()) recommended.push("Vulnerability title");
  if (a.robot.category === null) recommended.push("Robot category");
  if (a.reachability.actuatorPathway === "unknown") recommended.push("Actuator reachability");
  const unverified = Object.entries(a.robot.safety).filter(([k, v]) => k !== "notes" && v === "unknown").length;
  if (unverified) recommended.push(`Safety architecture (${unverified} item${unverified > 1 ? "s" : ""} unverified)`);
  const unjustified = DIMENSION_IDS.filter((id) => a.dimensions[id].score !== null && !a.dimensions[id].justification.trim());
  if (unjustified.length) recommended.push(`Justification for ${unjustified.join(", ")}`);
  if (a.evidence.length === 0) recommended.push("Evidence references");
  return { required, recommended };
}
