// U2 (foundry-1i8) CODE PASS — "bun test for store actions" (ACCEPTANCE § U2). The line names no file or
// API, so T0 locked none (e2e/helpers/CONTRACT.md); this is the builder's, next to the code. Covers the
// editor store's actions (set, reset, editing mode, custom tokens, dirty), the controls model the panel
// is built from (sections, tiers, parsing) and the colour maths behind the hex / oklch / picker fields.
import { describe, expect, test } from "bun:test";
import { CONTROLS, CSS_NAMED_COLORS, TOKEN_KEYS, VARIANT_KEYS, presets, toCssVars, type Bundle } from "@foundry/engine";
import {
  NAMED_COLORS, clampOklch, describeColor, formatOklch, inGamut, oklchToRgba, parseColor, parseHexInput, parseOklchInput, rgbaToOklch,
  toHex, withPickerRgb,
} from "./color";
import {
  CONTROL_BY_KEY, SECTION_ORDER, fontStackFrom, parseCustom, parseScalar, readControl, sectionControls, withFailedFontsDropped, withoutFamilies,
} from "./controls";
import { parseFontFaces, wantsRequest } from "./google-fonts";
import { createEditorStore, editorReducer, isDirty, openState, sameValue, targetModes, type EditorState } from "./store";

const neutral = () => openState(presets.neutral, { kind: "preset", preset: "neutral" });
const rawblock = () => openState(presets.rawblock, { kind: "preset", preset: "rawblock" });
const run = (s: EditorState, ...actions: Parameters<typeof editorReducer>[1][]) => actions.reduce(editorReducer, s);
const role = (b: Bundle, mode: "light" | "dark", key: string) => b.modes[mode].roles[key];

