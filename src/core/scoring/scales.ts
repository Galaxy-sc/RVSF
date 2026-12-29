/** Metric definitions for methodology 0.1.0. The UI, PDF and methodology page all read from here. */
import type { DimensionId, Score } from "../types/assessment";

export interface Level { score: Score; label: string; description: string }
export interface DimensionDefinition {
  id: DimensionId;
  name: string;
  question: string;
  considerations: string[];
  levels: Level[];
  caution: string;
}

const levels = (rows: [string, string][]): Level[] =>
  rows.map(([label, description], i) => ({ score: i as Score, label, description }));

export const DIMENSIONS: Record<DimensionId, DimensionDefinition> = {
  AF: {
    id: "AF", name: "Attack Feasibility",
    question: "How hard is it to carry out the exploitation path?",
    considerations: ["Network proximity", "Authentication requirements", "Required privileges", "User interaction", "Exploitation complexity", "Physical access", "Required target knowledge", "Exploitation reliability"],
    caution: "Attack Feasibility is reported on its own and never enters the Impact Score.",
    levels: levels([
      ["Not Exploitable", "No demonstrated practical exploitation path"],
      ["Very Difficult", "Requires highly restrictive conditions"],
      ["Difficult", "Requires specific access or multiple prerequisites"],
      ["Practical", "Feasible under common deployment conditions"],
      ["Trivial", "Requires minimal effort and readily available access"],
    ]),
  },
  CI: {
    id: "CI", name: "Cybersecurity Impact",
    question: "What does the attacker gain or break in the digital system?",
    considerations: ["Confidentiality", "Integrity", "Availability", "Privilege escalation", "Firmware compromise", "Operating system compromise", "Middleware compromise", "Control interface access", "Persistence"],
    caution: "Root-level execution does not automatically establish physical control.",
    levels: levels([
      ["None", "No meaningful cybersecurity impact"],
      ["Low", "Limited information exposure or minor disruption"],
      ["Moderate", "Meaningful data access or service disruption"],
      ["High", "Significant compromise of system integrity, availability, or confidentiality"],
      ["Critical", "Full compromise of critical components or privileged execution"],
    ]),
  },
  PI: {
    id: "PI", name: "Physical Impact",
    question: "What credible physical consequence can this path cause?",
    considerations: ["Collision", "Uncontrolled movement", "Manipulation", "Actuator behavior", "Force and torque", "Speed and acceleration", "Payload and tools", "Workspace and reach", "Human proximity", "Environmental hazards"],
    caution: "Assess credible consequences through components the attacker can reach, not hypothetical worst cases.",
    levels: levels([
      ["None", "No credible physical consequence"],
      ["Negligible", "Minor disturbance without credible injury"],
      ["Limited", "Potential minor injury or localized damage"],
      ["Serious", "Potential serious injury or substantial equipment damage"],
      ["Critical", "Credible potential for life-threatening injury, permanent disability, or catastrophic consequences"],
    ]),
  },
  OI: {
    id: "OI", name: "Operational Impact",
    question: "How badly is the robot's mission, or the fleet's, disrupted?",
    considerations: ["Navigation", "Localization", "Manipulation", "Autonomous operation", "Mission interruption", "Recovery requirements", "Fleet-level consequences", "Supporting infrastructure"],
    caution: "Do not assign fleet-wide impact without a credible propagation path.",
    levels: levels([
      ["None", "No meaningful disruption"],
      ["Minor", "Temporary degradation of a non-critical function"],
      ["Moderate", "Loss of important functionality"],
      ["Major", "Significant disruption of the primary mission"],
      ["Critical", "Complete operational failure or substantial fleet-wide consequences"],
    ]),
  },
  SD: {
    id: "SD", name: "Safety Degradation",
    question: "How far are the protections against hazards weakened?",
    considerations: ["Emergency stop", "Protective stopping", "Collision detection", "Speed and force limitations", "Geofencing", "Human detection", "Safety interlocks", "Independent safety controllers", "Hardware-level protections"],
    caution: "Distinguish ordinary software controls from genuinely independent safety systems.",
    levels: levels([
      ["None", "Safety mechanisms remain unaffected"],
      ["Minor", "Limited degradation with independent protections remaining effective"],
      ["Moderate", "One or more safety functions are weakened"],
      ["Major", "Important safety mechanisms can be bypassed or disabled"],
      ["Critical", "Essential safety protections can be compromised without demonstrated independent protection preventing the hazard"],
    ]),
  },
};

export const CONFIDENCE_DEFINITIONS = {
  High: "Directly demonstrated and repeatable.",
  Medium: "Supported by technical evidence but not fully demonstrated.",
  Low: "Based primarily on assumptions or incomplete information.",
} as const;
