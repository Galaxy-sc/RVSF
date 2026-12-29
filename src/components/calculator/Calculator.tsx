"use client";
import { useEffect, useState } from "react";
import { assess, AXES, AXIS, LEVELS, PATHS, QUESTIONS, warnings, type Values } from "@/core/cps";
import { fromCvss } from "@/core/cvss";
import { fromJson, HAZARDS, NOTES, parseVector, recordGaps, toJson, toVector, type Notes } from "@/core/io";
import { downloadPdf, loadSaved, pdfSafe, storeSaved, type Saved } from "@/lib/report";

const START: Values = { T: "A" };
const COLOR = ["none", "low", "moderate", "high", "critical"];

export function Calculator() {
  const [v, setV] = useState<Values>(START);
  const [notes, setNotes] = useState<Notes>({});
  const [copied, setCopied] = useState("");
  const [saved, setSaved] = useState<Saved[]>([]);
  const [cvss, setCvss] = useState("");
  const set = (patch: Values) => { setV((old) => ({ ...old, ...patch })); setCopied(""); };
  useEffect(() => {
    try { setSaved(loadSaved()); } catch { setCopied("Saved assessments cannot be read in this browser."); }
    const text = new URLSearchParams(window.location.search).get("v");
    if (text === null) return;
    const found = parseVector(text);
    if (found) setV(found);
    else setCopied("The shared link is invalid or from an unsupported version. Nothing was loaded.");
  }, []);

  function open(text: string) {
    const found = fromJson(text);
    if (!found) return setCopied("Not a valid CPSF 0.5 assessment. Nothing was loaded.");
    setV(found.values); setNotes(found.notes); setCopied("Assessment loaded.");
  }
  function keep(change: (list: Saved[]) => Saved[], done: string) {
    try { const next = change(loadSaved()); storeSaved(next); setSaved(next); setCopied(done); }
    catch { setCopied("Could not save in this browser. Export JSON instead."); }
  }
  function exportJson() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toJson(v, notes)], { type: "application/json" }));
    a.download = "cpsf-assessment.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  const noteField = (key: keyof Notes) => (
    <label className="block"><span className="label">{NOTES[key]}</span>
      <textarea className="input" rows={2} value={notes[key] ?? ""} onChange={(e) => setNotes((old) => ({ ...old, [key]: e.target.value }))} /></label>
  );
  const r = assess(v);
  const warns = warnings(v);
  const fail = v.T === "F";

  const pick = (id: string, label: string, options: [string, string][]) => (
    <label key={id} className="block">
      <span className="label">{label}</span>
      <select className="input" value={v[id] ?? "?"} onChange={(e) => set({ [id]: e.target.value })}>
        <option value="?">Unknown</option>
        {options.map(([code, text]) => <option key={code} value={code}>{text}</option>)}
      </select>
    </label>
  );
  const ask = (id: string) => pick(id, QUESTIONS[id]!.label, QUESTIONS[id]!.options);
  const box = (title: string, children: React.ReactNode) => <section className="panel space-y-3"><h2 className="h2">{title}</h2>{children}</section>;
  const hazards = v.HZ?.split(",") ?? [];
  const color = (level: string) => ({ color: `var(--sev-${COLOR[LEVELS.indexOf(level as (typeof LEVELS)[number])]})` });

  return (
    <div className="wrap max-w-3xl space-y-4 py-8">
      <h1 className="h1">Calculator</h1>
      {pick("T", "Cause", [["A", "Attack"], ["F", "Non-malicious failure"]])}
      {fail && <>{ask("FT")}<p className="hint">Software bugs, sensor, controller or mechanical failures, AI or autonomy failures and other non-malicious causes.</p></>}
      {!fail && box("Exploitability", <>
        <label className="block"><span className="label">Paste a CVSS 3.x or 4.0 vector (optional)</span>
          <input className="input font-mono" value={cvss} onChange={(e) => {
            const text = e.target.value; setCvss(text);
            const f = fromCvss(text);
            if (f.ok) set({ AT: undefined, ...f.values });
          }} /></label>
        {cvss && <p className="hint" role="status">{(() => {
          const f = fromCvss(cvss);
          if (!f.ok) return `Not loaded. ${f.error}`;
          return `Valid CVSS ${f.version} vector; only Base exploitability metrics are read.${f.version === "4.0" ? "" : " 3.x has no Attack Requirements, so answer that yourself."}${f.overrides ? " Modified environmental metrics are not applied." : ""}`;
        })()}</p>}
        {["AV", "AC", "AT", "PR", "UI"].map(ask)}
        <p className="hint">Exploitability is a CPSF-specific simplification: it counts high AC, present AT, required PR and any UI as barriers. CVSS does not interpret these metrics this way.</p>
      </>)}
      {box("Physical Impact, without any safeguard", <>{AXES.map((a) => pick(a, AXIS[a].name, AXIS[a].options))}{noteField("impact")}</>)}
      {box("Physical evidence (never scored)", <>
        <div className="grid grid-cols-2 gap-3">
          {[["W", "Moving mass, kg"], ["V", "Top speed, m/s"]].map(([id, label]) => (
            <label key={id} className="block"><span className="label">{label}</span>
              <input type="number" min="0" className="input" value={v[id!] ?? ""} onChange={(e) => set({ [id!]: e.target.value })} /></label>
          ))}
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          {HAZARDS.map((h) => <label key={h} className="flex gap-1.5"><input type="checkbox" checked={hazards.includes(h)}
            onChange={() => set({ HZ: (hazards.includes(h) ? hazards.filter((x) => x !== h) : [...hazards, h]).join(",") })} />{h}</label>)}
        </div>
        {warns.map((w) => <div key={w} role="alert" className="space-y-2 text-sm"><p>{w}{!notes.warning?.trim() && " Justification missing."}</p>{noteField("warning")}</div>)}
      </>)}
      {box("Risk context", <>
        {fail ? ask("TR") : <>{ask("EV")}{ask("EX")}
          <p className="hint">No known exploit is not proof that exploitation is unlikely: searches are incomplete and attacks go unreported. Choose Unknown if you have not searched.</p></>}
        {AXES.filter((a) => v[a] !== "0").map((a) => pick(`${a}p`, `Path to ${AXIS[a].name.toLowerCase()} harm`, PATHS))}
        {noteField("barrier")}
        {noteField("evidence")}
        <p className="hint">Detection counts only with a response that acts in time. A barrier lowers likelihood, never impact.</p>
      </>)}
      {box("Fleet (reported separately)", <>{ask("FS")}{ask("FM")}</>)}

      {saved.length > 0 && box("Saved in this browser", saved.map((s) => (
        <div key={s.at} className="flex items-center gap-2 text-sm">
          <span className="mr-auto">{new Date(s.at).toLocaleString()}: {fromJson(s.json) ? assess(fromJson(s.json)!.values).risk.label : "unreadable"}</span>
          <button className="btn" onClick={() => open(s.json)}>Open</button>
          <button className="btn" onClick={() => keep((list) => list.filter((x) => x.at !== s.at), "Deleted.")}>Delete</button>
        </div>
      )))}

      <section className="panel space-y-2" aria-live="polite">
        <div className="grid gap-3 sm:grid-cols-3">
          <p><span className="eyebrow">Exploitability</span><br /><b data-testid="exploit" className="text-xl">{r.exploitability?.label ?? "Not applicable"}</b></p>
          <p><span className="eyebrow">Physical Impact (0 to 4)</span><br /><b data-testid="impact" className="text-xl">{r.impact.label}</b></p>
          <p><span className="eyebrow">Risk (experimental)</span><br /><b data-testid="risk" className="text-xl" style={color(r.risk.max)}>{r.risk.label}</b></p>
        </div>
        {r.risk.min !== r.risk.max && <p className="text-sm">Unknown inputs: risk could be as high as <b>{r.risk.max}</b>.</p>}
        <p className="text-sm">Event: {r.event.label}. Driven by: {r.drivers.join(", ") || "no physical impact"}.</p>
        <ul className="text-sm text-muted">
          {r.axes.map((a) => <li key={a.id}>{a.name}: impact {a.lo === a.hi ? a.hi : `${a.lo} to ${a.hi}`}, risk {a.min === a.max ? LEVELS[a.max] : `${LEVELS[a.min]} to ${LEVELS[a.max]}`}</li>)}
        </ul>
        <p className="break-all font-mono text-xs text-muted">{toVector(v)}</p>
        {[...warns, ...recordGaps(v, notes)].map((g) => <p key={g} className="text-sm">⚠ {g}</p>)}
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => keep((list) => [{ at: new Date().toISOString(), json: toJson(v, notes) }, ...list], "Saved in this browser.")}>Save</button>
          <button className="btn" onClick={exportJson}>Export JSON</button>
          <label className="btn cursor-pointer">Import JSON<input type="file" accept=".json,application/json" className="sr-only" onChange={async (e) => { const input = e.target; const file = input.files?.[0]; if (file) open(await file.text()); input.value = ""; }} /></label>
          <button className="btn" onClick={() => pdfSafe(notes) ? downloadPdf(v, notes).catch(() => setCopied("PDF failed.")) : setCopied("The PDF supports Latin text only. Export JSON keeps these notes.")}>PDF report</button>
          <button className="btn" onClick={() => navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?v=${encodeURIComponent(toVector(v))}`).then(() => setCopied("Copied. Notes are not in the link; use Export JSON."), () => setCopied("Copy failed."))}>Copy link</button>
          <button className="btn" onClick={() => { setV(START); setNotes({}); setCvss(""); setCopied(""); }}>Reset</button>
        </div>
        <p role="status" className="hint">{copied}</p>
        <p className="hint">The vector and link hold answers only. Notes are kept in saved assessments, JSON and PDF.</p>
      </section>
    </div>
  );
}