describe("store actions (U2 AC 3, 7, 9, 11, 12)", () => {
  test("set a colour in Light: only light's role moves, and the bundle is dirty", () => {
    const s0 = neutral();
    expect(isDirty(s0)).toBe(false);
    const s1 = run(s0, { type: "set", key: "background", value: "#123456" });
    expect(role(s1.bundle, "light", "background")).toBe("#123456");
    expect(role(s1.bundle, "dark", "background")).toBe(role(s0.bundle, "dark", "background"));
    expect(isDirty(s1)).toBe(true);
    // Structural sharing: the dark mode object is untouched.
    expect(s1.bundle.modes.dark).toBe(s0.bundle.modes.dark);
  });

  test("Dark edits dark only; Both edits both", () => {
    const d = run(neutral(), { type: "editing", mode: "dark" }, { type: "set", key: "background", value: "#123456" });
    expect(role(d.bundle, "dark", "background")).toBe("#123456");
    expect(role(d.bundle, "light", "background")).toBe(presets.neutral.modes.light.roles.background);
    const b = run(neutral(), { type: "editing", mode: "both" }, { type: "set", key: "background", value: "#654321" });
    expect(role(b.bundle, "light", "background")).toBe("#654321");
    expect(role(b.bundle, "dark", "background")).toBe("#654321");
  });

  test("reset restores the opened value and clears that control's contribution to dirty", () => {
    const s = run(neutral(), { type: "set", key: "background", value: "#123456" }, { type: "reset", key: "background" });
    expect(role(s.bundle, "light", "background")).toBe(presets.neutral.modes.light.roles.background);
    expect(isDirty(s)).toBe(false);
    // Two edits, one reset: still dirty through the other.
    const t = run(neutral(), { type: "set", key: "background", value: "#123456" }, { type: "set", key: "radius", value: "12px" }, { type: "reset", key: "background" });
    expect(isDirty(t)).toBe(true);
    expect(isDirty(run(t, { type: "reset", key: "radius" }))).toBe(false);
  });

  test("reset only reaches the modes being edited (W-DoD step 4: light keeps its edit)", () => {
    const s = run(
      rawblock(),
      { type: "set", key: "background", value: "#123456" },
      { type: "editing", mode: "dark" },
      { type: "set", key: "background", value: "#0B0B0B" },
      { type: "reset", key: "background" },
    );
    expect(role(s.bundle, "light", "background")).toBe("#123456");
    // Dark was an undesigned copy of light: reset returns it to the preset value that copy showed.
    expect(role(s.bundle, "dark", "background")).toBe(presets.rawblock.modes.light.roles.background);
  });

  test("choosing an unset mode designs it from the copy on screen (U2 AC 9)", () => {
    const s0 = rawblock();
    expect(s0.bundle.modes.dark.unset).toBe(true);
    const s1 = run(s0, { type: "set", key: "primary", value: "#FF0000" }, { type: "editing", mode: "dark" });
    expect(s1.editing).toBe("dark");
    expect(s1.bundle.modes.dark.unset).toBe(false);
    // The copy on screen is the one the unset dark stores: a light edit made before the confirm does not reach
    // it (W-DoD step 4, locked foundry-dmk-walk: #123456 into light's Canvas leaves the unset dark pane as it was).
    expect(role(s1.bundle, "light", "primary")).toBe("#FF0000");
    expect(role(s1.bundle, "dark", "primary")).toBe(presets.rawblock.modes.dark.roles.primary);
    expect(targetModes(s1)).toEqual(["dark"]);
    // Opening with ?mode=dark on an unset bundle starts in Light (the studio asks first).
    expect(openState(presets.rawblock, { kind: "preset", preset: "rawblock" }, "dark").editing).toBe("light");
    expect(openState(presets.neutral, { kind: "preset", preset: "neutral" }, "dark").editing).toBe("dark");
  });

  test("scalars, variants and group settings write their bundle paths", () => {
    const s = run(
      neutral(),
      { type: "set", key: "radius", value: "12px" },
      { type: "set", key: "interaction", value: "invert" },
      { type: "set", key: "icons", value: "none" },
      { type: "set", key: "header-sticky", value: "false" },
    );
    expect(s.bundle.tokens.radius).toBe("12px");
    expect(s.bundle.variants.interaction).toBe("invert");
    expect(s.bundle.icons.library).toBe("none");
    expect(s.bundle.header.sticky).toBe(false);
    expect(toCssVars(s.bundle, "light").attrs["data-interaction"]).toBe("invert");
    expect(run(s, { type: "set", key: "no-such-control", value: "x" })).toBe(s);
  });

  test("custom tokens: edit, reset, delete (U2 AC 11)", () => {
    const s0 = rawblock();
    const s1 = run(s0, { type: "set-custom", key: "disabled-border", value: "#111111" });
    expect(s1.bundle.custom["disabled-border"]).toBe("#111111");
    expect(isDirty(s1)).toBe(true);
    const s2 = run(s1, { type: "reset-custom", key: "disabled-border" });
    expect(s2.bundle.custom["disabled-border"]).toBe("#CCCCCC");
    expect(isDirty(s2)).toBe(false);
    const s3 = run(s0, { type: "delete-custom", key: "disabled-border" });
    expect("disabled-border" in s3.bundle.custom).toBe(false);
    expect(toCssVars(s3.bundle, "light").vars.some(([k]) => k === "--disabled-border")).toBe(false);
  });

  test("open starts over from a bundle and keeps the editing mode when it can", () => {
    const s = run(neutral(), { type: "editing", mode: "dark" }, { type: "set", key: "radius", value: "3px" });
    const t = run(s, { type: "open", bundle: presets.voicebox, source: { kind: "preset", preset: "voicebox" } });
    expect(t.bundle).toBe(presets.voicebox);
    expect(isDirty(t)).toBe(false);
    expect(t.editing).toBe("light"); // VoiceBox's dark is unset
  });

  test("sameValue ignores key order and undefined keys", () => {
    expect(sameValue({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 })).toBe(true);
    expect(sameValue({ a: 1, x: undefined }, { a: 1 })).toBe(true);
    expect(sameValue({ a: [1, 2] }, { a: [2, 1] })).toBe(false);
    expect(sameValue({ a: false }, { a: undefined })).toBe(false);
  });

  test("createEditorStore notifies only on a change", () => {
    const store = createEditorStore(neutral());
    let n = 0;
    const off = store.subscribe(() => n++);
    store.dispatch({ type: "set", key: "radius", value: "12px" });
    store.dispatch({ type: "set", key: "no-such-control", value: "x" });
    expect(n).toBe(1);
    expect(store.get().bundle.tokens.radius).toBe("12px");
    off();
    store.dispatch({ type: "set", key: "radius", value: "4px" });
    expect(n).toBe(1);
  });
});

