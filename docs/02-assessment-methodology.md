# Assessment methodology

1. Describe the vulnerability and write down the exploitation path.
2. Score Attack Feasibility and record the supporting factors.
3. Score Cybersecurity Impact.
4. Profile the robot, its environment, human exposure and safety architecture.
5. Establish actuator reachability, then score Physical Impact.
6. Establish operational scope and propagation, then score Operational Impact.
7. Score Safety Degradation.
8. State confidence, evidence, assumptions and limitations.

## Rules

- Score the demonstrated or credible path, not the worst thing the robot could ever do.
- Software compromise does not imply actuator control.
- Robot category and size never set a score by themselves.
- Do not assign fleet-wide impact without a credible propagation path.
- Unknown is not zero. A missing impact dimension yields a range (all unknowns at 0, then at 4), not a score.
- Confidence describes evidence quality and never changes a score.

## Consistency checks

The engine raises advisory warnings for answers that conflict, for example Physical Impact 2 or higher with no reachable actuator, fleet-wide scope without a propagation path, or High confidence without demonstration evidence. Warnings never change a score; the assessor decides.

## Confidence

| Level | Meaning |
|---|---|
| High | Directly demonstrated and repeatable |
| Medium | Supported by technical evidence but not fully demonstrated |
| Low | Based primarily on assumptions or incomplete information |

Useful evidence includes proof-of-concept references, reproduction steps, network traces, firmware analysis, system logs, middleware analysis, physical testing and safety mechanism testing. Never test motion on a robot without physical containment and a working, independent stop.
