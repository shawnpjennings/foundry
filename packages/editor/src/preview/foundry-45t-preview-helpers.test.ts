// K3 (foundry-45t) CODE PASS — "bun test for preview helpers" (ACCEPTANCE § K3). The line names no file
// or API, so T0 locked none (e2e/helpers/CONTRACT.md); this is the builder's, next to the code.
// Covers the pure helpers the kitchen sink, the host and the shell share: the backdrop and its
// persistence (AC 3, 8), the states rows and their forced-state props (AC 4), the section list
// (AC 6) and the unset mode's banner and design path (AC 7).
import { describe, expect, test } from "bun:test";
import { presets } from "@foundry/engine";
import { STATE_SELECTORS } from "@foundry/catalog";
import {
  BACKDROPS, BACKDROP_HEX, BACKDROP_STORAGE_KEY, DEFAULT_BACKDROP, loadBackdrop, parseBackdrop, saveBackdrop,
} from "./backdrop";
import { designConfirmText, designMode, designModes, editedModes, isUnset, unsetBannerText, unsetTargets } from "./editing";
import { CONTRACT_STATE_ROWS, FORM_STATE_ROWS, stateCellProps, stateRow, stateTestId } from "./states";
import { SECTION_IDS } from "./sections/parts";
import { sourceMode } from "./params";

/** An in-memory Storage stand-in. */
function memoryStore(init: Record<string, string> = {}) {
  const data = new Map(Object.entries(init));
  return {
    data,
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
  };
}

describe("backdrop (K3 AC 3, 8)", () => {
  test("white, black and gray map to #ffffff, #000000 and #808080; gray is the default", () => {
    expect([...BACKDROPS]).toEqual(["white", "black", "gray"]);
    expect(BACKDROP_HEX).toEqual({ white: "#ffffff", black: "#000000", gray: "#808080" });
    expect(DEFAULT_BACKDROP).toBe("gray");
  });

  test("parseBackdrop accepts the three names (any case, trimmed) and falls back to gray", () => {
    expect(parseBackdrop("black")).toBe("black");
    expect(parseBackdrop(" White ")).toBe("white");
    for (const bad of ["bone", "", null, undefined, 3, "#808080"]) expect(parseBackdrop(bad)).toBe("gray");
  });

  test("a saved choice loads back; nothing saved loads gray", () => {
    const store = memoryStore();
    expect(loadBackdrop(store)).toBe("gray");
    expect(saveBackdrop("black", store)).toBe(true);
    expect(store.data.get(BACKDROP_STORAGE_KEY)).toBe("black");
    expect(loadBackdrop(store)).toBe("black");
    saveBackdrop("white", store);
    expect(loadBackdrop(store)).toBe("white");
  });

  test("no storage, a refusing storage or a stale value never breaks the default", () => {
    expect(loadBackdrop(null)).toBe("gray");
    expect(saveBackdrop("black", null)).toBe(false);
    const refusing = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("quota"); } };
    expect(loadBackdrop(refusing)).toBe("gray");
    expect(saveBackdrop("black", refusing)).toBe(false);
    expect(loadBackdrop(memoryStore({ [BACKDROP_STORAGE_KEY]: "bone" }))).toBe("gray");
  });
});

describe("states rows (K3 AC 4)", () => {
  test("the four button variants have default · hover · active · focus · disabled; chips and list items add selected", () => {
    const rows: Record<string, string[]> = Object.fromEntries(CONTRACT_STATE_ROWS.map((r) => [r.variant, [...r.states]]));
    const five = ["default", "hover", "active", "focus", "disabled"];
    expect(rows).toEqual({
      primary: five, secondary: five, ghost: five, destructive: five,
      "chip-filter": [...five, "selected"], "list-item": [...five, "selected"],
    });
  });

  test("each row names the INTERACTION_TABLES family its cells belong to", () => {
    expect(CONTRACT_STATE_ROWS.map((r) => r.family)).toEqual([
      "button-primary", "button-secondary", "button-ghost", "button-destructive", "chip-filter", "list-item",
    ]);
    expect(FORM_STATE_ROWS.map((r) => r.family)).toEqual(["input", "checkbox", "radio"]);
  });

  test("cell test ids are foundry-state-<variant>-<state>", () => {
    expect(stateTestId("primary", "hover")).toBe("foundry-state-primary-hover");
    expect(stateTestId("chip-filter", "selected")).toBe("foundry-state-chip-filter-selected");
  });

  test("a cell forces its state with data-force-state (the catalog's own selector); the resting cell forces nothing", () => {
    expect(stateCellProps("primary", "default")).toEqual({ "data-testid": "foundry-state-primary-default" });
    for (const row of [...CONTRACT_STATE_ROWS, ...FORM_STATE_ROWS]) {
      for (const s of row.states) {
        if (s === "default") continue;
        const p = stateCellProps(row.variant, s);
        expect(p["data-force-state"]).toBe(s);
        // The generated INTERACTION_TABLES CSS honours exactly this attribute for the state.
        expect(STATE_SELECTORS[s]).toContain(`[data-force-state="${s}"]`);
      }
    }
  });

  test("stateRow finds a row by variant and refuses an unknown one", () => {
    expect(stateRow("list-item").states).toContain("selected");
    expect(() => stateRow("nope")).toThrow();
  });
});