describe("the controls model (U2 AC 1, 2, 8, 14)", () => {
  test("every schema control sits in exactly one panel section, the nine sections plus custom", () => {
    expect(SECTION_ORDER).toEqual(["color", "type", "shape", "space", "elevation", "behavior", "icons", "sidebar", "header", "custom"]);
    const placed = SECTION_ORDER.flatMap((s) => sectionControls(s).map((c) => c.key));
    expect(placed.sort()).toEqual(CONTROLS.map((c) => c.key).sort());
    expect(placed.length).toBeGreaterThanOrEqual(20);
  });

  test("tiers come from the schema: seven behavior variants, tokens for the scalars", () => {
    const behavior = sectionControls("behavior").map((c) => c.key);
    expect(behavior).toEqual(["interaction", "disabled", "disabled-opacity", "focus", "emphasis", "labelCase", "labelFont", "inputFont"]);
    for (const k of VARIANT_KEYS) expect(CONTROL_BY_KEY.get(k)?.tier).toBe("variant");
    for (const k of TOKEN_KEYS) expect(CONTROL_BY_KEY.get(k)?.tier).toBe("token");
    for (const k of ["tracking-label", "tracking-button", "spacing-base", "density", "font-size-base", "type-ratio"]) expect(CONTROL_BY_KEY.has(k)).toBe(true);
    expect(sectionControls("elevation").map((c) => c.key)).toEqual(["shadow", "shadow-sm", "shadow-md", "shadow-lg"]);
  });

  test("readControl shows roles as the pane shows them (an unset mode reads its copy)", () => {
    const def = CONTROL_BY_KEY.get("background")!;
    expect(readControl(presets.rawblock, def, "dark")).toBe(presets.rawblock.modes.light.roles.background);
    expect(readControl(presets.neutral, CONTROL_BY_KEY.get("header-sticky")!, "light")).toBe("true");
    expect(readControl(presets.neutral, CONTROL_BY_KEY.get("radius")!, "light")).toBe("0.625rem");
  });

  test("scalar parsing: lengths, bounded numbers, shadows", () => {
    const len = CONTROL_BY_KEY.get("radius")!;
    expect(parseScalar(len, "12")).toEqual({ ok: true, value: "12px" });
    expect(parseScalar(len, "0.75rem")).toEqual({ ok: true, value: "0.75rem" });
    expect(parseScalar(len, "-1").ok).toBe(false);
    expect(parseScalar(len, "twelve").ok).toBe(false);
    const op = CONTROL_BY_KEY.get("disabled-opacity")!;
    expect(parseScalar(op, "0.35")).toEqual({ ok: true, value: "0.35" });
    expect(parseScalar(op, "1.5").ok).toBe(false);
    expect(parseScalar(CONTROL_BY_KEY.get("density")!, "0.1").ok).toBe(false);
    expect(parseScalar(CONTROL_BY_KEY.get("shadow-md")!, "0 0 0 7px rgb(1, 2, 3)")).toEqual({ ok: true, value: "0 0 0 7px rgb(1, 2, 3)" });
    expect(parseScalar(CONTROL_BY_KEY.get("shadow-md")!, "0 0 0 red; color: blue").ok).toBe(false);
    expect(parseCustom("a;b").ok).toBe(false);
    expect(parseCustom(" 4px ")).toEqual({ ok: true, value: "4px" });
  });

  test("font picks keep the stack's fallbacks; failed faces drop out of the preview", () => {
    expect(fontStackFrom("font-heading", "Archivo Black", "Geist, ui-sans-serif, system-ui, sans-serif")).toEqual({ ok: true, value: "'Archivo Black', ui-sans-serif, system-ui, sans-serif" });
    expect(fontStackFrom("font-mono", "JetBrains Mono", "'Space Mono'")).toEqual({ ok: true, value: "'JetBrains Mono', monospace" });
    expect(fontStackFrom("font-body", "Inter, sans-serif", "x")).toEqual({ ok: true, value: "Inter, sans-serif" });
    expect(fontStackFrom("font-body", "", "x").ok).toBe(false);
    expect(withoutFamilies("'Archivo Black', ui-sans-serif, sans-serif", new Set(["archivo black"]))).toBe("ui-sans-serif, sans-serif");
    const b = { ...presets.neutral, tokens: { ...presets.neutral.tokens, "font-heading": "'Space Grotesk', sans-serif" } };
    expect(withFailedFontsDropped(b, new Set(["space grotesk"])).tokens["font-heading"]).toBe("sans-serif");
    expect(withFailedFontsDropped(b, new Set())).toBe(b);
    expect(wantsRequest("Space Grotesk")).toBe(true);
    expect(wantsRequest("Geist")).toBe(false);
    expect(wantsRequest("sans-serif")).toBe(false);
  });

  test("Google Fonts css2 faces are read, the Latin one marked", () => {
    const css = `/* latin-ext */\n@font-face {\n  font-family: 'Archivo Black';\n  font-style: normal;\n  font-weight: 400;\n  src: url(https://fonts.gstatic.com/a.woff2) format('woff2');\n  unicode-range: U+0100-02BA;\n}\n/* latin */\n@font-face {\n  font-family: 'Archivo Black';\n  font-style: normal;\n  font-weight: 400;\n  src: url(https://fonts.gstatic.com/b.woff2) format('woff2');\n  unicode-range: U+0000-00FF, U+0131;\n}`;
    const faces = parseFontFaces(css);
    expect(faces.length).toBe(2);
    expect(faces.map((f) => f.latin)).toEqual([false, true]);
    expect(faces[1]!.src).toContain("b.woff2");
  });
});

