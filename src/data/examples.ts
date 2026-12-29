/** Illustrative, fictional scenarios. They are not validated benchmark scores. */
import type { Score } from "@/core/types/assessment";
import { emptyAssessment } from "@/core/validation/io";
import type { Assessment } from "@/core/validation/schema";

interface Spec {
  id: string;
  name: string;
  summary: string;
  vulnerability: Partial<Assessment["vulnerability"]>;
  factors: Partial<Assessment["feasibilityFactors"]>;
  reachability: Assessment["reachability"];
  robot: Partial<Omit<Assessment["robot"], "physical" | "humanExposure" | "safety">> & {
    physical?: Partial<Assessment["robot"]["physical"]>;
    humanExposure?: Partial<Assessment["robot"]["humanExposure"]>;
    safety?: Partial<Assessment["robot"]["safety"]>;
  };
  scores: Record<"AF" | "CI" | "PI" | "OI" | "SD", [Score, string]>;
  confidence: Assessment["confidence"];
  assumptions: string;
  evidence?: Assessment["evidence"];
}

function build(s: Spec): Assessment {
  const base = emptyAssessment("2026-01-01T00:00:00.000Z", `example-${s.id}`);
  return {
    ...base,
    vulnerability: { ...base.vulnerability, ...s.vulnerability },
    feasibilityFactors: { ...base.feasibilityFactors, ...s.factors },
    reachability: s.reachability,
    robot: {
      ...base.robot, ...s.robot,
      physical: { ...base.robot.physical, ...s.robot.physical },
      humanExposure: { ...base.robot.humanExposure, ...s.robot.humanExposure },
      safety: { ...base.robot.safety, ...s.robot.safety },
    },
    dimensions: Object.fromEntries(
      Object.entries(s.scores).map(([k, [score, justification]]) => [k, { score, justification }]),
    ) as Assessment["dimensions"],
    confidence: s.confidence,
    evidence: s.evidence ?? [],
    assumptions: s.assumptions,
    limitations: "Fictional scenario for demonstrating the method. Not a finding about any real product.",
  };
}

