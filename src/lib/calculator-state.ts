/** Pure state machine for the calculator, testable without a DOM. */
import { emptyAssessment } from "@/core/validation/io";
import type { Assessment } from "@/core/validation/schema";

export const STEPS = [
  "Vulnerability", "Attack Feasibility", "Cybersecurity Impact", "Robotic Context",
  "Physical Impact", "Operational Impact", "Safety Degradation", "Summary",
] as const;
export const LAST_STEP = STEPS.length - 1;

export interface CalculatorState { assessment: Assessment; step: number; dirty: boolean }

export type Action =
  | { type: "update"; recipe: (draft: Assessment) => void; now?: string }
  | { type: "goto"; step: number }
  | { type: "next" }
  | { type: "back" }
  | { type: "load"; assessment: Assessment; step?: number; dirty?: boolean }
  | { type: "reset" }
  | { type: "saved" };

const clamp = (n: number) => Math.min(LAST_STEP, Math.max(0, Math.trunc(n) || 0));

export const initialState = (): CalculatorState => ({
  // Fixed values keep server and client renders identical; "reset" assigns real ones.
  assessment: emptyAssessment("1970-01-01T00:00:00.000Z", "unsaved"), step: 0, dirty: false,
});

export function reducer(state: CalculatorState, action: Action): CalculatorState {
  switch (action.type) {
    case "update": {
      const draft = structuredClone(state.assessment);
      action.recipe(draft);
      draft.updatedAt = action.now ?? new Date().toISOString();
      return { ...state, assessment: draft, dirty: true };
    }
    case "goto": return { ...state, step: clamp(action.step) };
    case "next": return { ...state, step: clamp(state.step + 1) };
    case "back": return { ...state, step: clamp(state.step - 1) };
    case "load": return { assessment: structuredClone(action.assessment), step: clamp(action.step ?? 0), dirty: action.dirty ?? false };
    case "reset": return { assessment: emptyAssessment(), step: 0, dirty: false };
    case "saved": return { ...state, dirty: false };
  }
}
