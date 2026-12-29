# Scoring dimensions

Each dimension is an integer from 0 to 4, or unknown.

## Attack Feasibility (AF)

| Score | Classification | Description |
|---|---|---|
| 0 | Not Exploitable | No demonstrated practical exploitation path |
| 1 | Very Difficult | Requires highly restrictive conditions |
| 2 | Difficult | Requires specific access or multiple prerequisites |
| 3 | Practical | Feasible under common deployment conditions |
| 4 | Trivial | Requires minimal effort and readily available access |

Consider: network proximity, authentication requirements, required privileges, user interaction, exploitation complexity, physical access, required target knowledge, exploitation reliability.

Attack Feasibility is reported on its own and never enters the Impact Score.

## Cybersecurity Impact (CI)

| Score | Classification | Description |
|---|---|---|
| 0 | None | No meaningful cybersecurity impact |
| 1 | Low | Limited information exposure or minor disruption |
| 2 | Moderate | Meaningful data access or service disruption |
| 3 | High | Significant compromise of system integrity, availability, or confidentiality |
| 4 | Critical | Full compromise of critical components or privileged execution |

Consider: confidentiality, integrity, availability, privilege escalation, firmware compromise, operating system compromise, middleware compromise, control interface access, persistence.

Root-level execution does not automatically establish physical control.

## Physical Impact (PI)

| Score | Classification | Description |
|---|---|---|
| 0 | None | No credible physical consequence |
| 1 | Negligible | Minor disturbance without credible injury |
| 2 | Limited | Potential minor injury or localized damage |
| 3 | Serious | Potential serious injury or substantial equipment damage |
| 4 | Critical | Credible potential for life-threatening injury, permanent disability, or catastrophic consequences |

Consider: collision, uncontrolled movement, manipulation, actuator behavior, force and torque, speed and acceleration, payload and tools, workspace and reach, human proximity, environmental hazards.

Assess credible consequences through components the attacker can reach, not hypothetical worst cases.

## Operational Impact (OI)

| Score | Classification | Description |
|---|---|---|
| 0 | None | No meaningful disruption |
| 1 | Minor | Temporary degradation of a non-critical function |
| 2 | Moderate | Loss of important functionality |
| 3 | Major | Significant disruption of the primary mission |
| 4 | Critical | Complete operational failure or substantial fleet-wide consequences |

Consider: navigation, localization, manipulation, autonomous operation, mission interruption, recovery requirements, fleet-level consequences, supporting infrastructure.

Do not assign fleet-wide impact without a credible propagation path.

## Safety Degradation (SD)

| Score | Classification | Description |
|---|---|---|
| 0 | None | Safety mechanisms remain unaffected |
| 1 | Minor | Limited degradation with independent protections remaining effective |
| 2 | Moderate | One or more safety functions are weakened |
| 3 | Major | Important safety mechanisms can be bypassed or disabled |
| 4 | Critical | Essential safety protections can be compromised without demonstrated independent protection preventing the hazard |

Consider: emergency stop, protective stopping, collision detection, speed and force limitations, geofencing, human detection, safety interlocks, independent safety controllers, hardware-level protections.

Distinguish ordinary software controls from genuinely independent safety systems.
