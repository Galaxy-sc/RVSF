/** Cyber-physical score 0.3, experimental and uncalibrated. No React, no browser APIs. */
type Option = [code: string, text: string, value: number];
export interface Metric { id: string; label: string; options: Option[] }

const m = (id: string, label: string, ...options: Option[]): Metric => ({ id, label, options });

export const GROUPS: { title: string; metrics: Metric[] }[] = [
  { title: "1. How it happens", metrics: [
    m("T", "Cause", ["A", "Attack", 0], ["F", "AI fails by itself (experimental)", 0]),
    m("AV", "Attacker access", ["N", "Network", 1], ["A", "Adjacent", 0.75], ["L", "Local", 0.5], ["P", "Physical", 0.25]),
    m("AC", "Attack complexity", ["L", "Low", 1], ["H", "High", 0.7]),
    m("PR", "Privileges required", ["N", "None", 1], ["L", "Low", 0.75], ["H", "High", 0.5]),
    m("UI", "User action required", ["N", "No", 1], ["Y", "Yes", 0.7]),
    m("FQ", "How often do the triggering conditions occur?", ["R", "Rare", 0.3], ["O", "Occasional", 0.65], ["F", "Frequent", 1]),
  ] },
  { title: "2. Physical power of the system", metrics: [
    m("W", "Moving mass", ["0", "Nothing moves", 0], ["1", "Under 1 kg", 0.5], ["2", "1 to 10 kg", 5], ["3", "10 to 50 kg", 25], ["4", "50 to 200 kg", 100], ["5", "Over 200 kg", 500]),
    m("V", "Top speed of moving parts", ["1", "Up to 0.25 m/s", 0.25], ["2", "0.25 to 1.5 m/s", 1], ["3", "1.5 to 5 m/s", 3], ["4", "Over 5 m/s", 10]),
    m("FL", "Can it fall on someone from height or fly?", ["N", "No", 0], ["Y", "Yes", 1]),
    m("TL", "Hazardous tools or energy", ["N", "None", 0], ["M", "Heat, mains power, pinch points", 2], ["S", "Blades, high voltage, chemicals, pressure, fire", 4]),
    m("CT", "Control gained over physical behaviour", ["N", "None (data only)", 0], ["D", "Can stop or disrupt", 0.75], ["I", "Can influence", 0.9], ["F", "Full command", 1]),
    m("AU", "AI autonomy", ["0", "No AI", 0], ["1", "AI advises a person", -0.25], ["2", "AI acts after approval", 0], ["3", "AI acts on its own", 0.5]),
  ] },
  { title: "3. Consequences", metrics: [
    m("HI", "Worst injury to a person", ["X", "Auto, from mass, speed and tools", -1], ["0", "None", 0], ["1", "First aid", 1], ["2", "Medical treatment", 2], ["3", "Severe or permanent", 3], ["4", "Fatal", 4]),
    m("EX", "How often are people within reach?", ["N", "Never", 0], ["R", "Rarely", 1], ["S", "Sometimes", 2], ["A", "Constantly", 3]),
    m("NP", "People who could be harmed at once", ["1", "One", 0], ["2", "2 to 10", 0.25], ["3", "More than 10", 0.5]),
    m("VP", "Children, patients or other vulnerable people?", ["N", "No", 0], ["Y", "Yes", 0.5]),
    m("PD", "Property damage", ["N", "None", 0], ["L", "Minor", 1], ["M", "Major", 2], ["H", "Severe", 3]),
    m("EN", "Environmental damage", ["N", "None", 0], ["L", "Contained", 1], ["M", "Significant", 2.5], ["H", "Widespread or lasting", 4]),
    m("SV", "Loss of service", ["N", "None", 0], ["L", "Minutes", 1], ["M", "Hours", 2.5], ["H", "Days or critical infrastructure", 4]),
    m("RV", "Recovery", ["Q", "Quick", 0], ["S", "Slow or costly", 0.25], ["I", "Irreversible", 0.5]),
  ] },
  { title: "4. Defenses", metrics: [
    m("SS", "Independent safety system protecting people", ["E", "Holds during the attack or failure", 0], ["B", "Can be bypassed", 0], ["N", "None", 1]),
    m("HU", "Can a person intervene in time?", ["Y", "Yes", -0.5], ["N", "No", 0.5]),
    m("DT", "Is it noticed before harm occurs?", ["Y", "Yes", -0.25], ["N", "No", 0.25]),
    m("SP", "Spread", ["O", "One device", 0], ["S", "One site", 0.5], ["F", "Whole fleet or product line", 1]),
  ] },
];

