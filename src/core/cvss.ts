/**
 * Validates a whole CVSS 3.0, 3.1 or 4.0 vector: every metric and value, required Base metrics,
 * duplicates and, for 4.0, metric order. It computes no CVSS score. Letter case is ignored.
 * CPSF then reads only the Base exploitability metrics.
 */
type Table = Record<string, string[]>;
const table = (text: string): Table => Object.fromEntries(text.split(" ").map((m) => { const [k, v] = m.split("="); return [k!, v!.split("|")]; }));

const V3_BASE = table("AV=N|A|L|P AC=L|H PR=N|L|H UI=N|R S=U|C C=H|L|N I=H|L|N A=H|L|N");
const V3_OPTIONAL = table("E=X|H|F|P|U RL=X|U|W|T|O RC=X|C|R|U CR=X|H|M|L IR=X|H|M|L AR=X|H|M|L MAV=X|N|A|L|P MAC=X|L|H MPR=X|N|L|H MUI=X|N|R MS=X|U|C MC=X|H|L|N MI=X|H|L|N MA=X|H|L|N");
const V4_BASE = table("AV=N|A|L|P AC=L|H AT=N|P PR=N|L|H UI=N|P|A VC=H|L|N VI=H|L|N VA=H|L|N SC=H|L|N SI=H|L|N SA=H|L|N");
const V4_OPTIONAL = table("E=X|A|P|U CR=X|H|M|L IR=X|H|M|L AR=X|H|M|L MAV=X|N|A|L|P MAC=X|L|H MAT=X|N|P MPR=X|N|L|H MUI=X|N|P|A MVC=X|H|L|N MVI=X|H|L|N MVA=X|H|L|N MSC=X|H|L|N MSI=X|S|H|L|N MSA=X|S|H|L|N S=X|N|P AU=X|N|Y R=X|A|U|I V=X|D|C RE=X|L|M|H U=X|CLEAR|GREEN|AMBER|RED");

export type Cvss = { ok: true; version: string; values: Record<string, string>; overrides: boolean } | { ok: false; error: string };

export function fromCvss(text: string): Cvss {
  const fail = (error: string): Cvss => ({ ok: false, error });
  const [head = "", ...parts] = text.trim().toUpperCase().split("/");
  const version = head.replace(/^CVSS:/, "");
  if (!head.startsWith("CVSS:") || !["3.0", "3.1", "4.0"].includes(version)) return fail("Start with CVSS:3.0, CVSS:3.1 or CVSS:4.0.");
  const [base, optional] = version === "4.0" ? [V4_BASE, V4_OPTIONAL] : [V3_BASE, V3_OPTIONAL];
  const all = { ...base, ...optional };
  const order = Object.keys(all);
  const seen = new Map<string, string>();
  let last = -1;
  for (const part of parts) {
    const [key = "", value = "", ...rest] = part.split(":");
    if (rest.length || !Object.hasOwn(all, key)) return fail(`Unknown metric or malformed part: "${part}".`);
    if (seen.has(key)) return fail(`Duplicate metric: ${key}.`);
    if (!all[key]!.includes(value)) return fail(`Unsupported value for ${key}.`);
    if (version === "4.0" && order.indexOf(key) < last) return fail(`CVSS 4.0 metrics are out of order at ${key}.`);
    last = order.indexOf(key);
    seen.set(key, value);
  }
  const absent = Object.keys(base).filter((k) => !seen.has(k));
  if (absent.length) return fail(`Incomplete vector. Missing: ${absent.join(", ")}.`);
  const values: Record<string, string> = { T: "A" };
  for (const key of ["AV", "AC", "AT", "PR", "UI"]) if (seen.has(key)) values[key] = seen.get(key)!;
  const overrides = [...seen].some(([k, v]) => k.startsWith("M") && v !== "X");
  return { ok: true, version, values, overrides };
}
