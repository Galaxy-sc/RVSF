import type { Metadata } from "next";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return (
    <div className="wrap max-w-3xl py-10">
      <h1 className="h1">About CPSF</h1>
      <div className="prose-doc">
        <h2>Purpose</h2>
        <p>Conventional vulnerability severity can rate the same flaw alike on a toy and on a machine able to injure someone. CPSF keeps Exploitability, Physical Impact and Risk separate.</p>
        <h2>Scope</h2>
        <p>CPSF is an independent framework with its own method and engine. It is not a CVSS extension or integration. It does not replace functional safety analysis, risk assessment under machinery or robot safety standards, or penetration testing.</p>
        <h2>Development status</h2>
        <p>Version 0.5, experimental. The methodology has not been empirically validated, calibrated between assessors, or adopted as a standard. CPSF was started inside the OWASP Robotics Security Testing Guide repository; this does not imply endorsement as an OWASP standard.</p>
        <h2>Contributing</h2>
        <p>Read CONTRIBUTING.md, then open an issue or pull request in the <a className="link" href="https://github.com/Galaxy-sc/RVSF" target="_blank" rel="noopener noreferrer">repository</a>. Disagreement about matrix cells and level wording is especially useful when it comes with a concrete scenario.</p>
      </div>
    </div>
  );
}
