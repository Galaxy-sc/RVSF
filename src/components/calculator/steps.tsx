"use client";
import { Plus, Trash2 } from "lucide-react";
import { CheckGroup, Select, TextArea, TextField } from "@/components/ui/fields";
import { Term } from "@/components/ui/Term";
import { CONFIDENCE_DEFINITIONS } from "@/core/scoring/scales";
import {
  CAPABILITIES, CONFIDENCE_LEVELS, ENVIRONMENTS, EVIDENCE_TYPES, EXPOSURE_OPTIONS, FEASIBILITY_FACTORS,
  OPERATIONAL_SCOPES, PATHWAY_STATES, PROPAGATION_STATES, ROBOT_CATEGORIES, TRI_STATE,
  type DimensionId, type FeasibilityFactorId,
} from "@/core/types/assessment";
import { newId } from "@/core/validation/io";
import { LIMITS, type Assessment } from "@/core/validation/schema";
import { DimensionPicker } from "./DimensionPicker";

export interface StepProps { a: Assessment; update: (recipe: (d: Assessment) => void) => void }

const Grid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-4 sm:grid-cols-2">{children}</div>;

function Dimension({ id, a, update }: StepProps & { id: DimensionId }) {
  return <DimensionPicker id={id} score={a.dimensions[id].score} justification={a.dimensions[id].justification}
    onScore={(s) => update((d) => { d.dimensions[id].score = s; })}
    onJustification={(v) => update((d) => { d.dimensions[id].justification = v; })} />;
}

export function VulnerabilityStep({ a, update }: StepProps) {
  const set = (k: keyof Assessment["vulnerability"]) => (v: string) => update((d) => { d.vulnerability[k] = v; });
  const v = a.vulnerability;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">Every field here is optional. A title and an attack path make the result much easier to review.</p>
      <Grid>
        <TextField label="Vulnerability title" value={v.title} onChange={set("title")} />
        <TextField label="Identifier (CVE, ticket, finding ID)" value={v.identifier} onChange={set("identifier")} />
        <TextField label="Affected component" value={v.component} onChange={set("component")} />
        <TextField label="Assessor" value={v.assessor} onChange={set("assessor")} />
      </Grid>
      <TextArea label="Description" value={v.description} onChange={set("description")} />
      <TextArea label="Exploitation path" value={v.attackPath} onChange={set("attackPath")}
        hint="From attacker entry point to affected component, step by step." placeholder="Entry point → vulnerable service → …" />
    </div>
  );
}

export function FeasibilityStep({ a, update }: StepProps) {
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-1 font-semibold">Supporting details</h3>
        <p className="mb-3 text-sm text-muted">These document your reasoning. They do not calculate the score: you choose it below.</p>
        <Grid>
          {(Object.keys(FEASIBILITY_FACTORS) as FeasibilityFactorId[]).map((k) => (
            <Select<string> key={k} label={FEASIBILITY_FACTORS[k].label} options={FEASIBILITY_FACTORS[k].options}
              value={a.feasibilityFactors[k]} onChange={(v) => update((d) => { (d.feasibilityFactors as Record<string, string>)[k] = v; })} />
          ))}
        </Grid>
      </div>
      <Dimension id="AF" a={a} update={update} />
    </div>
  );
}

export const CyberStep = (p: StepProps) => (
  <div className="space-y-4">
    <p className="text-sm text-muted">Score the digital effect only, including <Term id="middleware">middleware</Term> and control interfaces. Physical consequences are scored separately.</p>
    <Dimension id="CI" {...p} />
  </div>
);

