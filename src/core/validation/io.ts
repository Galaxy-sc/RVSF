/** Creating, serialising and safely importing assessments. */
import { DIMENSION_IDS, FEASIBILITY_FACTORS, METHODOLOGY_VERSION, SCHEMA_VERSION } from "../types/assessment";
import { evaluateImpact } from "../scoring/engine";
import { assessmentSchema, LIMITS, type Assessment } from "./schema";

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function emptyAssessment(now = new Date().toISOString(), id = newId()): Assessment {
  const d = () => ({ score: null, justification: "" });
  return {
    schemaVersion: SCHEMA_VERSION,
    methodologyVersion: METHODOLOGY_VERSION,
    id, createdAt: now, updatedAt: now,
    vulnerability: { title: "", identifier: "", component: "", assessor: "", description: "", attackPath: "" },
    feasibilityFactors: Object.fromEntries(Object.keys(FEASIBILITY_FACTORS).map((k) => [k, "unknown"])) as Assessment["feasibilityFactors"],
    reachability: { actuatorPathway: "unknown", reachableComponents: "", fleetPropagation: "unknown", operationalScope: "unknown" },
    dimensions: Object.fromEntries(DIMENSION_IDS.map((k) => [k, d()])) as Assessment["dimensions"],
    robot: {
      manufacturer: "", model: "", version: "", description: "", category: null,
      physical: { mass: "", dimensions: "", maxSpeed: "", maxForce: "", maxTorque: "", payload: "", reach: "", mobility: "" },
      capabilities: [], otherCapability: "", environments: [],
      humanExposure: { proximity: "unknown", interactionFrequency: "unknown", vulnerableIndividuals: "unknown", physicalSeparation: "unknown", autonomousNearHumans: "unknown" },
      safety: { independentController: "unknown", hardwareProtection: "unknown", softwareRestrictions: "unknown", emergencyStop: "unknown", interlocks: "unknown", documentedArchitecture: "unknown", notes: "" },
    },
    confidence: { level: null, rationale: "" },
    evidence: [],
    assumptions: "",
    limitations: "",
  };
}

export function resultsOf(a: Assessment) {
  const { CI, PI, OI, SD, AF } = a.dimensions;
  const impact = evaluateImpact({ CI: CI.score, PI: PI.score, OI: OI.score, SD: SD.score });
  return {
    attackFeasibility: AF.score,
    impactScore: impact.status === "complete" ? impact.score : null,
    severity: impact.status === "complete" ? impact.severity : null,
  };
}

/** Exported file: the assessment plus a derived `results` block for consumers. */
export function serializeAssessment(a: Assessment): string {
  return JSON.stringify({ ...assessmentSchema.parse(a), results: resultsOf(a) }, null, 2);
}

export type ImportResult =
  | { ok: true; assessment: Assessment; warnings: string[] }
  | { ok: false; errors: string[] };

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export function parseAssessment(text: string): ImportResult {
  const fail = (...errors: string[]): ImportResult => ({ ok: false, errors });
  if (new TextEncoder().encode(text).length > LIMITS.fileBytes) return fail("File is larger than 5 MB.");
  let forbidden = false;
  let raw: unknown;
  try {
    raw = JSON.parse(text, (key, value) => {
      if (FORBIDDEN_KEYS.has(key)) forbidden = true;
      return value;
    });
  } catch {
    return fail("File is not valid JSON.");
  }
  if (forbidden) return fail("File contains a forbidden property name.");
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return fail("File does not contain an assessment object.");

  const { results, ...body } = raw as Record<string, unknown>;
  if (body.schemaVersion !== SCHEMA_VERSION) return fail(`Unsupported schema version: ${String(body.schemaVersion).slice(0, 20)}. Expected ${SCHEMA_VERSION}.`);
  const parsed = assessmentSchema.safeParse(body);
  if (!parsed.success) {
    return fail(...parsed.error.issues.slice(0, 8).map((i) => `${i.path.join(".") || "file"}: ${i.message}`));
  }
  const warnings: string[] = [];
  if (results !== undefined) {
    const expected = resultsOf(parsed.data);
    const given = (typeof results === "object" && results !== null ? results : {}) as Record<string, unknown>;
    if ((Object.keys(expected) as (keyof typeof expected)[]).some((k) => given[k] !== expected[k])) {
      warnings.push("Stored results did not match the inputs. They were ignored and recalculated.");
    }
  }
  return { ok: true, assessment: parsed.data, warnings };
}
