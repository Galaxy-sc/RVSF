# Examples and limitations

The Examples page contains five fictional, editable scenarios: a consumer robot, a humanoid, an industrial arm, a warehouse mobile robot and a service robot. They illustrate the method and are not benchmarks.

## Known limitations of the method

- Weights and boundaries have not been calibrated against incident data or expert panels.
- Agreement between assessors has not been measured.
- The levels are ordinal. Weighting and adding them treats the steps as equal, which is a simplification.
- The sum is compensatory. PI 4 with every other dimension 0 gives 35 (Moderate). PI 4 with SD 4 gives 65 (Critical). The application flags PI 4 for individual review.
- Severe (80 or more) is unreachable unless both PI and SD are at least 2, because CI and OI together with one of PI or SD cannot reach it.
- Attack Feasibility has no combined reading with impact; prioritisation needs both.
- Likelihood of people being present is judged inside PI, not scored separately.
- Reproducible arithmetic does not make the inputs objective.
