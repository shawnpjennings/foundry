// foundry-4ot — a typed value applies as typed (CODE PASS).
// Codifies the acceptance criteria of foundry-4ot:
//   CODE PASS — store test: a complete valid value applies on input, an incomplete one applies nothing.
// The field turns a person's text into a store action (packages/editor/src/studio/fields.tsx): a colour's hex text
// through parseHexInput (6 or 8 digits apply on the keystroke, 3 or 4 on the pause, anything else is no colour), a
// scalar's through parseScalar (lengths and numbers apply on the keystroke), and a valid reading is a "set" action on
// the editor store. These tests drive the same path without a page: the text a person has typed so far, the reading,
// and what the store holds after it. The keystroke-to-frame timing is the browser spec's
// (e2e/specs/foundry-4ot-typed-values.spec.ts).
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { presets, type Bundle } from "@foundry/engine";
import { parseHexInput } from "../src/studio/color";
import { CONTROL_BY_KEY, parseScalar } from "../src/studio/controls";
import { createEditorStore, editorReducer, isDirty, openState, type EditorState } from "../src/studio/store";

const fresh = (): EditorState => openState(structuredClone(presets.neutral) as Bundle, { kind: "preset", preset: "neutral" });
const background = (s: EditorState) => s.bundle.modes.light.roles.background;

/** The hex field: what each prefix of `typed` would do to the store (a valid reading is a "set"; no reading is nothing). */
function typeHex(state: EditorState, key: string, typed: string) {
  const seen: { text: string; value: string | null; dirty: boolean }[] = [];
  let s = state;
  for (let i = 1; i <= typed.length; i++) {
    const text = typed.slice(0, i);
    const value = parseHexInput(text);
    const digits = text.replace(/^#/, "").length;
    // complete (6 or 8 digits): applies on this keystroke; a short hex waits for the pause (not modelled here)
    if (value && (digits === 6 || digits === 8)) s = editorReducer(s, { type: "set", key, value });
    seen.push({ text, value, dirty: isDirty(s) });
  }
  return { state: s, seen };
}

describe("foundry-4ot CODE PASS — a complete valid value applies on input, an incomplete one applies nothing", () => {
  test("#123456, key by key: nothing applies until the sixth digit, which applies it", () => {
    const { state, seen } = typeHex(fresh(), "background", "#123456");
    expect(seen.slice(0, -1).every((k) => !k.dirty), "no partial keystroke changed the bundle").toBe(true);
    expect(background(state).toUpperCase()).toBe("#123456");
    expect(isDirty(state)).toBe(true);
  });

  test("an incomplete hex (#12, #1234 5…) is no colour: the store is untouched", () => {
    for (const partial of ["#", "#1", "#12", "#12345", "#1234567", "#12g456", "12 34"]) {
      expect({ partial, value: parseHexInput(partial) }).toEqual({ partial, value: null });
    }
    const s = fresh();
    const { state } = typeHex(s, "background", "#12");
    expect(state).toBe(s);
    expect(isDirty(state)).toBe(false);
  });

  test("short hex (#123, #1234) is a colour but may still grow: the field waits for the pause; 6 and 8 digits are complete", () => {
    expect(parseHexInput("#123")).toBe("#112233");
    expect(parseHexInput("#1234")).toBe("#11223344");
    expect(parseHexInput("#123456")).toBe("#123456");
    expect(parseHexInput("#12345678")).toBe("#12345678");
    expect(parseHexInput("123456"), "the # is optional").toBe("#123456");
  });

  test("scalars: every complete length or number applies as typed; an incomplete or invalid one applies nothing", () => {
    const radius = CONTROL_BY_KEY.get("radius")!;
    const density = CONTROL_BY_KEY.get("density")!;
    const opacity = CONTROL_BY_KEY.get("disabled-opacity")!;
    expect(parseScalar(radius, "12")).toEqual({ ok: true, value: "12px" });
    expect(parseScalar(radius, "0.75rem")).toEqual({ ok: true, value: "0.75rem" });
    expect(parseScalar(radius, "12p").ok).toBe(false);
    expect(parseScalar(radius, "").ok).toBe(false);
    expect(parseScalar(radius, "-4").ok).toBe(false);
    expect(parseScalar(density, "1.5")).toEqual({ ok: true, value: "1.5" });
    expect(parseScalar(density, "9").ok, "outside the token's range").toBe(false);
    expect(parseScalar(opacity, "0.4")).toEqual({ ok: true, value: "0.4" });
    expect(parseScalar(opacity, "1.4").ok).toBe(false);

    // Through the store: "1" then "12" (each a complete length) ends at 12px; "12p" changes nothing.
    let s = fresh();
    for (const text of ["1", "12"]) {
      const r = parseScalar(radius, text);
      if (r.ok) s = editorReducer(s, { type: "set", key: "radius", value: r.value });
    }
    expect(s.bundle.tokens.radius).toBe("12px");
    const before = s;
    const bad = parseScalar(radius, "12p");
    if (bad.ok) s = editorReducer(s, { type: "set", key: "radius", value: bad.value });
    expect(s).toBe(before);
  });

  test("the store publishes an applied value to its subscribers at once (the panes, the dirty flag, the oklch field read it)", () => {
    const store = createEditorStore(fresh());
    let calls = 0;
    const off = store.subscribe(() => { calls++; });
    store.dispatch({ type: "set", key: "background", value: parseHexInput("#123456")! });
    expect(calls).toBeGreaterThanOrEqual(1);
    expect(background(store.get()).toUpperCase()).toBe("#123456");
    expect(isDirty(store.get())).toBe(true);
    off();
  });
});
