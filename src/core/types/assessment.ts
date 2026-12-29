/** RVSF data model. Framework-independent: no React, no browser APIs. */

export const SCHEMA_VERSION = "1.0.0" as const;
export const METHODOLOGY_VERSION = "0.1.0" as const;

export const DIMENSION_IDS = ["AF", "CI", "PI", "OI", "SD"] as const;
export type DimensionId = (typeof DIMENSION_IDS)[number];
/** Dimensions that enter the Impact Score. AF is deliberately excluded. */
export const IMPACT_DIMENSION_IDS = ["CI", "PI", "OI", "SD"] as const;
export type ImpactDimensionId = (typeof IMPACT_DIMENSION_IDS)[number];

/** null means "not assessed / unknown". It is never treated as zero. */
export type Score = 0 | 1 | 2 | 3 | 4;
export type MaybeScore = Score | null;

export const ROBOT_CATEGORIES = [
  "Consumer Robot", "Humanoid Robot", "Industrial Robot", "Collaborative Robot",
  "Autonomous Mobile Robot (AMR)", "Unmanned Ground Vehicle (UGV)",
  "Unmanned Aerial Vehicle (UAV)", "Service Robot", "Medical Robot", "Research Robot", "Other",
] as const;

export const CAPABILITIES = [
  "Locomotion", "Navigation", "Object manipulation", "Human interaction",
  "Autonomous decision-making", "Environmental interaction", "Attached tools", "Other",
] as const;

export const ENVIRONMENTS = [
  "Residential", "Commercial", "Industrial", "Medical", "Laboratory", "Outdoor",
  "Public spaces", "Restricted environment",
] as const;

export const TRI_STATE = ["unknown", "yes", "no"] as const;
export type TriState = (typeof TRI_STATE)[number];

export const PATHWAY_STATES = ["unknown", "demonstrated", "plausible", "not-reachable"] as const;
export type PathwayState = (typeof PATHWAY_STATES)[number];

export const PROPAGATION_STATES = ["unknown", "demonstrated", "plausible", "none"] as const;
export const OPERATIONAL_SCOPES = ["unknown", "single-robot", "multiple-robots", "fleet-wide"] as const;

export const EXPOSURE_OPTIONS = {
  proximity: ["unknown", "direct-contact", "shared-workspace", "nearby", "remote"],
  interactionFrequency: ["unknown", "continuous", "frequent", "occasional", "rare", "never"],
  vulnerableIndividuals: TRI_STATE,
  physicalSeparation: ["unknown", "none", "partial", "full"],
  autonomousNearHumans: TRI_STATE,
} as const;

export const FEASIBILITY_FACTORS = {
  networkProximity: { label: "Network proximity", options: ["unknown", "internet", "adjacent-network", "wireless-range", "local-host", "physical-only"] },
  authentication: { label: "Authentication required", options: ["unknown", "none", "default-or-shared", "single-factor", "strong"] },
  privileges: { label: "Privileges required", options: ["unknown", "none", "low", "high"] },
  userInteraction: { label: "User interaction", options: ["unknown", "none", "required"] },
  complexity: { label: "Exploitation complexity", options: ["unknown", "low", "moderate", "high"] },
  physicalAccess: { label: "Physical access", options: ["unknown", "not-required", "brief", "extended"] },
  targetKnowledge: { label: "Target knowledge needed", options: ["unknown", "public", "model-specific", "instance-specific"] },
  reliability: { label: "Exploitation reliability", options: ["unknown", "reliable", "intermittent", "theoretical"] },
} as const;
export type FeasibilityFactorId = keyof typeof FEASIBILITY_FACTORS;

export const CONFIDENCE_LEVELS = ["High", "Medium", "Low"] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

export const EVIDENCE_TYPES = [
  "Proof of concept", "Reproduction steps", "Network trace", "Firmware analysis", "System log",
  "Middleware analysis", "Physical testing", "Safety mechanism testing", "Report", "Other",
] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];
