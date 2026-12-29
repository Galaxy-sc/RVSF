/** Illustrative inputs, not real products. Used by the Examples page and the tests. */
const base = "T:A/P:0/E:0/O:0/H:0/FS:1/FM:N";

/** Scenario inputs replace the defaults, so no key appears twice. */
function merge(inputs: string): string {
  const parts = new Map(`${base}/${inputs}`.split("/").map((p) => [p.split(":")[0]!, p]));
  return ["CPS:0.5", ...[...parts.values()].filter((p) => !p.endsWith(":?"))].join("/");
}
export const SCENARIOS = [
  ["Robot actuator takeover", "AV:A/AC:L/AT:N/PR:N/UI:N/EV:P/EX:L/H:2/Hp:U/P:2/Pp:U", "Medium", "PoC with limited exposure: Possible."],
  ["Meat grinder remote start", "AV:N/AC:L/AT:N/PR:L/UI:N/EV:N/EX:O/H:2/Hp:C", "Medium", "A hand must be in the grinder, which the attacker cannot choose."],
  ["Irrigation forced on", "AV:N/AC:L/AT:N/PR:N/UI:N/EV:P/EX:O/P:2/Pp:U", "High", "PoC and open exposure: Likely."],
  ["Fire sprinkler disabled", "AV:N/AC:L/AT:N/PR:L/UI:N/EV:N/EX:L/H:3/Hp:C/P:3/Pp:C", "Medium", "Harm needs a fire as well."],
  ["Process controller, verified safety system", "AV:N/AC:H/AT:N/PR:N/UI:N/EV:P/EX:C/H:4/Hp:B/E:3/Ep:B", "High", "The barrier lowers likelihood, not impact."],
  ["Infusion pump, dose limit unverified", "AV:A/AC:L/AT:N/PR:N/UI:N/EV:P/EX:L/H:3/Hp:?", "Medium to High", "The safeguard is unknown, so every path is evaluated."],
  ["Robot cell, verified interlock", "AV:A/AC:L/AT:N/PR:N/UI:N/EV:A/EX:L/H:3/Hp:B", "Medium", "Likely: exploited in the wild and reachable from the shared site network. The hardwired interlock is independent of the controller and tested with it compromised."],
  ["Catastrophic but hard", "AV:P/AC:H/AT:N/PR:H/UI:N/EV:N/EX:C/H:4/Hp:U", "High", "Impact 4 never falls below High."],
  ["Easy, minor harm", "AV:N/AC:L/AT:N/PR:N/UI:N/EV:A/EX:O/H:1/Hp:U", "Medium", "Active and open: Likely."],
  ["AI misses a person (failure)", "T:F/FT:A/TR:P/H:3/Hp:C", "High", "Possible: the miss is foreseeable in intended use but not routine. Conditional: a person must also be in the path, so presence is counted here and not in the trigger."],
  ["Robot takeover, exposure unknown", "AV:A/AC:L/AT:N/PR:N/UI:N/EV:P/EX:?/H:2/Hp:U/P:2/Pp:U", "Medium to High", "Exposure could be open, limited or controlled."],
].map(([title, inputs, risk, why]) => ({ title: title!, vector: merge(inputs!), risk: risk!, why: why! }));
