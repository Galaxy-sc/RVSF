# Contributing to CPSF

CPSF is experimental and needs scrutiny more than features.

## Useful contributions

- Scenarios where the score or band looks wrong, with your reasoning.
- Inter-assessor comparisons: the same finding scored by several people.
- Clearer level definitions.
- Bug reports and tests.

## Development

```bash
npm install
npm run dev
```

Before opening a pull request, run `npm run check`.

## Rules

- Scoring lives in `src/core/cps.ts`. A table change needs a new version, plus docs and tests.
- No network calls or analytics.
- Never include real, unpublished vulnerability details.