export function ContextStep({ a, update }: StepProps) {
  const r = a.robot;
  const text = (k: "manufacturer" | "model" | "version") => (v: string) => update((d) => { d.robot[k] = v; });
  const physical = (k: keyof Assessment["robot"]["physical"], label: string, placeholder: string) =>
    <TextField key={k} label={label} placeholder={placeholder} value={r.physical[k]} onChange={(v) => update((d) => { d.robot.physical[k] = v; })} />;
  const exposure = <K extends keyof typeof EXPOSURE_OPTIONS>(k: K, label: string) =>
    <Select<string> label={label} options={EXPOSURE_OPTIONS[k]} value={r.humanExposure[k]}
      onChange={(v) => update((d) => { (d.robot.humanExposure as Record<string, string>)[k] = v; })} />;
  const safety = (k: Exclude<keyof Assessment["robot"]["safety"], "notes">, label: React.ReactNode) =>
    <Select label={label} options={TRI_STATE} value={r.safety[k]} onChange={(v) => update((d) => { d.robot.safety[k] = v; })} />;

  return (
    <div className="space-y-7">
      <p className="text-sm text-muted">Leave anything you do not know empty or “Unknown”. Do not estimate specifications you cannot source. The robot category never sets a score.</p>
      <section className="space-y-4">
        <h3 className="font-semibold">Robot information</h3>
        <Grid>
          <TextField label="Manufacturer" value={r.manufacturer} onChange={text("manufacturer")} />
          <TextField label="Robot model" value={r.model} onChange={text("model")} />
          <div>
            <label className="label" htmlFor="category">Robot category</label>
            <select id="category" className="input" value={r.category ?? ""}
              onChange={(e) => update((d) => { d.robot.category = (e.target.value || null) as Assessment["robot"]["category"]; })}>
              <option value="">Not specified</option>
              {ROBOT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <TextField label="Firmware / software version" value={r.version} onChange={text("version")} />
        </Grid>
        <TextArea label="Robot description" value={r.description} onChange={(v) => update((d) => { d.robot.description = v; })} />
      </section>
      <section className="space-y-4">
        <h3 className="font-semibold">Physical characteristics</h3>
        <p className="hint">Include units. Empty means unknown.</p>
        <Grid>
          {physical("mass", "Mass", "e.g. 65 kg")}
          {physical("dimensions", "Dimensions", "e.g. 1.7 × 0.5 × 0.3 m")}
          {physical("maxSpeed", "Maximum speed", "e.g. 2 m/s")}
          {physical("maxForce", "Maximum actuator force", "e.g. 150 N")}
          {physical("maxTorque", "Maximum torque", "e.g. 120 N·m")}
          {physical("payload", "Payload capacity", "e.g. 10 kg")}
          {physical("reach", "Reach", "e.g. 1.3 m")}
          {physical("mobility", "Mobility characteristics", "e.g. bipedal, tracked, fixed base")}
        </Grid>
      </section>
      <section className="space-y-4">
        <CheckGroup legend="Capabilities" options={CAPABILITIES} selected={r.capabilities} onChange={(v) => update((d) => { d.robot.capabilities = v; })} />
        {r.capabilities.includes("Other") && <TextField label="Other capability" value={r.otherCapability} onChange={(v) => update((d) => { d.robot.otherCapability = v; })} />}
        <CheckGroup legend="Deployment environment" options={ENVIRONMENTS} selected={r.environments} onChange={(v) => update((d) => { d.robot.environments = v; })} />
      </section>
      <section className="space-y-4">
        <h3 className="font-semibold">Human exposure</h3>
        <Grid>
          {exposure("proximity", "Typical human proximity")}
          {exposure("interactionFrequency", "Frequency of human interaction")}
          {exposure("vulnerableIndividuals", "Vulnerable individuals present")}
          {exposure("physicalSeparation", "Physical separation from humans")}
          {exposure("autonomousNearHumans", "Autonomous operation around humans")}
        </Grid>
      </section>
      <section className="space-y-4">
        <h3 className="font-semibold">Safety architecture</h3>
        <p className="text-sm text-muted">What counts as an <Term id="independentSafety">independent safety system</Term>? Answer “Yes” only for what you verified or can cite.</p>
        <Grid>
          {safety("independentController", "Independent safety controller")}
          {safety("hardwareProtection", "Hardware-level protection")}
          {safety("softwareRestrictions", "Software-based restrictions")}
          {safety("emergencyStop", "Emergency stop")}
          {safety("interlocks", "Safety interlocks")}
          {safety("documentedArchitecture", "Documented safety architecture")}
        </Grid>
        <TextArea label="Safety notes" value={r.safety.notes} onChange={(v) => update((d) => { d.robot.safety.notes = v; })} />
      </section>
    </div>
  );
}

export function PhysicalStep({ a, update }: StepProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-4">
        <p className="text-sm">First establish reachability: is there an <Term id="actuatorPathway">actuator pathway</Term> from this vulnerability?</p>
        <Select label="Actuator reachability" options={PATHWAY_STATES} value={a.reachability.actuatorPathway}
          onChange={(v) => update((d) => { d.reachability.actuatorPathway = v; })} />
        <TextArea label="Reachable robot components" value={a.reachability.reachableComponents}
          onChange={(v) => update((d) => { d.reachability.reachableComponents = v; })} />
      </div>
      <Dimension id="PI" a={a} update={update} />
    </div>
  );
}

