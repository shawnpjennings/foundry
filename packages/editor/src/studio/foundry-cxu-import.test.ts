// U3 (foundry-cxu) CODE PASS — "passes" (ACCEPTANCE § U3). The line names no file or API, so T0 locked none
// (e2e/helpers/CONTRACT.md § Walks for GUI beads); this is the builder's, next to the code. Covers the import
// flow's logic (what a text becomes, the bundle a report creates with its remaps), the library and its names,
// and the store's `saved` action. The browser behaviour is foundry-cxu-import-ui + foundry-cxu-walk.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROLE_KEYS, presets, validateBundle } from "@foundry/engine";
import { importedBundle, readImport, roleOptions, unstatedRoles } from "./import-flow";
import { copyName, createLibrary, importedName, uniqueName } from "./library";
import { editorReducer, isDirty, openState } from "./store";

const fixture = (name: string) => readFileSync(join(import.meta.dir, "..", "..", "..", "..", "fixtures", "design-md", name), "utf8");
const RAWBLOCK = fixture("rawblock.DESIGN.md");

describe("readImport", () => {
  test("a DESIGN.md becomes a report with a bundle; the report carries the undefined references", () => {
    const r = readImport(RAWBLOCK, { fileName: "rawblock.DESIGN.md" });
    expect(r.kind).toBe("report");
    if (r.kind !== "report") return;
    expect(r.result.bundle.name).toBe("RawBlock Design System");
    expect(r.result.report.undefinedReferences).toEqual(expect.arrayContaining(["content-secondary", "content-tertiary"]));
    expect(r.result.report.unmapped.map((u) => u.name)).toContain("disabled-border");
  });

  test("two ## Colors headings are an error with no bundle", () => {
    const r = readImport("# Twin\n\n## Colors\n\n- **Black** (#000000): Text\n\n## Colors\n\n- **Red** (#FF0000): Error\n", { fileName: null });
    expect(r.kind).toBe("error");
    if (r.kind === "error") expect(r.errors.join(" ")).toMatch(/duplicate/i);
  });

  test("empty text is an error, not an empty bundle", () => {
    expect(readImport("   \n", { fileName: null }).kind).toBe("error");
  });

  test("a *.foundry.json is a bundle as it is; an invalid one is an error", () => {
    const ok = readImport(JSON.stringify(presets.voicebox), { fileName: "vb.foundry.json" });
    expect(ok.kind).toBe("bundle");
    if (ok.kind === "bundle") expect(ok.bundle).toEqual(presets.voicebox);
    const bad = readImport(JSON.stringify({ name: "x" }), { fileName: "x.foundry.json" });
    expect(bad.kind).toBe("error");
    expect(readImport("{ not json", { fileName: "x.json" }).kind).toBe("error");
  });
});

describe("importedBundle: what Confirm creates", () => {
  const report = () => {
    const r = readImport(RAWBLOCK, { fileName: null });
    if (r.kind !== "report") throw new Error("expected a report");
    return r.result;
  };

  test("with no remaps: every role defined, the stated ones as stated, and it validates", () => {
    const { bundle } = report();
    const b = importedBundle(bundle, {});
    for (const k of ROLE_KEYS) expect(b.modes.light.roles[k], k).toBeDefined();
    for (const [k, v] of Object.entries(bundle.modes.light.roles)) expect(b.modes.light.roles[k]).toBe(v);
    expect(b.custom["disabled-border"]).toBe("#CCCCCC");
    expect(b.modes.dark.unset).toBe(true);
    expect(b.modes.dark.roles).toEqual(b.modes.light.roles);
    expect(validateBundle(b).ok).toBe(true);
  });

  test("a remap to Panel moves the value into card (light and the unset dark copy) and out of custom", () => {
    const { bundle } = report();
    const b = importedBundle(bundle, { "disabled-border": "card" });
    expect(b.modes.light.roles.card).toBe("#CCCCCC");
    expect(b.modes.dark.roles.card).toBe("#CCCCCC");
    expect("disabled-border" in b.custom).toBe(false);
    // Roles that fall back to card follow it (popover → card).
    expect(b.modes.light.roles.popover).toBe("#CCCCCC");
    // The import itself is untouched.
    expect(bundle.custom["disabled-border"]).toBe("#CCCCCC");
  });

  test("an empty remap keeps the custom token", () => {
    const { bundle } = report();
    expect(importedBundle(bundle, { "disabled-border": "" }).custom["disabled-border"]).toBe("#CCCCCC");
  });

  test("unstatedRoles counts the roles that follow fallbacks; a remap states one", () => {
    const { bundle } = report();
    const before = unstatedRoles(bundle, {});
    expect(before).toContain("card");
    expect(unstatedRoles(bundle, { "disabled-border": "card" })).not.toContain("card");
  });

  test("the remap choices cover every role once, labelled", () => {
    const keys = roleOptions().flatMap((g) => g.roles.map((r) => r.key));
    expect(keys.sort()).toEqual([...ROLE_KEYS].sort());
    const card = roleOptions().flatMap((g) => g.roles).find((r) => r.key === "card");
    expect(card?.label).toBe("Panel");
  });
});

