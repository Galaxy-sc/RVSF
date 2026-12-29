# Method (CPSF 0.5, experimental)

Not validated. No independent expert evaluation has been completed. Passing tests show only that the code follows these rules.

## Three separate results

- **Exploitability** (attacks only, descriptive): Easy is network or adjacent with no barrier. Hard is physical access, or two or more barriers (high complexity, attack requirements, privileges, any user interaction). Everything else is Moderate. It does not feed Risk, so two flaws differing only in this get the same Risk.
- **Physical Impact**: the highest of four axes, assuming no safeguard. Defenses never change it.
- **Risk**: read per axis from impact and harm likelihood; the highest wins.

## CVSS input

The whole vector is validated: version prefix, every metric and value, all Base metrics, no duplicates, and metric order for 4.0 (3.x allows any order). Letter case is ignored. No CVSS score is computed. Only the Base exploitability metrics are read; Modified metrics are not applied.

| Metric | CVSS 3.0 and 3.1 | CVSS 4.0 |
|---|---|---|
| AV, AC, PR | Copied | Copied |
| AT (Attack Requirements) | Does not exist: left unknown | Copied to its own field, never into AC |
| UI | None or Required | None, Passive or Active, kept distinct |

Counting barriers is a CPSF-specific simplification, not a standard CVSS interpretation. For Exploitability, Required, Passive and Active each count as one barrier. This is a CPSF simplification, not a claim that they are equivalent. AC is also defined differently in 3.x and 4.0; CPSF copies the analyst's Low or High.

## Records

The vector (`CPS:0.5`) and link hold answers only. Evidence references and justifications are kept in browser saves, JSON and PDF. Missing records are flagged and never change a result. PDF supports Latin text only. Invalid vectors, including duplicate keys, are rejected whole.

## Impact levels

| Level | Human | Property | Environment | Operations |
|---|---|---|---|---|
| 1 | Negligible: minor injury at worst | Device only, repairable | Routine cleanup | Degraded, fallback covers it |
| 2 | Marginal: major injury | Device destroyed or nearby items damaged | On site, needs specialists | Non-essential service stopped, or essential service briefly disrupted and covered |
| 3 | Critical: loss of life | Room, vehicle or production cell lost | Leaves the site, recoverable | Essential local service lost beyond its tolerable time, with real consequences |
| 4 | Catastrophic: multiple deaths | Building or facility lost | Widespread or lasting | Essential regional service lost beyond its tolerable time, with severe consequences |

Human wording is adapted from the physical harm part of [SSVC Safety Impact](https://certcc.github.io/SSVC/reference/decision_points/safety_impact), which is based on IEC 61508 with modifications. The other columns are CPSF's own. For Operations weigh criticality, duration against what is tolerable, fallback and consequences. A missed recovery target alone does not set a level.

## Event likelihood

| Evidence \ Exposure | Open | Limited | Controlled |
|---|---|---|---|
| Actively exploited | Likely | Likely | Possible |
| Public exploit or PoC | Likely | Possible | Possible |
| Searched, none known | Possible | Unlikely | Unlikely |

"None known" is not proof of low probability: searches are incomplete, exploitation goes unreported and exploits can be private. Record when and where you searched, and reassess. If you have not searched, choose Unknown.

Non-malicious failures (software bugs, sensor, controller or mechanical failures, AI or autonomy failures and others; the type is recorded, not scored) use the trigger instead: Likely (seen in the field or routine), Possible (foreseeable in intended use), Unlikely (only outside intended conditions, none seen).

## Harm likelihood

| Event \ Path | Unobstructed | Conditional | Verified barrier |
|---|---|---|---|
| Likely | High | Medium | Low |
| Possible | Medium | Medium | Low |
| Unlikely | Low | Low | Low |

Conditional: harm also needs an independent circumstance the attacker or failure cannot choose or time. Count it once, in the trigger or in the path. A verified barrier is independent, tested for this harm, survives the scenario, cannot be bypassed and acts in time. Barriers do not stack.

## Risk matrix

| Impact \ Harm likelihood | Low | Medium | High |
|---|---|---|---|
| 1 | Low | Low | Medium |
| 2 | Low | Medium | High |
| 3 | Medium | High | Critical |
| 4 | High | Critical | Critical |

No impact means None.

## Unknowns, fleet, evidence

Every plausible value of an unknown is evaluated and a range is shown. Fleet reach and simultaneous harm are reported, never scored. Mass, speed and hazards are evidence: they raise a warning when they disagree with the chosen human impact.

## Assumptions and limitations

- All thresholds and matrix cells are judgements. Level 3 on one axis is treated as comparable to level 3 on another.
- Attack and failure likelihoods share one scale.
- A barrier is taken on the analyst's word; CPSF cannot test it.
- Not a replacement for safety analysis or CVSS.

## Validation still needed

Several domain experts should rate at least 30 real cases independently. Then measure their agreement, compare with the tables, test sensitivity to each cell and version every change.
