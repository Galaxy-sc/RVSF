# RVSF: Robotic Vulnerability Severity Framework

> **Provisional and experimental.** RVSF is not validated, standardized, or an official OWASP standard. Do not use it as the sole basis for a safety or release decision.

RVSF assesses the severity and consequences of security vulnerabilities affecting robots. A vulnerability that gives root on a small consumer robot should not automatically carry the same physical risk as one that commands a humanoid or an industrial arm.

It is an independent framework with its own method, engine and data format, not a CVSS extension. It was started inside the OWASP Robotics Security Testing Guide repository and now lives here.

**Live site:** <https://galaxy-sc.github.io/RVSF/>

## Objectives

- Keep attack feasibility, cybersecurity, physical, operational and safety consequences distinct.
- Make the exploitation path and reachable components explicit.
- Accept unknown values instead of forcing guesses.
- Produce deterministic, explainable, portable results.

## Features

- Guided eight-step calculator with live scores, tooltips, justifications and evidence references.
- Robot context profile covering physical traits, environment, human exposure and safety architecture.
- Results view with a five-axis chart, per-dimension reasons, point breakdown and consistency checks.
- Versioned JSON import and export with strict validation.
- PDF report, print view and copyable summary.
- Explicit local saving. No accounts, backend or third-party requests.

## Screenshots

![Results view](public/images/results.png)

![Calculator](public/images/calculator.png)

## Installation

Requires Node.js 22.12 or later.

```bash
git clone https://github.com/Galaxy-sc/RVSF.git
cd RVSF
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build      # static site in out/
npm start          # serves out/
```

Every push to `main` is tested and deployed to GitHub Pages. Enable it once under **Settings → Pages → Source → GitHub Actions**.

Next.js collects anonymous build telemetry by default. Run `npx next telemetry disable` to turn it off.

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Static build and local server |
| `npm run typecheck` | TypeScript checks |
| `npm test` | Unit and integration tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright); run `npm run build` first |
| `npm run schema` | Regenerate the JSON Schema after a data model change |
| `npm run check` | All of the above checks in order |

Playwright needs a browser once: `npx playwright install chromium`. To use an existing Chromium, set `CHROMIUM_PATH`.

## Scoring overview

Five dimensions, each 0 to 4 or unknown: Attack Feasibility (AF), Cybersecurity Impact (CI), Physical Impact (PI), Operational Impact (OI) and Safety Degradation (SD).

```text
I = 25 × (0.15 × CI + 0.35 × PI + 0.20 × OI + 0.30 × SD)
```

AF is reported separately and never enters I.

| Severity | Impact Score |
|---|---|
| None | exactly 0 |
| Low | above 0 and below 20 |
| Moderate | 20 to below 40 |
| High | 40 to below 60 |
| Critical | 60 to below 80 |
| Severe | 80 to 100 |

If any impact dimension is unknown, a range is shown and no severity is assigned. Full level definitions are in [docs](docs/03-scoring-dimensions.md) and the [specification](specification/v0.1.0.md).

## Project layout

```text
src/core/        types, scoring engine, validation (no UI dependencies)
src/lib/         calculator state, storage, report generation
src/components/  calculator, dashboard, layout, ui
src/app/         routes
src/data/        examples, glossary
docs/            documentation, rendered by the Documentation page
specification/   written specification and JSON Schema
tests/           unit, integration, end-to-end
```

## Security

- Imported files are size-limited, parsed as data, and validated against a strict schema. Unknown and prototype-related keys are rejected.
- Text is rendered through React escaping. Only `http` and `https` evidence references become links.
- A Content Security Policy is set with a meta tag in `src/app/layout.tsx`, because GitHub Pages cannot send custom headers. It allows inline scripts because Next.js hydration needs them.
- Saved assessments are **unencrypted** in browser storage. Do not save sensitive findings on shared machines.

## Current limitations

- The methodology is uncalibrated and inter-assessor agreement is unmeasured. See [limitations](docs/08-examples-and-limitations.md).
- PDF fonts cover Western European characters only; other scripts appear as `?`. Use Print, then Save as PDF.
- The interface is English only.
- One assessment per file; no comparison or portfolio view.
- Evidence is recorded as references; files are not attached.

## Roadmap (not implemented)

- Expert review and calibration of weights and boundaries.
- Inter-assessor reliability study.
- Guidance per robot category.
- Unicode font embedding in PDF reports.
- A command-line scorer built on `src/core`.
- Links between RSTG test cases and RVSF assessments.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

The software is licensed under [Apache License 2.0](LICENSE). The RVSF text in `docs/` and `specification/` may also be used under CC BY-SA 4.0.
