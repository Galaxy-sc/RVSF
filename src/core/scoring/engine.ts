/**
 * RVSF scoring engine, methodology 0.1.0 (provisional and experimental).
 *
 *   I = 25 × (0.15·CI + 0.35·PI + 0.20·OI + 0.30·SD)
 *
 * Evaluated in integer arithmetic as (3·CI + 7·PI + 4·OI + 6·SD) × 1.25, which is
 * algebraically identical and exact in binary floating point.
 */
import { IMPACT_DIMENSION_IDS, type ImpactDimensionId, type MaybeScore, type Score } from "../types/assessment";

export const WEIGHTS: Record<ImpactDimensionId, number> = { CI: 0.15, PI: 0.35, OI: 0.2, SD: 0.3 };
const UNITS: Record<ImpactDimensionId, number> = { CI: 3, PI: 7, OI: 4, SD: 6 };

export type Severity = "None" | "Low" | "Moderate" | "High" | "Critical" | "Severe";

/** Half-open bands [min, next.min). "None" is exactly zero. */
export const SEVERITY_BANDS: { severity: Severity; min: number; range: string }[] = [
  { severity: "None", min: 0, range: "0" },
  { severity: "Low", min: Number.MIN_VALUE, range: "above 0, below 20" },
  { severity: "Moderate", min: 20, range: "20 to below 40" },
  { severity: "High", min: 40, range: "40 to below 60" },
  { severity: "Critical", min: 60, range: "60 to below 80" },
  { severity: "Severe", min: 80, range: "80 to 100" },
];

export class ScoringError extends Error {}

export function assertScore(value: unknown, name: string): asserts value is Score {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 4) {
    throw new ScoringError(`${name} must be an integer from 0 to 4, received ${String(value)}`);
  }
}

export function severityFor(score: number): Severity {
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    throw new ScoringError(`Impact Score must be between 0 and 100, received ${score}`);
  }
  let result: Severity = "None";
  for (const band of SEVERITY_BANDS) if (score >= band.min) result = band.severity;
  return result;
}

export type ImpactInput = Record<ImpactDimensionId, Score>;

export function impactScore(input: ImpactInput): number {
  let units = 0;
  for (const id of IMPACT_DIMENSION_IDS) {
    assertScore(input[id], id);
    units += UNITS[id] * input[id];
  }
  return units * 1.25;
}

export type ImpactResult =
  | { status: "complete"; score: number; severity: Severity; missing: [] }
  | {
      /** Some impact dimensions are unknown: only bounds can be stated. */
      status: "incomplete";
      missing: ImpactDimensionId[];
      min: number; max: number; minSeverity: Severity; maxSeverity: Severity;
    };

export function evaluateImpact(input: Record<ImpactDimensionId, MaybeScore>): ImpactResult {
  const missing = IMPACT_DIMENSION_IDS.filter((id) => input[id] === null);
  const fill = (v: Score): ImpactInput =>
    Object.fromEntries(IMPACT_DIMENSION_IDS.map((id) => [id, input[id] ?? v])) as ImpactInput;
  if (missing.length === 0) {
    const score = impactScore(fill(0));
    return { status: "complete", score, severity: severityFor(score), missing: [] };
  }
  const min = impactScore(fill(0));
  const max = impactScore(fill(4));
  return { status: "incomplete", missing, min, max, minSeverity: severityFor(min), maxSeverity: severityFor(max) };
}

export interface Contribution { id: ImpactDimensionId; score: MaybeScore; weight: number; points: number | null }

export function contributions(input: Record<ImpactDimensionId, MaybeScore>): Contribution[] {
  return IMPACT_DIMENSION_IDS.map((id) => {
    const score = input[id];
    if (score !== null) assertScore(score, id);
    return { id, score, weight: WEIGHTS[id], points: score === null ? null : UNITS[id] * score * 1.25 };
  });
}
