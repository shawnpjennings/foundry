// U8 (foundry-m1m) CODE PASS — "bun test passes" (ACCEPTANCE § U8). The line names no file, so T0 locked
// none (e2e/helpers/CONTRACT.md); this is the builder's, next to the code. Covers the Sidebar and Page
// header sections (AC 1, 2) and that their edits reach the pane only through the sidebar and header
// variables and attributes (the data half of AC 3; the surfaces themselves are K5's).
import { describe, expect, test } from "bun:test";
import { presets, toCssVars, type Bundle } from "@foundry/engine";
import { CONTROL_BY_KEY, sectionControls, sectionGroups } from "./controls";
import { editorReducer, isDirty, openState, type EditorAction } from "./store";

const open = () => openState(presets.neutral, { kind: "preset", preset: "neutral" });
const run = (...actions: EditorAction[]) => actions.reduce(editorReducer, open());
const varsOf = (b: Bundle) => Object.fromEntries(toCssVars(b, "light").vars);

describe("the Sidebar section (U8 AC 1)", () => {
  test("rail background/text/accent/border/ring, width, menu style and menu accent, each with a tier", () => {
    const keys = sectionControls("sidebar").map((c) => c.key);
    for (const k of ["sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-border", "sidebar-ring", "sidebar-width", "sidebar-menu", "sidebar-menu-accent"]) {
      expect(keys).toContain(k);
    }
    for (const k of ["sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-border", "sidebar-ring"]) {
      expect(CONTROL_BY_KEY.get(k)).toMatchObject({ kind: "color", tier: "token", section: "sidebar" });
    }
    expect(CONTROL_BY_KEY.get("sidebar-width")).toMatchObject({ kind: "length", tier: "token" });
    expect(CONTROL_BY_KEY.get("sidebar-menu")).toMatchObject({ tier: "variant", options: ["solid", "translucent", "inverted"] });
    expect(CONTROL_BY_KEY.get("sidebar-menu-accent")).toMatchObject({ tier: "variant", options: ["subtle", "bold"] });
    expect(sectionGroups("sidebar").map((g) => g.title)).toEqual(["Rail colours", "Settings"]);
  });
});

describe("the Header section (U8 AC 2)", () => {
  test("background/text/border, height and sticky", () => {
    expect(sectionControls("header").map((c) => c.key)).toEqual(["header", "header-foreground", "header-border", "header-height", "header-sticky"]);
    expect(CONTROL_BY_KEY.get("header-height")).toMatchObject({ kind: "length", tier: "token" });
    expect(CONTROL_BY_KEY.get("header-sticky")).toMatchObject({ kind: "boolean", tier: "variant", options: ["true", "false"] });
  });
});

describe("edits reach the pane only through the group's variables (U8 AC 3, data half)", () => {
  test("rail colours are per mode and emit --sidebar-*", () => {
    const s = run({ type: "set", key: "sidebar", value: "#123456" }, { type: "set", key: "sidebar-ring", value: "#654321" });
    expect(s.bundle.modes.light.roles.sidebar).toBe("#123456");
    expect(s.bundle.modes.dark.roles.sidebar).toBe(presets.neutral.modes.dark.roles.sidebar);
    expect(varsOf(s.bundle)["--sidebar"]).toBe("#123456");
    expect(varsOf(s.bundle)["--sidebar-ring"]).toBe("#654321");
  });

  test("width, menu style, menu accent, header height and sticky write the group settings", () => {
    const s = run(
      { type: "set", key: "sidebar-width", value: "300px" },
      { type: "set", key: "sidebar-menu", value: "inverted" },
      { type: "set", key: "sidebar-menu-accent", value: "bold" },
      { type: "set", key: "header-height", value: "72px" },
      { type: "set", key: "header-sticky", value: "false" },
    );
    expect(s.bundle.sidebar).toEqual({ width: "300px", menu: "inverted", menuAccent: "bold" });
    expect(s.bundle.header).toEqual({ height: "72px", sticky: false });
    const { vars, attrs } = toCssVars(s.bundle, "light");
    expect(Object.fromEntries(vars)["--sidebar-width"]).toBe("300px");
    expect(Object.fromEntries(vars)["--header-height"]).toBe("72px");
    expect(attrs).toMatchObject({ "data-sidebar-menu": "inverted", "data-sidebar-menu-accent": "bold", "data-header-sticky": "false" });
  });

  test("nothing outside the sidebar and header groups moves", () => {
    const before = varsOf(presets.neutral);
    const s = run(
      { type: "set", key: "sidebar", value: "#123456" },
      { type: "set", key: "header", value: "#654321" },
      { type: "set", key: "sidebar-width", value: "300px" },
      { type: "set", key: "header-height", value: "72px" },
    );
    const after = varsOf(s.bundle);
    const moved = Object.keys(after).filter((k) => after[k] !== before[k]);
    expect(moved.sort()).toEqual(["--header", "--header-height", "--sidebar", "--sidebar-width"]);
    const { attrs } = toCssVars(s.bundle, "light");
    expect(attrs).toEqual(toCssVars(presets.neutral, "light").attrs);
  });

  test("reset puts the group settings back and clears dirty", () => {
    const s = run(
      { type: "set", key: "sidebar-menu", value: "translucent" },
      { type: "set", key: "header-sticky", value: "false" },
      { type: "reset", key: "sidebar-menu" },
      { type: "reset", key: "header-sticky" },
    );
    expect(s.bundle.sidebar).toEqual(presets.neutral.sidebar);
    expect(s.bundle.header).toEqual(presets.neutral.header);
    expect(isDirty(s)).toBe(false);
  });
});