export function OperationalStep({ a, update }: StepProps) {
  return (
    <div className="space-y-5">
      <Grid>
        <Select label="Operational scope" options={OPERATIONAL_SCOPES} value={a.reachability.operationalScope}
          onChange={(v) => update((d) => { d.reachability.operationalScope = v; })} />
        <Select label="Fleet propagation path" options={PROPAGATION_STATES} value={a.reachability.fleetPropagation}
          hint={<>Is there a credible <Term id="propagation">propagation path</Term>?</>}
          onChange={(v) => update((d) => { d.reachability.fleetPropagation = v; })} />
      </Grid>
      <Dimension id="OI" a={a} update={update} />
    </div>
  );
}

export const SafetyStep = (p: StepProps) => (
  <div className="space-y-4">
    <p className="text-sm text-muted">Consider the <Term id="estop">emergency stop</Term>, <Term id="interlock">interlocks</Term> and every <Term id="independentSafety">independent safety system</Term> recorded in the robot profile.</p>
    <Dimension id="SD" {...p} />
  </div>
);

export function ConfidenceAndEvidence({ a, update }: StepProps) {
  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="label"><Term id="confidence">Assessment confidence</Term></legend>
        <div className="grid gap-1.5 sm:grid-cols-3">
          {CONFIDENCE_LEVELS.map((level) => (
            <label key={level} className={`cursor-pointer border p-3 text-sm ${a.confidence.level === level ? "border-accent bg-raise" : "border-line"}`}>
              <span className="flex items-center gap-2 font-medium">
                <input type="radio" name="confidence" className="accent-[var(--color-accent)]" checked={a.confidence.level === level}
                  onChange={() => update((d) => { d.confidence.level = level; })} />
                {level}
              </span>
              <span className="mt-1 block text-muted">{CONFIDENCE_DEFINITIONS[level]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <TextArea label="Confidence rationale" value={a.confidence.rationale} onChange={(v) => update((d) => { d.confidence.rationale = v; })} />

      <div className="space-y-3">
        <h3 className="font-semibold">Evidence references</h3>
        <p className="hint">URLs, report names or test notes. Files are not uploaded or embedded.</p>
        {a.evidence.map((e, i) => (
          <div key={e.id} className="grid gap-3 border border-line p-3 sm:grid-cols-[14rem_1fr_auto]">
            <Select label={`Evidence ${i + 1} type`} options={EVIDENCE_TYPES} value={e.type} onChange={(v) => update((d) => { d.evidence[i].type = v; })} />
            <TextField label={`Evidence ${i + 1} reference`} value={e.reference} onChange={(v) => update((d) => { d.evidence[i].reference = v; })}
              hint={e.reference.trim() ? undefined : "Add a reference or remove this entry."} />
            <button type="button" className="btn self-end" aria-label={`Remove evidence ${i + 1}`} onClick={() => update((d) => { d.evidence.splice(i, 1); })}><Trash2 size={16} /></button>
            <div className="sm:col-span-3"><TextArea rows={2} label={`Evidence ${i + 1} notes`} value={e.notes} onChange={(v) => update((d) => { d.evidence[i].notes = v; })} /></div>
          </div>
        ))}
        <button type="button" className="btn" disabled={a.evidence.length >= LIMITS.evidence}
          onClick={() => update((d) => { d.evidence.push({ id: newId(), type: EVIDENCE_TYPES[0], reference: "", notes: "" }); })}>
          <Plus size={16} /> Add evidence
        </button>
      </div>
      <TextArea label="Assumptions" value={a.assumptions} onChange={(v) => update((d) => { d.assumptions = v; })} />
      <TextArea label="Limitations" value={a.limitations} onChange={(v) => update((d) => { d.limitations = v; })} />
    </div>
  );
}
