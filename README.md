# CPSF: Cyber-Physical Severity Framework

> **Experimental.** Not validated, calibrated or reviewed by independent experts. Not an official OWASP standard.

CPSF assesses vulnerabilities and non-malicious failures in cyber-physical systems as three separate results: **Exploitability**, **Physical Impact** and **Risk**. The rules are in [docs/01-method.md](docs/01-method.md). It was formerly RVSF and was started inside the OWASP Robotics Security Testing Guide repository.

**Live site:** <https://galaxy-sc.github.io/RVSF/> (updated from `main`)

## Install and develop

Requires Node.js 22.12 or later.

```bash
git clone https://github.com/Galaxy-sc/RVSF.git
cd RVSF
npm install
npm run dev          # http://localhost:3000
```

## Build and test

```bash
npm run typecheck
npm test             # unit tests
npm run build        # static site in out/
npm start            # serves out/
npx playwright install chromium
npm run test:e2e     # needs a build first
npm run check        # typecheck, unit tests, build, browser test
```

Every push to `main` is tested and deployed with GitHub Pages (**Settings → Pages → Source → GitHub Actions**). For a local build of the Pages version, set `GITHUB_PAGES=true` and `PAGES_BASE_PATH=/RVSF`.

## Project structure

| Path | Contents |
|---|---|
| `src/core/cps.ts` | Scoring tables, questions and evidence warning |
| `src/core/cvss.ts` | CVSS vector validation |
| `src/core/io.ts` | CPSF vector and JSON formats, record gaps |
| `src/lib/report.ts` | PDF report and browser storage |
| `src/components` | Calculator and layout |
| `src/app` | Pages |
| `src/data/scenarios.ts` | Example scenarios, also used as tests |
| `tests` | Unit and browser tests |

## Storage and privacy

The app has no backend and sends no assessment data anywhere. GitHub Pages, as the host, receives ordinary web requests.

- **Saved assessments** are unencrypted in the browser's `localStorage`. They stay on that browser and device, and are lost if site data is cleared. Export JSON to keep a copy.
- **Shared origin:** storage is per origin, not per path. Other sites published under `galaxy-sc.github.io` can read these saves.
- **Links** carry the answers in the URL (not the notes), so they can appear in browser history and server logs.
- **JSON and PDF files** contain your notes in plain text.

## Security considerations

Do not record unpublished vulnerability details, secrets or customer names on a shared or unmanaged computer. Anyone using the same browser profile can open saved assessments; delete them when finished, or do not use Save. Imported files and links are validated and their stored results are recomputed, but their notes are only as trustworthy as their author. The Content Security Policy is a meta tag and allows inline scripts, which Next.js needs.

## Methodology limitations

- Thresholds, matrix cells and level definitions are judgements without independent validation.
- "Verified barrier" rests on the analyst's word.
- Counting AC, AT, PR and UI as barriers is a CPSF simplification, not a CVSS interpretation.
- Exploitability does not feed Risk.
- No known exploit is not proof that exploitation is unlikely.
- Not a replacement for safety analysis, CVSS or penetration testing.
- The PDF supports Latin text only. Files from RVSF 0.1 cannot be opened.

## License

The software is licensed under [Apache License 2.0](LICENSE). The text in `docs/` may also be used under CC BY-SA 4.0.
