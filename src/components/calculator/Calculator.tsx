"use client";
import { useEffect, useState } from "react";
import { applies, cpsScore, fromCvss, GROUPS, hazard, missing, parseVector, START, type Values } from "@/core/scoring/cps";

/** Keeps the "Open in calculator" links on the Examples page working. */
const EXAMPLES: Record<string, string> = {
  "consumer-root": "T:A/AV:A/AC:L/PR:N/UI:N/W:2/V:2/FL:N/TL:N/CT:N/AU:0/EX:A/NP:1/VP:N/PD:N/EN:N/SV:N/RV:Q/SS:E/HU:Y/DT:N/SP:O",
  "humanoid-motion": "T:A/AV:A/AC:L/PR:N/UI:N/W:4/V:2/FL:Y/TL:M/CT:F/AU:3/EX:A/NP:2/VP:N/PD:M/EN:N/SV:M/RV:I/SS:B/HU:Y/DT:N/SP:O",
  "industrial-arm": "T:A/AV:A/AC:H/PR:L/UI:N/W:5/V:3/FL:N/TL:M/CT:F/AU:0/EX:R/NP:1/VP:N/PD:H/EN:N/SV:M/RV:S/SS:E/HU:Y/DT:Y/SP:S",
  "amr-fleet": "T:A/AV:N/AC:L/PR:L/UI:N/W:4/V:2/FL:N/TL:N/CT:I/AU:3/EX:S/NP:1/VP:N/PD:M/EN:N/SV:M/RV:S/SS:E/HU:Y/DT:Y/SP:F",
  "service-telemetry": "T:A/AV:N/AC:L/PR:N/UI:N/W:3/V:2/FL:N/TL:N/CT:N/AU:0/EX:S/NP:1/VP:N/PD:N/EN:N/SV:N/RV:Q/SS:E/HU:Y/DT:N/SP:O",
};

const COLOR: Record<string, string> = { None: "none", Low: "low", Medium: "moderate", High: "high", Critical: "critical" };

export function Calculator() {
  const [values, setValues] = useState<Values>(START);
  const [cvss, setCvss] = useState("");
  const [message, setMessage] = useState("");
  const result = cpsScore(values);
  const left = missing(values).length;

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const text = EXAMPLES[query.get("example") ?? ""] ?? query.get("v");
    const start = text ? parseVector(text) : null;
    if (start) setValues(start);
  }, []);

  function importCvss(text: string) {
    setCvss(text);
    const found = fromCvss(text);
    if (found) setValues((old) => ({ ...old, ...found }));
    setMessage(!text ? "" : found ? "Attacker access filled from CVSS." : "Not a CVSS vector.");
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setMessage("Copied."); }
    catch { setMessage("Copy failed. Select the text and copy it."); }
  }

  return (
    <div className="wrap max-w-3xl space-y-4 py-8">
      <h1 className="h1">Calculator</h1>
      <label className="block">
        <span className="label">Have a CVSS vector? Paste it (optional)</span>
        <input className="input font-mono" value={cvss} onChange={(e) => importCvss(e.target.value)} placeholder="CVSS:3.1/AV:N/AC:L/PR:N/UI:N/..." />
      </label>

      {GROUPS.map((group) => (
        <section key={group.title} className="panel space-y-4">
          <h2 className="h2">{group.title}</h2>
          {group.metrics.filter((x) => applies(x.id, values)).map((x) => (
            <fieldset key={x.id}>
              <legend className="label">{x.label}</legend>
              <div className="flex flex-wrap gap-2">
                {x.options.map(([code, text]) => (
                  <button key={code} type="button" aria-pressed={values[x.id] === code} onClick={() => setValues((old) => ({ ...old, [x.id]: code }))}
                    className={values[x.id] === code ? "btn btn-primary" : "btn"}>{text}</button>
                ))}
              </div>
              {x.id === "HI" && values.HI === "X" && values.W && values.TL && <p className="hint">Estimated injury potential: {hazard(values)} of 4</p>}
            </fieldset>
          ))}
        </section>
      ))}

      <details className="panel text-sm">
        <summary className="cursor-pointer font-medium">How is the score calculated?</summary>
        <p className="mt-2 text-muted">The worst consequence (people, property, environment or service) sets the base, so a fatal risk is never averaged away. Control gained and recovery adjust it. Attacker access, or how often an AI failure is triggered, scales it. Safety system, human intervention, detection, spread and autonomy then move it up or down.</p>
      </details>

      <section className="panel sticky bottom-0 max-h-[45vh] overflow-auto" aria-live="polite">
        {result ? (
          <>
            <p className="text-3xl font-semibold" style={{ color: `var(--sev-${COLOR[result.severity]})` }}>
              <span data-testid="score">{result.score.toFixed(1)}</span> <span data-testid="severity">{result.severity}</span>
            </p>
            <p className="text-sm">Consequence {result.consequence} · Likelihood {result.likelihood} · Defenses {result.defense > 0 ? "+" : ""}{result.defense} · Driver: {result.driver}</p>
            <p data-testid="vector" className="mt-1 break-all font-mono text-xs text-muted">{result.vector}</p>
          </>
        ) : <p className="text-muted">{left} answers left to get a score.</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {result && <button className="btn" onClick={() => copy(result.vector)}>Copy vector</button>}
          {result && <button className="btn" onClick={() => copy(`${window.location.origin}${window.location.pathname}?v=${result.vector}`)}>Copy link</button>}
          <button className="btn" onClick={() => { setValues(START); setCvss(""); setMessage(""); }}>Reset</button>
          <span className="hint" role="status">{message}</span>
        </div>
        <p className="hint">Experimental score, not validated.</p>
      </section>
    </div>
  );
}