const METRICS = GROUPS.flatMap((g) => g.metrics);
export type Values = Record<string, string>;
export const START: Values = { T: "A", HI: "X" };

/** Metrics that apply to the current answers. */
export const applies = (id: string, v: Values) =>
  ["AV", "AC", "PR", "UI"].includes(id) ? v.T !== "F" : id === "FQ" ? v.T === "F" : id === "V" || id === "FL" ? v.W !== "0" : true;

export const missing = (v: Values) => METRICS.filter((x) => applies(x.id, v) && !x.options.some((o) => o[0] === v[x.id]));

const num = (v: Values, id: string) => METRICS.find((x) => x.id === id)!.options.find((o) => o[0] === v[id])?.[2] ?? 0;
const round = (n: number) => Math.round(n * 10) / 10;

/** Injury potential 0 to 4, from kinetic energy, weight, height and tools. */
export function hazard(v: Values) {
  let moving = 0;
  if (v.W && v.W !== "0") {
    const mass = num(v, "W");
    const joules = 0.5 * mass * num(v, "V") ** 2;
    moving = [1, 10, 80, 500].filter((limit) => joules >= limit).length;
    moving = Math.max(moving, mass >= 500 ? 3 : mass >= 100 ? 2 : 0);
    if (v.FL === "Y") moving = Math.min(4, moving + 1);
  }
  return Math.max(moving, num(v, "TL"));
}

export function cpsScore(v: Values) {
  if (missing(v).length) return null;
  let human = v.HI === "X" ? hazard(v) : num(v, "HI");
  if (v.EX === "N") human = 0;
  else if (human > 0) human = Math.max(0, Math.min(4, human + num(v, "NP") + num(v, "VP") - (v.EX === "R" ? 0.5 : 0)));

  // A safety system that holds protects people, not property, environment or service.
  if (v.SS === "E") human = Math.max(0, human - 2);

  const parts = { People: human, Property: num(v, "PD"), Environment: num(v, "EN"), Service: num(v, "SV") };
  const [driver, worst] = Object.entries(parts).sort((a, b) => b[1] - a[1])[0]!;
  const consequence = worst && v.CT !== "N" ? Math.min(4, worst * num(v, "CT") + num(v, "RV")) : 0;
  const likelihood = v.T === "F" ? num(v, "FQ") : num(v, "AV") * num(v, "AC") * num(v, "PR") * num(v, "UI");
  const defense = ["SS", "HU", "DT", "SP", "AU"].reduce((sum, id) => sum + num(v, id), 0);
  const score = consequence ? round(Math.max(0.1, Math.min(10, consequence * 2.2 * (0.55 + 0.45 * likelihood) + defense))) : 0;
  const severity = score === 0 ? "None" : score < 4 ? "Low" : score < 7 ? "Medium" : score < 9 ? "High" : "Critical";
  const vector = ["CPS:0.3", ...METRICS.filter((x) => applies(x.id, v)).map((x) => `${x.id}:${v[x.id]}`)].join("/");
  return { score, severity, vector, driver: consequence ? driver : "No physical effect", consequence: round(consequence * 2.5), likelihood: round(likelihood * 10), defense: round(defense) };
}

export function parseVector(text: string): Values {
  const out: Values = { ...START };
  for (const part of text.split("/")) {
    const [id, code] = part.split(":");
    if (METRICS.some((x) => x.id === id && x.options.some((o) => o[0] === code))) out[id!] = code!;
  }
  return out;
}

/** Fills the access metrics from a CVSS 3.x or 4.0 vector. */
export function fromCvss(text: string): Values | null {
  const c = Object.fromEntries(text.trim().toUpperCase().split("/").map((p) => p.split(":")));
  if (!/^[NALP]$/.test(c.AV) || !/^[LH]$/.test(c.AC) || !/^[NLH]$/.test(c.PR) || !c.UI) return null;
  return { T: "A", AV: c.AV, AC: c.AT === "P" ? "H" : c.AC, PR: c.PR, UI: c.UI === "N" ? "N" : "Y" };
}
