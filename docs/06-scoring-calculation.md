# Scoring calculation

```text
I = 25 × (0.15 × CI + 0.35 × PI + 0.20 × OI + 0.30 × SD)
```

I is the Impact Score from 0 to 100. Attack Feasibility is reported separately and is never combined with it.

The engine computes the equivalent `(3·CI + 7·PI + 4·OI + 6·SD) × 1.25`, so every score is an exact multiple of 1.25 with no rounding.

| Example | CI | PI | OI | SD | I | Severity |
|---|---|---|---|---|---|---|
| Consumer robot root shell | 4 | 0 | 2 | 0 | 25 | Moderate |
| Humanoid motion commands | 4 | 4 | 4 | 3 | 92.5 | Severe |

## Unknown values

If any of CI, PI, OI or SD is unknown, no score or severity is issued. The range is reported instead.