describe("sections (K3 AC 6)", () => {
  test("Actions … Pages, in order", () => {
    expect([...SECTION_IDS]).toEqual(["actions", "forms", "status", "surfaces", "navigation", "overlays", "data", "type", "registries", "pages"]);
  });
});

describe("unset modes (K3 AC 7; R2)", () => {
  test("RawBlock and VoiceBox dark are unset and show light's copy; Neutral's dark is designed", () => {
    for (const p of ["rawblock", "voicebox"] as const) {
      expect(isUnset(presets[p], "dark")).toBe(true);
      expect(sourceMode(presets[p], "dark")).toBe("light");
      expect(sourceMode(presets[p], "light")).toBe("light");
    }
    expect(isUnset(presets.neutral, "dark")).toBe(false);
    expect(sourceMode(presets.neutral, "dark")).toBe("dark");
  });

  test("the banner text", () => {
    expect(unsetBannerText("light")).toBe("undesigned copy of light — edit to design it");
  });

  test("editing modes route to light, dark or both; only unset targets need a confirmation", () => {
    expect(editedModes("light")).toEqual(["light"]);
    expect(editedModes("dark")).toEqual(["dark"]);
    expect(editedModes("both")).toEqual(["light", "dark"]);
    expect(unsetTargets(presets.rawblock, "light")).toEqual([]);
    expect(unsetTargets(presets.rawblock, "dark")).toEqual(["dark"]);
    expect(unsetTargets(presets.rawblock, "both")).toEqual(["dark"]);
    expect(unsetTargets(presets.neutral, "dark")).toEqual([]);
  });

  test("designing dark clears unset, keeps the copy on screen (light's roles) and leaves the preset untouched", () => {
    const before = JSON.stringify(presets.rawblock);
    const designed = designMode(presets.rawblock, "dark");
    expect(designed).not.toBe(presets.rawblock);
    expect(designed.modes.dark.unset).toBe(false);
    expect(designed.modes.dark.roles).toEqual(presets.rawblock.modes.light.roles);
    expect(designed.modes.dark.roles).not.toBe(presets.rawblock.modes.light.roles);
    expect(designed.modes.light).toBe(presets.rawblock.modes.light);
    expect(sourceMode(designed, "dark")).toBe("dark");
    expect(unsetTargets(designed, "dark")).toEqual([]);
    expect(JSON.stringify(presets.rawblock)).toBe(before);
  });

  test("the copy is the one the unset mode stores (on screen), not light edited since (W-DoD step 4)", () => {
    // W-DoD step 4: #123456 into light's Canvas leaves the unset dark pane as it was; confirming Dark then
    // designs it from that copy, so reset returns it to the value on screen before the confirm.
    const edited = { ...presets.voicebox, modes: { ...presets.voicebox.modes, light: { ...presets.voicebox.modes.light, roles: { ...presets.voicebox.modes.light.roles, background: "#123456" } } } };
    expect(designMode(edited, "dark").modes.dark.roles.background).toBe(presets.voicebox.modes.dark.roles.background);
    expect(designMode(edited, "dark").modes.dark.roles).toEqual(presets.voicebox.modes.dark.roles);
  });

  test("a designed mode is returned as is; designModes applies each", () => {
    expect(designMode(presets.neutral, "dark")).toBe(presets.neutral);
    expect(designModes(presets.rawblock, []).modes.dark.unset).toBe(true);
    expect(designModes(presets.rawblock, ["dark"]).modes.dark.unset).toBe(false);
  });

  test("the confirmation says what is undesigned and what designing does", () => {
    const t = designConfirmText(presets.rawblock, ["dark"]);
    expect(t.title).toBe("Design dark?");
    expect(t.body).toMatch(/Dark is an undesigned copy of light\./);
    expect(t.body).toContain(presets.rawblock.name);
    expect(t.ok).toBe("Design dark");
  });
});