describe("colour fields: hex, oklch, picker (U2 AC 10)", () => {
  test("the hex field takes 3, 4, 6 or 8 digits and nothing else", () => {
    expect(parseHexInput("#12")).toBeNull();
    expect(parseHexInput("#12345")).toBeNull();
    expect(parseHexInput("#123")).toBe("#112233");
    expect(parseHexInput("123456")).toBe("#123456");
    expect(parseHexInput("#12345678")).toBe("#12345678");
    expect(parseHexInput("#ggg")).toBeNull();
  });

  test("oklch in gamut applies as typed; out of gamut is clamped into sRGB", () => {
    // In gamut (Chromium: color(srgb 0.706 0.409 0.361)); oklch(0.5 0.1 200) is not (red channel -0.153).
    expect(parseOklchInput("oklch(0.6 0.1 30)")).toEqual({ value: "oklch(0.6 0.1 30)", clamped: false });
    expect(parseOklchInput("0.6 0.1 30")).toEqual({ value: "oklch(0.6 0.1 30)", clamped: false });
    expect(parseOklchInput("oklch(0.5 0.1 200)")!.clamped).toBe(true);
    const c = parseOklchInput("oklch(0.7 0.4 150)")!;
    expect(c.clamped).toBe(true);
    const back = parseColor(c.value)!;
    for (const ch of [back.r, back.g, back.b]) expect(ch >= -1e-6 && ch <= 1 + 1e-6).toBe(true);
    expect(rgbaToOklch(back).h).toBeCloseTo(150, 0);
    expect(parseOklchInput("oklch(0.7, 0.1, 150)")).toBeNull();
    expect(parseOklchInput("rgb(1 2 3)")).toBeNull();
    expect(inGamut({ l: 0.7, c: 0.4, h: 150, a: 1 })).toBe(false);
    expect(clampOklch({ l: 1.2, c: 0, h: 0, a: 1 })).toEqual({ color: { l: 1, c: 0, h: 0, a: 1 }, clamped: true });
  });

  test("hex, oklch and picker describe the same colour", () => {
    expect(describeColor("oklch(1 0 0)")).toEqual({ hex: "#FFFFFF", oklch: "oklch(1 0 0)", picker: "#ffffff" });
    expect(describeColor("oklch(1 0 0 / 10%)")!.hex).toBe("#FFFFFF1A");
    expect(describeColor("#12345678")!.oklch).toMatch(/ \/ 0\.47\d*\)$/);
    for (const hex of ["#123456", "#FF0000", "#0000FF", "#EF4444", "#808080", "#FAFAFA", "#000000"]) {
      const d = describeColor(hex)!;
      expect(toHex(parseColor(d.oklch)!)).toBe(hex);
    }
    expect(describeColor("var(--x)")).toBeNull();
  });

  test("the other notations and every named colour parse", () => {
    expect(toHex(parseColor("rgb(18, 52, 86)")!)).toBe("#123456");
    expect(toHex(parseColor("rgb(18 52 86 / 50%)")!)).toBe("#12345680");
    expect(toHex(parseColor("hsl(0 100% 50%)")!)).toBe("#FF0000");
    expect(toHex(parseColor("rebeccapurple")!)).toBe("#663399");
    expect(toHex(parseColor("transparent")!)).toBe("#00000000");
    expect(new Set(NAMED_COLORS.keys())).toEqual(new Set(CSS_NAMED_COLORS));
    expect(formatOklch(rgbaToOklch(oklchToRgba({ l: 0.6, c: 0.1, h: 30, a: 1 })))).toBe("oklch(0.6 0.1 30)");
  });

  test("the picker writes RGB and keeps the value's alpha", () => {
    expect(withPickerRgb("#12345678", "#abcdef")).toBe("#ABCDEF78");
    expect(withPickerRgb("oklch(1 0 0)", "#abcdef")).toBe("#ABCDEF");
    expect(withPickerRgb("#123456", "nope")).toBeNull();
  });
});