describe("library names (U3 AC 9, U5 AC 2 and 7)", () => {
  const taken = ["Neutral", "RawBlock", "VoiceBox"];
  test("an import keeps its H1 when free, else gets (imported), then (2)", () => {
    expect(importedName("RawBlock Design System", taken)).toBe("RawBlock Design System");
    expect(importedName("VoiceBox", taken)).toBe("VoiceBox (imported)");
    expect(importedName("voicebox", taken)).toBe("voicebox (imported)");
    expect(importedName("VoiceBox", [...taken, "VoiceBox (imported)"])).toBe("VoiceBox (imported) (2)");
  });
  test("uniqueName and copyName", () => {
    expect(uniqueName("A", [])).toBe("A");
    expect(uniqueName("A", ["A", "A (2)"])).toBe("A (3)");
    expect(copyName("Neutral", taken)).toBe("Neutral copy");
    expect(copyName("Neutral", [...taken, "Neutral copy"])).toBe("Neutral copy (2)");
  });
});

describe("library", () => {
  test("add, get, put in place, and subscribers hear each change", () => {
    const lib = createLibrary();
    let heard = 0;
    const off = lib.subscribe(() => heard++);
    const a = lib.add(presets.rawblock);
    const b = lib.add(presets.voicebox);
    expect(a.id).not.toBe(b.id);
    expect(lib.list().map((e) => e.bundle.name)).toEqual(["RawBlock", "VoiceBox"]);
    lib.put(a.id, { ...presets.rawblock, name: "Edited" });
    expect(lib.get(a.id)?.bundle.name).toBe("Edited");
    expect(lib.list().length).toBe(2);
    lib.put("nope", presets.neutral);
    expect(heard).toBe(3);
    off();
    lib.add(presets.neutral);
    expect(heard).toBe(3);
  });
  test("list() is stable between changes (useSyncExternalStore needs a cached snapshot)", () => {
    const lib = createLibrary();
    lib.add(presets.neutral);
    expect(lib.list()).toBe(lib.list());
  });
});

describe("store: saved", () => {
  const edited = () =>
    editorReducer(openState(presets.rawblock, { kind: "library", id: "b1" }), { type: "set", key: "background", value: "#123456" });

  test("saved in place makes the edited bundle the baseline: not dirty, same source", () => {
    const s = edited();
    expect(isDirty(s)).toBe(true);
    const t = editorReducer(s, { type: "saved" });
    expect(isDirty(t)).toBe(false);
    expect(t.bundle.modes.light.roles.background).toBe("#123456");
    expect(t.source).toEqual({ kind: "library", id: "b1" });
  });

  test("saved as a new entry moves the editor onto it", () => {
    const s = editorReducer(openState(presets.neutral, { kind: "preset", preset: "neutral" }), { type: "set", key: "background", value: "#123456" });
    const copy = { ...s.bundle, name: "Neutral copy" };
    const t = editorReducer(s, { type: "saved", bundle: copy, source: { kind: "library", id: "b2" } });
    expect(isDirty(t)).toBe(false);
    expect(t.bundle.name).toBe("Neutral copy");
    expect(t.source).toEqual({ kind: "library", id: "b2" });
  });
});
