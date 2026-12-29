"use client";
import { Check, ChevronLeft, ChevronRight, Copy, Download, FileText, Printer, Save, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Results } from "@/components/dashboard/Results";
import { ScorePanel } from "@/components/dashboard/ScorePanel";
import { newId, parseAssessment, serializeAssessment } from "@/core/validation/io";
import { LIMITS, type Assessment } from "@/core/validation/schema";
import { EXAMPLES } from "@/data/examples";
import { initialState, LAST_STEP, reducer, STEPS } from "@/lib/calculator-state";
import { fileStem, textSummary } from "@/lib/report/model";
import * as storage from "@/lib/storage";
import {
  ConfidenceAndEvidence, ContextStep, CyberStep, FeasibilityStep, OperationalStep, PhysicalStep,
  SafetyStep, VulnerabilityStep, type StepProps,
} from "./steps";

/** Each loaded example is a new assessment, so saving it never overwrites an earlier copy. */
function fromExample(a: Assessment): Assessment {
  const now = new Date().toISOString();
  return { ...a, id: newId(), createdAt: now, updatedAt: now };
}

const FORMS: React.ComponentType<StepProps>[] = [
  VulnerabilityStep, FeasibilityStep, CyberStep, ContextStep, PhysicalStep, OperationalStep, SafetyStep, ConfidenceAndEvidence,
];
const SCORE_STEP: Record<number, "AF" | "CI" | "PI" | "OI" | "SD"> = { 1: "AF", 2: "CI", 4: "PI", 5: "OI", 6: "SD" };