const SPECS: Spec[] = [
  {
    id: "consumer-root",
    name: "Consumer robot: root shell without motion access",
    summary: "Root-level code execution on a small home robot. No demonstrated path to locomotion or actuators.",
    vulnerability: { title: "Unauthenticated root shell on debug service", identifier: "EXAMPLE-001", component: "Companion computer (Linux)", description: "A debug service listening on the home network grants a root shell.", attackPath: "LAN → debug port → root shell. Motor controller sits on a separate microcontroller; no command path from Linux was demonstrated." },
    factors: { networkProximity: "adjacent-network", authentication: "none", privileges: "none", userInteraction: "none", complexity: "low", physicalAccess: "not-required", targetKnowledge: "public", reliability: "reliable" },
    reachability: { actuatorPathway: "not-reachable", reachableComponents: "Linux host, camera service, companion app API.", fleetPropagation: "none", operationalScope: "single-robot" },
    robot: { manufacturer: "Example Home Co.", model: "Pebble Mini", category: "Consumer Robot", version: "2.4.1", description: "Small wheeled home companion.", physical: { mass: "1.2 kg", maxSpeed: "0.3 m/s" }, capabilities: ["Locomotion", "Human interaction"], environments: ["Residential"], humanExposure: { proximity: "direct-contact", interactionFrequency: "frequent", vulnerableIndividuals: "yes", physicalSeparation: "none" }, safety: { softwareRestrictions: "yes" } },
    scores: {
      AF: [4, "No authentication; a single connection from the home network is enough."],
      CI: [4, "Full privileged execution on the main computer."],
      PI: [0, "No demonstrated access to locomotion or actuator interfaces."],
      OI: [2, "The attacker can disable companion features until the device is reflashed."],
      SD: [0, "No safety function runs on the compromised host."],
    },
    confidence: { level: "Medium", rationale: "Shell access reproduced; motor isolation inferred from firmware layout." },
    assumptions: "The motor microcontroller accepts no commands or firmware updates from the Linux host.",
  },
  {
    id: "humanoid-motion",
    name: "Humanoid robot: unauthenticated motion command execution",
    summary: "Execution on the control system with demonstrated motion commands and bypass of protective restrictions.",
    vulnerability: { title: "Unauthenticated execution on whole-body control service", identifier: "EXAMPLE-002", component: "Motion control service", description: "The control service accepts unauthenticated requests that execute on the control computer.", attackPath: "Wireless network → control service → motion command interface → joint actuators; software speed and keep-out limits can be rewritten." },
    factors: { networkProximity: "adjacent-network", authentication: "none", privileges: "none", userInteraction: "none", complexity: "moderate", physicalAccess: "not-required", targetKnowledge: "model-specific", reliability: "reliable" },
    reachability: { actuatorPathway: "demonstrated", reachableComponents: "Control computer, motion API, software limit configuration.", fleetPropagation: "none", operationalScope: "single-robot" },
    robot: { manufacturer: "Example Dynamics", model: "Atria H1", category: "Humanoid Robot", version: "1.8.0", description: "Full-size bipedal research and service platform.", physical: { mass: "65 kg", dimensions: "1.7 m tall", maxSpeed: "2 m/s", payload: "10 kg", reach: "0.7 m", mobility: "Bipedal" }, capabilities: ["Locomotion", "Navigation", "Object manipulation", "Human interaction", "Autonomous decision-making"], environments: ["Commercial", "Laboratory"], humanExposure: { proximity: "shared-workspace", interactionFrequency: "frequent", physicalSeparation: "none", autonomousNearHumans: "yes" }, safety: { independentController: "unknown", hardwareProtection: "unknown", softwareRestrictions: "yes", emergencyStop: "yes" } },
    scores: {
      AF: [3, "Feasible from the same wireless network in a typical deployment; needs model knowledge."],
      CI: [4, "Privileged execution and control interface access."],
      PI: [4, "Commanded movement of a 65 kg platform beside people can cause a fall or strike with life-threatening potential."],
      OI: [4, "The attacker can take over or halt all operation; recovery needs manual intervention."],
      SD: [3, "Software speed and keep-out restrictions are bypassed. A wireless emergency stop exists and was not defeated."],
    },
    confidence: { level: "Medium", rationale: "Motion commands demonstrated on a suspended robot; harm with people present was not tested." },
    assumptions: "The robot operates untethered within reach of people.",
  },
  {
    id: "industrial-arm",
    name: "Industrial arm: program modification behind an independent safety PLC",
    summary: "An engineering-network attacker alters motion programs; fencing and a safety PLC remain effective.",
    vulnerability: { title: "Unsigned program upload on robot controller", identifier: "EXAMPLE-003", component: "Robot controller", description: "Motion programs can be replaced with low-privilege credentials.", attackPath: "Engineering VLAN → controller file service → program replaced → executes in next automatic cycle." },
    factors: { networkProximity: "adjacent-network", authentication: "default-or-shared", privileges: "low", userInteraction: "none", complexity: "moderate", physicalAccess: "not-required", targetKnowledge: "model-specific", reliability: "reliable" },
    reachability: { actuatorPathway: "demonstrated", reachableComponents: "Controller programs and I/O. Safety PLC is on a separate, unreachable circuit.", fleetPropagation: "plausible", operationalScope: "multiple-robots" },
    robot: { manufacturer: "Example Automation", model: "IR-210", category: "Industrial Robot", version: "7.2", physical: { mass: "1,100 kg", payload: "210 kg", reach: "2.7 m" }, capabilities: ["Object manipulation", "Attached tools"], environments: ["Industrial", "Restricted environment"], humanExposure: { proximity: "nearby", interactionFrequency: "occasional", physicalSeparation: "full" }, safety: { independentController: "yes", hardwareProtection: "yes", emergencyStop: "yes", interlocks: "yes", documentedArchitecture: "yes" } },
    scores: {
      AF: [2, "Needs a foothold on the engineering network and shared credentials."],
      CI: [3, "Integrity of motion programs is lost."],
      PI: [3, "Altered paths can destroy tooling and the cell; people are excluded during automatic mode."],
      OI: [3, "The production cell stops until programs are restored and revalidated."],
      SD: [1, "Software zones can be changed; fence interlock and safety PLC remain effective."],
    },
    confidence: { level: "Medium", rationale: "Upload reproduced offline; collision consequences estimated from cell layout." },
    assumptions: "The safety PLC and fence interlocks work as documented.",
  },
  {
    id: "amr-fleet",
    name: "Warehouse AMR: fleet manager map poisoning",
    summary: "A fleet-manager flaw pushes a bad map to every mobile robot; onboard safety scanners keep working.",
    vulnerability: { title: "Missing authorization on fleet map API", identifier: "EXAMPLE-004", component: "Fleet management server", description: "Any authenticated user can publish a map to the whole fleet.", attackPath: "Low-privilege web account → map API → automatic distribution to all robots." },
    factors: { networkProximity: "adjacent-network", authentication: "single-factor", privileges: "low", userInteraction: "none", complexity: "low", targetKnowledge: "model-specific", reliability: "reliable" },
    reachability: { actuatorPathway: "plausible", reachableComponents: "Fleet server, onboard navigation map.", fleetPropagation: "demonstrated", operationalScope: "fleet-wide" },
    robot: { manufacturer: "Example Logistics", model: "Carrier 500", category: "Autonomous Mobile Robot (AMR)", physical: { mass: "140 kg", payload: "500 kg", maxSpeed: "1.8 m/s" }, capabilities: ["Locomotion", "Navigation", "Autonomous decision-making"], environments: ["Industrial"], humanExposure: { proximity: "shared-workspace", interactionFrequency: "frequent", physicalSeparation: "partial", autonomousNearHumans: "yes" }, safety: { independentController: "yes", hardwareProtection: "yes", emergencyStop: "yes" } },
    scores: {
      AF: [3, "Any operator account can exploit it."],
      CI: [3, "Integrity of fleet-wide navigation data is lost."],
      PI: [2, "Robots may be routed into racking or ramps; scanners still stop them for people."],
      OI: [4, "Every robot receives the map; the warehouse operation halts."],
      SD: [2, "Keep-out zones defined in the map are weakened; scanner-based protective stop is unaffected."],
    },
    confidence: { level: "Medium", rationale: "Map distribution demonstrated in staging." },
    assumptions: "Safety laser scanners are certified and configured independently of the map.",
  },
  {
    id: "service-telemetry",
    name: "Service robot: exposed telemetry",
    summary: "Read-only exposure of position and usage data with no control path.",
    vulnerability: { title: "Unauthenticated telemetry endpoint", identifier: "EXAMPLE-005", component: "Telemetry service", description: "Position and task history can be read without authentication.", attackPath: "Guest network → telemetry HTTP endpoint (read only)." },
    factors: { networkProximity: "adjacent-network", authentication: "none", privileges: "none", userInteraction: "none", complexity: "low", physicalAccess: "not-required", reliability: "reliable" },
    reachability: { actuatorPathway: "not-reachable", reachableComponents: "Telemetry service only.", fleetPropagation: "none", operationalScope: "single-robot" },
    robot: { manufacturer: "Example Hospitality", model: "Porter S", category: "Service Robot", capabilities: ["Navigation", "Human interaction"], environments: ["Commercial", "Public spaces"] },
    scores: {
      AF: [4, "A browser on the guest network is sufficient."],
      CI: [2, "Meaningful operational data is disclosed."],
      PI: [0, "Read-only interface."],
      OI: [0, "No function is disrupted."],
      SD: [0, "No safety function is involved."],
    },
    confidence: { level: "High", rationale: "Directly observed and repeatable." },
    assumptions: "The endpoint exposes no write methods.",
    evidence: [{ id: "ev-1", type: "Reproduction steps", reference: "Test note TN-5 (fictional): GET the telemetry endpoint from the guest network.", notes: "" }],
  },
];

export const EXAMPLES = SPECS.map((s) => ({ id: s.id, name: s.name, summary: s.summary, assessment: build(s) }));
