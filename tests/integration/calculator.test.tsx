// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Calculator } from "@/components/calculator/Calculator";
import { parseAssessment, serializeAssessment } from "@/core/validation/io";
import { EXAMPLES } from "@/data/examples";
import { initialState, LAST_STEP, reducer } from "@/lib/calculator-state";
import { buildReport, fileStem, textSummary } from "@/lib/report/model";
import { createPdf, toPdfText } from "@/lib/report/pdf";

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.scrollTo = vi.fn() as never;
  window.history.replaceState(null, "", "/calculator");
});
afterEach(cleanup);

describe("state transitions", () => {
  it("clamps navigation and tracks edits", () => {
    let s = initialState();
    s = reducer(s, { type: "back" });
    expect(s.step).toBe(0);
    s = reducer(s, { type: "goto", step: 99 });
    expect(s.step).toBe(LAST_STEP);
    expect(s.dirty).toBe(false);
    const before = s.assessment;
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 2; }, now: "2026-02-01T00:00:00.000Z" });
    expect(s).toMatchObject({ dirty: true, assessment: { updatedAt: "2026-02-01T00:00:00.000Z" } });
    expect(before.dimensions.PI.score).toBeNull();
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 3; } });
    expect(s.assessment.dimensions.PI.score).toBe(3);
  });
  it("loading does not mutate the source example", () => {
    let s = reducer(initialState(), { type: "load", assessment: EXAMPLES[0].assessment });
    s = reducer(s, { type: "update", recipe: (d) => { d.dimensions.PI.score = 4; } });
    expect(EXAMPLES[0].assessment.dimensions.PI.score).toBe(0);
    expect(reducer(s, { type: "reset" }).assessment.dimensions.PI.score).toBeNull();
  });
});

describe("result generation", () => {
  const a = EXAMPLES[1].assessment;
  it("builds the report, summary and file name", () => {
    expect(buildReport(a).impact).toMatchObject({ score: 92.5, severity: "Severe" });
    expect(textSummary(a)).toContain("Impact: 92.5 / 100 (Severe)");
    expect(textSummary(a)).toContain("Attack Feasibility: 3 / 4");
    expect(fileStem(a)).toBe("rvsf-example-002");
  });
  it("writes the required content into the PDF", () => {
    const { doc, lossy } = createPdf(a);
    const raw = doc.output();
    expect(raw.startsWith("%PDF-")).toBe(true);
    expect(lossy).toBe(false);
    for (const needle of ["RVSF", "92.5 / 100", "Attack Feasibility: 3 / 4", "Scoring dimensions", "Robot context profile", "Evidence references", "Confidence", "methodology 0.1.0", "EXPERIMENTAL"])
      expect(raw, needle).toContain(needle);
  });
  it("reports characters the PDF cannot show", () => {
    expect(toPdfText("a → b")).toEqual({ text: "a -> b", lossy: false });
    expect(toPdfText("ربات")).toEqual({ text: "????", lossy: true });
  });
});

describe("calculator component", () => {
  const next = () => userEvent.click(screen.getByRole("button", { name: /^Next/ }));
  const pick = (name: RegExp) => userEvent.click(screen.getByRole("radio", { name }));

  it("scores, lets earlier answers be edited, and shows the result", async () => {
    render(<Calculator />);
    await next();
    await pick(/^3 ?Practical/);
    await next();
    await pick(/^4 ?Critical/);
    expect(screen.getByTestId("live-impact").textContent).toBe("15–100");
    await next(); await next();
    await pick(/^0 ?None/);
    await next();
    await pick(/^2 ?Moderate/);
    await next();
    await pick(/^0 ?None/);
    expect(screen.getByTestId("live-impact").textContent).toBe("25");
    await next();
    expect(screen.getByTestId("result-severity").textContent).toBe("Moderate");
    expect(screen.getByText(/Incomplete assessment/).parentElement?.textContent).toContain("Confidence level");

    await userEvent.click(screen.getByRole("button", { name: "Edit PI" }));
    await pick(/^4 ?Critical/);
    expect(screen.getByTestId("live-impact").textContent).toBe("60");
    expect(screen.getByTestId("live-severity").textContent).toBe("Critical");
  });

  it("loads an example, then imports a file and rejects a bad one", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<Calculator />);
    await userEvent.selectOptions(screen.getByLabelText("Load an example"), "humanoid-motion");
    await userEvent.click(screen.getByRole("button", { name: /8\. Summary/ }));
    expect(screen.getByTestId("result-impact").textContent).toBe("92.5");

    const input = screen.getByLabelText("Import assessment file");
    await userEvent.upload(input, new File(["{bad"], "bad.json", { type: "application/json" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Import failed");

    const exported = serializeAssessment(EXAMPLES[0].assessment);
    expect(parseAssessment(exported).ok).toBe(true);
    await userEvent.upload(input, new File([exported], "ok.json", { type: "application/json" }));
    await waitFor(() => expect(screen.getByText("Assessment imported.")).toBeTruthy());
    expect((screen.getByLabelText("Vulnerability title") as HTMLInputElement).value).toBe(EXAMPLES[0].assessment.vulnerability.title);
  });

  it("keeps separate saved copies when an example is loaded twice", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<Calculator />);
    for (let i = 0; i < 2; i++) {
      await userEvent.selectOptions(screen.getByLabelText("Load an example"), "consumer-root");
      await userEvent.click(screen.getByRole("button", { name: "Save" }));
    }
    expect(screen.getAllByRole("button", { name: "Open" })).toHaveLength(2);
  });

  it("saves only on request and can delete", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<Calculator />);
    await userEvent.type(screen.getByLabelText("Vulnerability title"), "Mine");
    expect(localStorage.length).toBe(0);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    const saved = screen.getByRole("region", { name: "Saved in this browser" });
    expect(within(saved).getByText(/Mine/)).toBeTruthy();
    await userEvent.click(within(saved).getByRole("button", { name: "Delete Mine" }));
    expect(within(saved).getByText("Nothing saved.")).toBeTruthy();
  });
});
