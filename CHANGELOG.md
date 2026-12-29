# Changelog

## 0.5.0

- Non-malicious failures of any kind; CVSS 3.x and 4.0 read separately, with Attack Requirements as its own field.
- Whole-vector CVSS validation; fields that contradict the cause or impact reject a CPSF vector.
- Strict vector parsing; evidence and justification fields.
- JSON export and import, PDF report and browser saving on the new data model.
- Not restored: opening 0.1 files or saves, and the old report layout with its consistency checks.

## 0.4.0 (breaking)

- One method with separate Exploitability, Physical Impact and Risk; unknowns give ranges.
- Removed the five-dimension engine, specification, eight-step form, old JSON, PDF and saving code. Old files and vectors are not compatible.

## 0.1.0 (unreleased)

### Added

- Methodology 0.1.0: five dimensions, weighted Impact Score, separate Attack Feasibility.
- Scoring engine with consistency checks and unknown-value ranges.
- Assessment schema 1.0.0 with a published JSON Schema.
- Web application: overview, guided calculator, results, methodology, documentation, examples, about.
- JSON import and export, PDF report, print view, text summary, local saving.

### Notes

- Severity bands are defined as half-open intervals. The formula is unchanged from the proposal.
