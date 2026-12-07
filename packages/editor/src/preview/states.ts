// The kitchen sink's states rows (K3 AC 4; CONTRACT § Studio): one row per variant, one cell per state,
// test id `foundry-state-<variant>-<state>`. A cell is the real catalog component with
// `data-force-state` set, so it computes from the same INTERACTION_TABLES CSS as a hovered, pressed or
// focused component (@foundry/catalog interactionCss); nothing here names a colour.
import type { Family, State } from "@foundry/engine";
import type { ForcedState } from "@foundry/catalog";

export type { State };

/** The five states every row shows (K3 AC 4). */
export const FIVE_STATES: readonly State[] = ["default", "hover", "active", "focus", "disabled"];
/** Chips and list items add `selected` (K3 AC 4). */
export const SIX_STATES: readonly State[] = [...FIVE_STATES, "selected"];

export interface StatesRowSpec {
  /** The `<variant>` of `foundry-state-<variant>-<state>`. */
  variant: string;
  /** What a person reads beside the row. */
  label: string;
  /** The INTERACTION_TABLES family the cells belong to (their `data-family`). */
  family: Family;
  states: readonly State[];
}

/** The rows the contract names: four button variants, the filter chip and the list item. */
export const CONTRACT_STATE_ROWS: readonly StatesRowSpec[] = [
  { variant: "primary", label: "Primary", family: "button-primary", states: FIVE_STATES },
  { variant: "secondary", label: "Secondary", family: "button-secondary", states: FIVE_STATES },
  { variant: "ghost", label: "Ghost", family: "button-ghost", states: FIVE_STATES },
  { variant: "destructive", label: "Destructive", family: "button-destructive", states: FIVE_STATES },
  { variant: "chip-filter", label: "Filter chip", family: "chip-filter", states: SIX_STATES },
  { variant: "list-item", label: "List item", family: "list-item", states: SIX_STATES },
];

/** Form controls get rows too (R11: every component and state); the tables give inputs no active or selected. */
export const FORM_STATE_ROWS: readonly StatesRowSpec[] = [
  { variant: "input", label: "Input", family: "input", states: ["default", "hover", "focus", "disabled"] },
  { variant: "checkbox", label: "Checkbox", family: "checkbox", states: ["default", "hover", "focus", "disabled", "selected"] },
  { variant: "radio", label: "Radio", family: "radio", states: ["default", "hover", "focus", "disabled", "selected"] },
];

export const stateRow = (variant: string): StatesRowSpec => {
  const row = [...CONTRACT_STATE_ROWS, ...FORM_STATE_ROWS].find((r) => r.variant === variant);
  if (!row) throw new Error(`no states row for "${variant}"`);
  return row;
};

export const stateTestId = (variant: string, state: State) => `foundry-state-${variant}-${state}`;

/** What a cell carries: its test id, and `data-force-state` for every state but the resting one. */
export function stateCellProps(variant: string, state: State): { "data-testid": string; "data-force-state"?: ForcedState } {
  return state === "default"
    ? { "data-testid": stateTestId(variant, state) }
    : { "data-testid": stateTestId(variant, state), "data-force-state": state };
}
