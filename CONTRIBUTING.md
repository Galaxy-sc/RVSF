# Contributing to RVSF

RVSF is experimental and needs scrutiny more than features.

## Useful contributions

- Scenarios where the score or band looks wrong, with your reasoning.
- Inter-assessor comparisons: the same finding scored by several people.
- Clearer level definitions.
- Bug reports and tests.

## Development

```bash
cd RVSF
npm install
npm run dev
```

Before opening a pull request, run `npm run check`.

## Rules

- Scoring logic lives in `src/core` and must not import React or browser APIs.
- Do not change the formula, weights, levels or boundaries without bumping the methodology version and updating the specification, documentation, changelog and tests.
- Changing a data field means bumping the schema version, then running `npm run schema`. Add a migration for older files.
- Do not add network calls or analytics. Assessment data stays in the browser.
- Never include real, unpublished vulnerability details in examples, tests or issues.
- Markdown must pass the repository's markdownlint configuration.
