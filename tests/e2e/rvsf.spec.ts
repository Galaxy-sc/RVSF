import { expect, test, type Page } from "@playwright/test";

const errors = new WeakMap<Page, string[]>();

test.beforeEach(({ page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => m.type() === "error" && list.push(m.text()));
  page.on("request", (r) => { if (!/^(http:\/\/127\.0\.0\.1:3100|blob:|data:)/.test(r.url())) list.push(`external request: ${r.url()}`); });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

test("scores from buttons, CVSS and examples", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveAttribute("content", /default-src 'self'/);
  await page.getByRole("link", { name: "Start an assessment" }).click();
  await page.getByLabel(/CVSS vector/).fill("CVSS:3.1/AV:N/AC:L/PR:N/UI:N");
  await expect(page.getByText(/answers left/)).toBeVisible();
  await page.goto("/calculator?example=industrial-arm");
  await expect(page.getByTestId("vector")).toContainText("CPS:0.3/T:A");
});

test("content pages render and fit a phone screen", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const pages = [["/", "root shell"], ["/methodology", "Methodology"], ["/documentation", "Severity classification"], ["/examples", "Example assessments"], ["/about", "About RVSF"], ["/calculator?example=humanoid-motion", "Calculator"]];
  for (const [url, title] of pages) {
    await page.goto(url);
    await expect(page.getByRole("heading", { name: new RegExp(title) }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(360);
  }
});
