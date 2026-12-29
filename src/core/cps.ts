/** CPSF 0.5, experimental and not validated. No React, no browser APIs. "?" or a missing value means unknown. */
export type Values = Record<string, string | undefined>;
export const LEVELS = ["None", "Low", "Medium", "High", "Critical"] as const;
export const AXES = ["H", "P", "E", "O"] as const;
type Axis = (typeof AXES)[number];

const list = (...items: string[]): [string, string][] => items.map((t, i) => [String(i), t]);
export const AXIS: Record<Axis, { name: string; options: [string, string][] }> = {
  H: { name: "Human", options: list("None", "Negligible: minor injury at worst", "Marginal: major injury", "Critical: loss of life", "Catastrophic: multiple deaths") },
  P: { name: "Property", options: list("None", "Device only, repairable", "Device destroyed or nearby items damaged", "Room, vehicle or production cell lost", "Building or facility lost") },
  E: { name: "Environment", options: list("None", "Routine cleanup", "On site, needs specialists", "Leaves the site, recoverable", "Widespread or lasting") },
  O: { name: "Operations", options: list("None", "Degraded, fallback covers it", "Non-essential service stopped, or essential service briefly disrupted and covered", "Essential local service lost beyond its tolerable time, with real consequences", "Essential regional service lost beyond its tolerable time, with severe consequences") },
};

export const QUESTIONS: Record<string, { label: string; options: [string, string][] }> = {
  AV: { label: "Attack vector", options: [["N", "Network"], ["A", "Adjacent"], ["L", "Local"], ["P", "Physical"]] },
  AC: { label: "Attack complexity", options: [["L", "Low"], ["H", "High"]] },
  PR: { label: "Privileges required", options: [["N", "None"], ["L", "Low"], ["H", "High"]] },
  AT: { label: "Attack requirements (CVSS 4.0 concept)", options: [["N", "None"], ["P", "Present: depends on deployment or execution conditions"]] },
  UI: { label: "User interaction", options: [["N", "None"], ["R", "Required (CVSS 3.x)"], ["P", "Passive (CVSS 4.0)"], ["A", "Active (CVSS 4.0)"]] },
  EV: { label: "Exploitation evidence", options: [["A", "Actively exploited"], ["P", "Public exploit or PoC"], ["N", "Searched, none known"]] },
  EX: { label: "Who can reach the interface in this deployment?", options: [["O", "Open: internet or public radio"], ["L", "Limited: shared network or people nearby"], ["C", "Controlled: segmented or restricted access"]] },
  FT: { label: "Failure type (recorded, not scored)", options: [["S", "Software bug"], ["N", "Sensor failure"], ["C", "Controller malfunction"], ["M", "Mechanical failure"], ["A", "AI or autonomy failure"], ["O", "Other"]] },
  TR: { label: "Failure trigger", options: [["L", "Likely: seen in the field or routine"], ["P", "Possible: foreseeable in intended use"], ["U", "Unlikely: only outside intended conditions, none seen"]] },
  FS: { label: "Fleet reach", options: [["1", "Single device"], ["S", "One site"], ["F", "Fleet or product line"]] },
  FM: { label: "Can many be harmed at the same time?", options: [["N", "No"], ["Y", "Yes"]] },
};
export const PATHS: [string, string][] = [["U", "Unobstructed"], ["C", "Conditional: also needs an independent circumstance"], ["B", "Verified barrier: independent, tested for this harm, survives, not bypassable, acts in time"]];

const all = (v: string | undefined, options: string[]) => (v && v !== "?" ? [v] : options);
const codes = (id: string) => QUESTIONS[id]!.options.map((o) => o[0]);
const span = <T,>(found: T[], order: readonly T[]) => {
  const i = found.map((f) => order.indexOf(f));
  const min = order[Math.min(...i)]!, max = order[Math.max(...i)]!;
  return { min, max, label: min === max ? String(min) : `${min} to ${max}` };
};

/** Descriptive only: never feeds Risk. Null for non-malicious failures. */
export function exploitability(v: Values) {
  if (v.T === "F") return null;
  const found: string[] = [];
  for (const av of all(v.AV, codes("AV"))) for (const ac of all(v.AC, codes("AC"))) for (const pr of all(v.PR, codes("PR"))) for (const ui of all(v.UI, codes("UI"))) for (const at of all(v.AT, codes("AT"))) {
    const barriers = Number(ac === "H") + Number(pr !== "N") + Number(ui !== "N") + Number(at === "P");
    found.push(av === "P" || barriers >= 2 ? "Hard" : (av === "N" || av === "A") && !barriers ? "Easy" : "Moderate");
  }
  return span(found, ["Hard", "Moderate", "Easy"]);
}

const EVENT = ["Unlikely", "Possible", "Likely"];
/** Attack: evidence by exposure. Failure: trigger. */
export function events(v: Values): string[] {
  if (v.T === "F") return all(v.TR, codes("TR")).map((t) => EVENT["UPL".indexOf(t)]!);
  const table: Record<string, string> = { A: "LLP", P: "LPP", N: "PUU" };
  return all(v.EV, codes("EV")).flatMap((ev) => all(v.EX, codes("EX")).map((ex) => EVENT["UPL".indexOf(table[ev]!["OLC".indexOf(ex)]!)]!));
}

/** HARM[event][path U, C, B] as Low 0, Medium 1, High 2. */
const HARM = [[0, 0, 0], [1, 1, 0], [2, 1, 0]];
/** RISK[impact - 1][harm likelihood] as indexes into LEVELS. */
const RISK = [[1, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 4]];

export function assess(v: Values) {
  const event = events(v);
  const axes = AXES.map((id) => {
    const impacts = all(v[id], ["0", "1", "2", "3", "4"]).map(Number);
    const risks: number[] = [];
    for (const i of impacts) for (const e of event) for (const p of all(v[`${id}p`], ["U", "C", "B"]))
      risks.push(i === 0 ? 0 : RISK[i - 1]![HARM[EVENT.indexOf(e)]!["UCB".indexOf(p)]!]!);
    return { id, name: AXIS[id].name, lo: Math.min(...impacts), hi: Math.max(...impacts), min: Math.min(...risks), max: Math.max(...risks) };
  });
  const top = (key: "lo" | "hi" | "min" | "max") => Math.max(...axes.map((a) => a[key]));
  const min = LEVELS[top("min")]!, max = LEVELS[top("max")]!;
  return {
    exploitability: exploitability(v),
    event: span(event, EVENT),
    impact: { min: top("lo"), max: top("hi"), label: top("lo") === top("hi") ? `${top("hi")}` : `${top("lo")} to ${top("hi")}` },
    risk: { min, max, label: min === max ? max : `${min} to ${max}` },
    drivers: top("max") ? axes.filter((a) => a.max === top("max")).map((a) => a.name) : [],
    axes,
  };
}

/** Warns when physical evidence disagrees with the analyst's choice. Never changes a result. */
export function warnings(v: Values): string[] {
  const hazard = Boolean(v.HZ) || Number(v.W) >= 10 || Number(v.V) >= 0.25;
  return hazard && v.H === "0" ? ["Physical hazards are recorded but human impact is None. Justify this choice."] : [];
}

