/** Single source of truth for the assessment file format. */
import { z } from "zod";
import {
  CAPABILITIES, CONFIDENCE_LEVELS, DIMENSION_IDS, ENVIRONMENTS, EVIDENCE_TYPES, EXPOSURE_OPTIONS,
  FEASIBILITY_FACTORS, METHODOLOGY_VERSION, OPERATIONAL_SCOPES, PATHWAY_STATES, PROPAGATION_STATES,
  ROBOT_CATEGORIES, SCHEMA_VERSION, TRI_STATE, type FeasibilityFactorId,
} from "../types/assessment";

export const LIMITS = { short: 300, long: 5000, evidence: 100, fileBytes: 5_000_000 } as const;

const short = z.string().max(LIMITS.short);
const long = z.string().max(LIMITS.long);

export const scoreSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
const dimension = z.strictObject({ score: scoreSchema.nullable(), justification: long });

const factors = z.strictObject(
  Object.fromEntries(
    Object.entries(FEASIBILITY_FACTORS).map(([k, v]) => [k, z.enum(v.options)]),
  ) as unknown as { [K in FeasibilityFactorId]: z.ZodEnum<{ [V in (typeof FEASIBILITY_FACTORS)[K]["options"][number]]: V }> },
);

const unique = <T>(a: T[]) => new Set(a).size === a.length;

export const assessmentSchema = z.strictObject({
  schemaVersion: z.literal(SCHEMA_VERSION),
  methodologyVersion: z.literal(METHODOLOGY_VERSION),
  id: z.string().min(1).max(100),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
  vulnerability: z.strictObject({
    title: short, identifier: short, component: short, assessor: short,
    description: long, attackPath: long,
  }),
  feasibilityFactors: factors,
  reachability: z.strictObject({
    actuatorPathway: z.enum(PATHWAY_STATES),
    reachableComponents: long,
    fleetPropagation: z.enum(PROPAGATION_STATES),
    operationalScope: z.enum(OPERATIONAL_SCOPES),
  }),
  dimensions: z.strictObject(
    Object.fromEntries(DIMENSION_IDS.map((id) => [id, dimension])) as Record<(typeof DIMENSION_IDS)[number], typeof dimension>,
  ),
  robot: z.strictObject({
    manufacturer: short, model: short, version: short, description: long,
    category: z.enum(ROBOT_CATEGORIES).nullable(),
    physical: z.strictObject({
      mass: short, dimensions: short, maxSpeed: short, maxForce: short,
      maxTorque: short, payload: short, reach: short, mobility: short,
    }),
    capabilities: z.array(z.enum(CAPABILITIES)).max(CAPABILITIES.length).refine(unique, "Duplicate capability"),
    otherCapability: short,
    environments: z.array(z.enum(ENVIRONMENTS)).max(ENVIRONMENTS.length).refine(unique, "Duplicate environment"),
    humanExposure: z.strictObject({
      proximity: z.enum(EXPOSURE_OPTIONS.proximity),
      interactionFrequency: z.enum(EXPOSURE_OPTIONS.interactionFrequency),
      vulnerableIndividuals: z.enum(TRI_STATE),
      physicalSeparation: z.enum(EXPOSURE_OPTIONS.physicalSeparation),
      autonomousNearHumans: z.enum(TRI_STATE),
    }),
    safety: z.strictObject({
      independentController: z.enum(TRI_STATE),
      hardwareProtection: z.enum(TRI_STATE),
      softwareRestrictions: z.enum(TRI_STATE),
      emergencyStop: z.enum(TRI_STATE),
      interlocks: z.enum(TRI_STATE),
      documentedArchitecture: z.enum(TRI_STATE),
      notes: long,
    }),
  }),
  confidence: z.strictObject({ level: z.enum(CONFIDENCE_LEVELS).nullable(), rationale: long }),
  evidence: z.array(z.strictObject({
    id: z.string().min(1).max(100),
    type: z.enum(EVIDENCE_TYPES),
    reference: z.string().max(2000),
    notes: long,
  })).max(LIMITS.evidence),
  assumptions: long,
  limitations: long,
});

export type Assessment = z.infer<typeof assessmentSchema>;
