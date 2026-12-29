import { readFileSync, writeFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { emptyAssessment, resultsOf, serializeAssessment } from "@/core/validation/io";
import { assessmentSchema } from "@/core/validation/schema";
import { EXAMPLES } from "@/data/examples";

const path = new URL("../../specification/scoring-schema.json", import.meta.url);

function generate() {
  const schema = z.toJSONSchema(assessmentSchema, { target: "draft-2020-12" }) as Record<string, any>; // eslint-disable-line
  schema.$id = "urn:rvsf:schema:assessment:1.0.0";
  schema.title = "RVSF assessment file (schema 1.0.0, methodology 0.1.0)";
  const score = { enum: [0, 1, 2, 3, 4, null] };
  schema.properties.results = {
    type: "object",
    description: "Derived values. Importers ignore and recalculate them.",
    additionalProperties: false,
    properties: {
      attackFeasibility: score,
      impactScore: { type: ["number", "null"], minimum: 0, maximum: 100 },
      severity: { enum: ["None", "Low", "Moderate", "High", "Critical", "Severe", null] },
    },
  };
  return schema;
}

describe("published JSON Schema", () => {
  if (process.env.UPDATE_SCHEMA) writeFileSync(path, JSON.stringify(generate(), null, 2) + "\n");
  const published = JSON.parse(readFileSync(path, "utf8"));

  it("is in sync with the runtime validator (npm run schema)", () => {
    expect(published).toEqual(generate());
  });

  const ajv = new Ajv2020({ strict: false });
  ajv.addFormat("date-time", /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?Z$/);
  const validate = ajv.compile(published);

  it("accepts every exported file", () => {
    for (const a of [emptyAssessment(), ...EXAMPLES.map((e) => e.assessment)]) {
      expect(validate(JSON.parse(serializeAssessment(a))), JSON.stringify(validate.errors)).toBe(true);
    }
    expect(resultsOf(EXAMPLES[0].assessment)).toEqual({ attackFeasibility: 4, impactScore: 25, severity: "Moderate" });
  });
  it("rejects invalid files", () => {
    const bad = JSON.parse(serializeAssessment(EXAMPLES[0].assessment));
    bad.dimensions.PI.score = 7;
    expect(validate(bad)).toBe(false);
  });
});