function download(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Calculator() {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);
  const { assessment: a, step, dirty } = state;
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState<Assessment[]>([]);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; lines: string[] } | null>(null);
  const [copyText, setCopyText] = useState<string | null>(null);
  const booted = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const say = (...lines: string[]) => setNotice({ tone: "ok", lines });
  const fail = (...lines: string[]) => setNotice({ tone: "error", lines });

  // Restore the tab's draft, then honour ?example=…
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    const draft = storage.readDraft();
    const id = new URLSearchParams(window.location.search).get("example");
    const example = EXAMPLES.find((e) => e.id === id);
    if (example && (!draft?.dirty || window.confirm("Replace your unsaved assessment with this example?"))) {
      dispatch({ type: "load", assessment: fromExample(example.assessment) });
    } else if (draft) {
      dispatch({ type: "load", ...draft });
    } else {
      dispatch({ type: "reset" });
    }
    if (id) window.history.replaceState(null, "", window.location.pathname);
    setSaved(storage.listSaved());
    setReady(true);
  }, []);

  useEffect(() => { if (ready) storage.writeDraft(state); }, [state, ready]);

  const update = useCallback((recipe: (d: Assessment) => void) => dispatch({ type: "update", recipe }), []);
  const goto = (n: number) => {
    dispatch({ type: "goto", step: n });
    setNotice(null);
    requestAnimationFrame(() => { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); });
  };
  const mayReplace = () => !dirty || window.confirm("Discard unsaved changes to the current assessment?");

  const load = (next: Assessment, message: string, extra: string[] = [], isDirty = false) => {
    if (!mayReplace()) return;
    dispatch({ type: "load", assessment: next, step: 0, dirty: isDirty });
    say(message, ...extra);
  };

  async function importFile(file: File) {
    if (file.size > LIMITS.fileBytes) return fail("Import failed.", "File is larger than 5 MB.");
    let result;
    try { result = parseAssessment(await file.text()); } catch { return fail("Import failed.", "The file could not be read."); }
    if (!result.ok) return fail("Import failed. Your current assessment is unchanged.", ...result.errors);
    load(result.assessment, "Assessment imported.", result.warnings);
  }

  async function exportPdf() {
    try {
      const { createPdf } = await import("@/lib/report/pdf");
      const { doc, lossy } = createPdf(a);
      download(`${fileStem(a)}.pdf`, doc.output("blob"));
      say("PDF report exported.", ...(lossy ? ["Some characters are not supported by the PDF fonts. Use Print → Save as PDF to keep them."] : []));
    } catch { fail("The PDF could not be generated."); }
  }

  function exportJson() {
    download(`${fileStem(a)}.json`, new Blob([serializeAssessment(a)], { type: "application/json" }));
    say("JSON exported.");
  }

  async function copy() {
    const text = textSummary(a);
    try { await navigator.clipboard.writeText(text); setCopyText(null); say("Summary copied to the clipboard."); }
    catch { setCopyText(text); fail("Clipboard access was blocked. Select the text below and copy it."); }
  }

  function save() {
    if (!storage.saveAssessment(a)) return fail("Could not save: browser storage is unavailable or full.");
    dispatch({ type: "saved" });
    setSaved(storage.listSaved());
    say("Saved in this browser.");
  }

  const Form = FORMS[step];
  const summary = step === LAST_STEP;

  if (!ready) return <div className="wrap py-10 text-muted" role="status">Loading calculator…</div>;

  return (
    <div className="wrap py-6">
      <div className="no-print mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Assessment {dirty ? "· unsaved changes" : ""}</p>
          <h1 className="text-2xl font-semibold">Calculator</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Load an example" className="input w-full sm:w-auto sm:max-w-xs" value=""
            onChange={(e) => { const ex = EXAMPLES.find((x) => x.id === e.target.value); if (ex) load(fromExample(ex.assessment), `Example loaded: ${ex.name}`); }}>
            <option value="">Load example…</option>
            {EXAMPLES.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
          <button type="button" className="btn" onClick={() => fileInput.current?.click()}><Upload size={16} /> Import JSON</button>
          <input ref={fileInput} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="Import assessment file"
            onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void importFile(f); }} />
          <button type="button" className="btn" onClick={() => { if (mayReplace()) { dispatch({ type: "reset" }); setNotice(null); } }}>New</button>
          <button type="button" className="btn" onClick={save}><Save size={16} /> Save</button>
        </div>
      </div>

      {notice && (
        <div role={notice.tone === "error" ? "alert" : "status"} className={`no-print mb-4 border p-3 text-sm ${notice.tone === "error" ? "border-[var(--sev-critical)]" : "border-line bg-panel"}`}>
          {notice.lines.map((l, i) => <p key={i}>{l}</p>)}
        </div>
      )}

      <nav aria-label="Assessment steps" className="no-print mb-5">
        <p className="mb-2 text-xs text-muted">Step {step + 1} of {STEPS.length}</p>
        <ol className="grid grid-cols-8 gap-1">
          {STEPS.map((name, i) => {
            const dim = SCORE_STEP[i];
            const done = dim ? a.dimensions[dim].score !== null : false;
            return (
              <li key={name}>
                <button type="button" onClick={() => goto(i)} aria-current={i === step ? "step" : undefined} aria-label={`${i + 1}. ${name}${done ? " (scored)" : ""}`}
                  className={`w-full cursor-pointer border-t-4 pt-1.5 text-left text-xs ${i === step ? "border-accent text-ink" : done ? "border-muted text-muted" : "border-line text-muted"}`}>
                  <span className="flex items-center gap-1 font-mono">{i + 1}{done && <Check size={12} aria-hidden="true" />}</span>
                  <span className="hidden leading-tight md:block">{name}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className={summary ? "space-y-6" : "grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]"}>
        <div className="min-w-0 space-y-4">
          <div className="panel no-print">
            <h2 ref={heading} tabIndex={-1} className="h2 mb-4 outline-none">{summary ? "Confidence and evidence" : STEPS[step]}</h2>
            <Form a={a} update={update} />
          </div>
          <div className="no-print flex justify-between">
            <button type="button" className="btn" disabled={step === 0} onClick={() => goto(step - 1)}><ChevronLeft size={16} /> Back</button>
            {!summary && <button type="button" className="btn btn-primary" onClick={() => goto(step + 1)}>Next <ChevronRight size={16} /></button>}
          </div>
        </div>
        {!summary && (
          <aside className="no-print space-y-3 lg:sticky lg:top-4" aria-label="Live score">
            <ScorePanel assessment={a} prefix="live" />
            <dl className="grid grid-cols-5 gap-px border border-line bg-line text-center">
              {(["AF", "CI", "PI", "OI", "SD"] as const).map((id) => (
                <div key={id} className="bg-panel py-2"><dt className="font-mono text-xs text-muted">{id}</dt><dd className="font-mono font-bold">{a.dimensions[id].score ?? "?"}</dd></div>
              ))}
            </dl>
            <p className="text-xs text-muted">Updates as you answer. “?” means not assessed.</p>
          </aside>
        )}
        {summary && (
          <div className="min-w-0 space-y-4">
            <div className="no-print flex flex-wrap gap-2 border-t border-line pt-5">
              <button type="button" className="btn btn-primary" onClick={() => void exportPdf()}><FileText size={16} /> Export PDF</button>
              <button type="button" className="btn" onClick={exportJson}><Download size={16} /> Export JSON</button>
              <button type="button" className="btn" onClick={() => window.print()}><Printer size={16} /> Print</button>
              <button type="button" className="btn" onClick={() => void copy()}><Copy size={16} /> Copy summary</button>
            </div>
            {copyText && <textarea className="input no-print" rows={6} readOnly value={copyText} aria-label="Assessment summary" onFocus={(e) => e.target.select()} />}
            <Results assessment={a} onEdit={goto} />
          </div>
        )}
      </div>

      <section className="panel no-print mt-8" aria-labelledby="saved-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="saved-title" className="font-semibold">Saved in this browser</h2>
          {saved.length > 0 && <button type="button" className="btn" onClick={() => { if (window.confirm("Delete all saved assessments from this browser?")) { storage.deleteAll(); setSaved([]); say("All saved assessments deleted."); } }}>Delete all</button>}
        </div>
        <p className="hint">Stored unencrypted on this device only when you press Save. The working draft is kept until this tab closes.</p>
        {saved.length === 0 ? <p className="mt-3 text-sm text-muted">Nothing saved.</p> : (
          <ul className="mt-3 divide-y divide-line">
            {saved.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <span className="break-all">{s.vulnerability.title || "Untitled"} <span className="text-muted">· {s.updatedAt.slice(0, 10)}</span></span>
                <span className="flex gap-2">
                  <button type="button" className="btn" onClick={() => load(s, "Saved assessment opened.")}>Open</button>
                  <button type="button" className="btn" aria-label={`Delete ${s.vulnerability.title || "Untitled"}`}
                    onClick={() => { if (window.confirm("Delete this saved assessment?")) { storage.deleteAssessment(s.id); setSaved(storage.listSaved()); } }}><Trash2 size={16} /></button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
