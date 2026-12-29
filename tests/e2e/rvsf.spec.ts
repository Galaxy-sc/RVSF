import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { evaluateImpact } from "../../src/core/scoring/engine";
import type { Score } from "../../src/core/types/assessment";

const errors = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1:3100|blob:|data:)/.test(r.url())) list.push(`external request: ${r.url()}`); });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

const next = (page: Page) => page.getByRole("button", { name: "Next" }).click();
const step = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^${n}\\. `) }).click();
const pick = (page: Page, group: string, score: number) => page.locator(`input[name="${group}"]`).nth(score).check();

async function complete(page: Page, s: Record<"AF" | "CI" | "PI" | "OI" | "SD", number>) {
  await next(page); await pick(page, "AF", s.AF);
  await next(page); await pick(page, "CI", s.CI);
  await next(page); await next(page); await pick(page, "PI", s.PI);
  await next(page); await pick(page, "OI", s.OI);
  await next(page); await pick(page, "SD", s.SD);
  await next(page);
}

test("opens the site, reaches the calculator and completes an assessment", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute("content", /default-src 'self'/);
  await page.getByRole("link", { name: "Start an assessment" }).click();
  await page.getByLabel("Vulnerability title").fill("E2E finding");
  await complete(page, { AF: 4, CI: 4, PI: 0, OI: 2, SD: 0 });
  await page.getByRole("radio", { name: /Medium/ }).check();
  await expect(page.getByTestId("result-impact")).toHaveText("25");
  await expect(page.getByTestId("result-severity")).toHaveText("Moderate");
  await expect(page.getByTestId("result-af")).toHaveText("4");
  await expect(page.getByText("Incomplete assessment.")).toHaveCount(0);
});

for (const s of [
  { AF: 0, CI: 0, PI: 0, OI: 0, SD: 0 }, { AF: 2, CI: 1, PI: 0, OI: 0, SD: 0 },
  { AF: 1, CI: 2, PI: 3, OI: 1, SD: 2 }, { AF: 4, CI: 4, PI: 4, OI: 4, SD: 4 },
]) {
  test(`UI matches the engine for ${Object.values(s).join("")}`, async ({ page }) => {
    await page.goto("/calculator");
    await complete(page, s);
    const expected = evaluateImpact({ CI: s.CI as Score, PI: s.PI as Score, OI: s.OI as Score, SD: s.SD as Score });
    if (expected.status !== "complete") throw new Error("unreachable");
    await expect(page.getByTestId("result-impact")).toHaveText(String(expected.score));
    await expect(page.getByTestId("result-severity")).toHaveText(expected.severity);
    await expect(page.getByTestId("result-af")).toHaveText(String(s.AF));
  });
}

test("loads an example and edits it", async ({ page }) => {
  await page.goto("/examples");
  await page.getByTestId("example-humanoid-motion").getByRole("link", { name: "Open in calculator" }).click();
  await step(page, 8);
  await expect(page.getByTestId("result-impact")).toHaveText("92.5");
  await page.getByRole("button", { name: "Edit PI" }).click();
  await pick(page, "PI", 1);
  await expect(page.getByTestId("live-impact")).toHaveText("66.25");
  await expect(page.getByTestId("live-severity")).toHaveText("Critical");
  await page.reload();
  await expect(page.getByTestId("live-impact")).toHaveText("66.25");
});

test("exports PDF and JSON, then imports the JSON", async ({ page }) => {
  await page.goto("/calculator?example=industrial-arm");
  await step(page, 8);
  const shown = await page.getByTestId("result-impact").textContent();

  const [pdf] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export PDF" }).click()]);
  expect(pdf.suggestedFilename()).toBe("rvsf-example-003.pdf");
  const bytes = (await readFile(await pdf.path())).toString("latin1");
  expect(bytes.startsWith("%PDF-")).toBe(true);
  expect(bytes).toContain(`${shown} / 100`);

  const [json] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const file = await json.path();
  const data = JSON.parse(await readFile(file, "utf8"));
  expect(String(data.results.impactScore)).toBe(shown);
  expect(data.schemaVersion).toBe("1.0.0");

  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect(page.getByLabel("Vulnerability title")).toHaveValue("");
  await page.getByLabel("Import assessment file").setInputFiles(file);
  await expect(page.getByText("Assessment imported.")).toBeVisible();
  await step(page, 8);
  await expect(page.getByTestId("result-impact")).toHaveText(shown!);
});

test("rejects a hostile import and renders markup as text", async ({ page }) => {
  await page.goto("/calculator");
  const upload = (body: string) => page.getByLabel("Import assessment file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(body) });
  await upload('{"__proto__":{"polluted":true}}');
  await expect(page.getByRole("alert").filter({ hasText: "Import failed" })).toBeVisible();
  const payload = '<img src=x onerror="window.pwned=1">';
  await page.getByLabel("Vulnerability title").fill(payload);
  await step(page, 8);
  await expect(page.getByRole("heading", { name: payload })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { pwned?: number }).pwned)).toBeUndefined();
});

test("content pages render and fit a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const pages = [["/", "root shell"], ["/methodology", "Methodology"], ["/documentation", "Severity classification"], ["/examples", "Example assessments"], ["/about", "About RVSF"], ["/calculator?example=humanoid-motion", "Calculator"]];
  for (const [url, title] of pages) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: new RegExp(title) }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(360);
  }
  await step(page, 8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth), "results").toBeLessThanOrEqual(360);
});
