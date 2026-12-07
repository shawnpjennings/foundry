// the interaction tables as test data — FIXTURE cells only (T0, foundry-c7u).
// A *derived* cell is the builder's generalization; the critic judges it against the fixture prose,
// so no locked test binds it. Where a fixture value was normalized to darken(x) in the table, the
// test asserts "darker than x" (luminance), because color-mix(in oklch, x, black 12%) does not
// reproduce the fixture's literal hex and ACCEPTANCE (K1 AC 2) compares luminance.
//
// Expectations are CSS expressions resolved inside the component's own scope, so they follow the
// bundle's values. Neutral is shadcn stock and has no fixture cells.

export type Expect =
  | { prop: string; eq: string }                 // colour property equals a CSS colour expression
  | { prop: string; darkerThan: string }         // colour property's luminance < the expression's
  | { prop: string; px: number | string }        // length equals N px, or the px of a token var
  | { prop: string; is: string }                 // exact computed string (e.g. "underline", "none")
  | { prop: string; contains: string };          // computed string contains (e.g. box-shadow parts)

export interface Cell { family: string; state: "default" | "hover" | "active" | "focus" | "disabled" | "selected"; expect: Expect[] }

const v = (role: string) => `var(--${role})`;

export const FIXTURE_CELLS: Record<"rawblock" | "voicebox", Cell[]> = {
  rawblock: [
    { family: "button-primary", state: "default", expect: [{ prop: "background-color", eq: v("primary") }, { prop: "color", eq: v("primary-foreground") }] },
    { family: "button-primary", state: "hover", expect: [{ prop: "background-color", eq: v("background") }, { prop: "color", eq: v("foreground") }] },
    { family: "button-primary", state: "active", expect: [{ prop: "background-color", eq: v("primary") }, { prop: "color", eq: v("primary-foreground") }, { prop: "border-top-width", px: "bw-heavy" }] },
    { family: "button-secondary", state: "default", expect: [{ prop: "background-color", eq: v("background") }, { prop: "color", eq: v("foreground") }] },
    { family: "button-secondary", state: "hover", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("background") }] },
    { family: "button-ghost", state: "default", expect: [{ prop: "text-decoration-line", is: "underline" }] },
    { family: "button-ghost", state: "hover", expect: [{ prop: "color", eq: v("link") }] },
    { family: "button-destructive", state: "default", expect: [{ prop: "background-color", eq: v("destructive") }] },
    { family: "button-destructive", state: "hover", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("destructive") }] },
    { family: "button-primary", state: "disabled", expect: [{ prop: "background-color", eq: v("muted") }, { prop: "opacity", is: "1" }] },
    { family: "input", state: "default", expect: [{ prop: "background-color", eq: v("muted") }, { prop: "border-top-width", px: "bw-default" }] },
    { family: "input", state: "focus", expect: [{ prop: "border-top-width", px: "bw-heavy" }, { prop: "outline-style", is: "none" }] },
    { family: "list-item", state: "hover", expect: [{ prop: "text-decoration-line", is: "underline" }] },
    { family: "list-item", state: "active", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("background") }] },
    { family: "chip-filter", state: "selected", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("background") }] },
    { family: "checkbox", state: "selected", expect: [{ prop: "background-color", eq: v("foreground") }] },
    { family: "card-elevated", state: "default", expect: [{ prop: "border-top-width", px: "bw-heavy" }, { prop: "border-left-width", px: "bw-heavy" }, { prop: "border-bottom-width", px: "bw-heavy" }, { prop: "border-right-width", px: "bw-heavy" }, { prop: "box-shadow", is: "none" }] },
  ],
  voicebox: [
    { family: "button-primary", state: "default", expect: [{ prop: "background-color", eq: v("primary") }, { prop: "color", eq: v("primary-foreground") }] },
    { family: "button-primary", state: "hover", expect: [{ prop: "background-color", eq: v("highlight") }, { prop: "border-top-color", eq: v("highlight") }] },
    { family: "button-primary", state: "active", expect: [{ prop: "background-color", darkerThan: v("highlight") }] },
    { family: "button-secondary", state: "hover", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("background") }] },
    { family: "button-ghost", state: "hover", expect: [{ prop: "color", eq: v("highlight") }] },
    { family: "button-ghost", state: "active", expect: [{ prop: "color", darkerThan: v("highlight") }] },
    { family: "button-destructive", state: "hover", expect: [{ prop: "background-color", darkerThan: v("destructive") }] },
    { family: "button-primary", state: "disabled", expect: [{ prop: "opacity", is: "0.35" }] },
    { family: "card", state: "hover", expect: [{ prop: "border-top-color", eq: v("border-strong") }] },
    { family: "input", state: "focus", expect: [{ prop: "box-shadow", contains: "0px 0px 0px 2px" }, { prop: "box-shadow", contains: "0px 0px 0px 4px" }, { prop: "border-top-color", eq: v("foreground") }] },
    { family: "input", state: "disabled", expect: [{ prop: "opacity", is: "0.5" }, { prop: "background-color", eq: v("card") }] },
    { family: "list-item", state: "hover", expect: [{ prop: "background-color", eq: v("card") }] },
    { family: "list-item", state: "active", expect: [{ prop: "background-color", darkerThan: v("card") }] },
    { family: "chip-filter", state: "default", expect: [{ prop: "color", eq: v("muted-foreground") }, { prop: "border-top-color", eq: v("input") }] },
    { family: "chip-filter", state: "selected", expect: [{ prop: "background-color", eq: v("foreground") }, { prop: "color", eq: v("background") }, { prop: "border-top-color", eq: v("foreground") }] },
    { family: "checkbox", state: "hover", expect: [{ prop: "background-color", eq: v("card") }] },
    { family: "checkbox", state: "selected", expect: [{ prop: "background-color", eq: v("foreground") }] },
    { family: "card-elevated", state: "default", expect: [{ prop: "border-top-width", px: 4 }, { prop: "border-top-color", eq: v("highlight") }, { prop: "box-shadow", is: "none" }] },
  ],
};
