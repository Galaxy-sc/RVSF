import { expect, test } from "@playwright/test";

test("examples open in the calculator and pages render", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto("/examples");
  await page.getByRole("link", { name: "Open in calculator" }).nth(4).click();
  await expect(page.getByTestId("impact")).toHaveText("4");
  await expect(page.getByTestId("risk")).toHaveText("High");
  await page.getByLabel("Path to human harm").selectOption("U");
  await expect(page.getByTestId("impact")).toHaveText("4");
  await expect(page.getByTestId("risk")).toHaveText("Critical");
  await page.goto("/calculator?v=CPS%3A0.5%2FT%3AA%2FH%3A9%E0%A4%A");
  await expect(page.getByText(/shared link is invalid/)).toBeVisible();
  await page.getByLabel("Cause").selectOption("F");
  await page.getByLabel(/Failure type/).selectOption("M");
  await page.getByLabel(/Evidence references/).fill("Field log 12");
  await page.getByRole("button", { name: "Save" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Open", exact: true }).click();
  await expect(page.getByLabel(/Evidence references/)).toHaveValue("Field log 12");
  const [json] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const path = await json.path();
  await page.getByRole("button", { name: "Reset" }).click();
  await page.getByLabel("Import JSON").setInputFiles(path);
  await expect(page.getByLabel(/Failure type/)).toHaveValue("M");
  const [pdf] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "PDF report" }).click()]);
  expect(pdf.suggestedFilename()).toBe("cpsf-report.pdf");
  for (const url of ["/", "/methodology", "/documentation", "/about", "/calculator"]) {
    await page.goto(url);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(360);
  }
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  expect(errors).toEqual([]);
});
