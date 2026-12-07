// E1 — token graph schema, presets as data, CSS emitter (foundry-2oo).
// Codifies the acceptance spec § E1 — token graph schema, presets as data, CSS emitter.
// Locked test: a wrong test is a question for the owner, not an edit.
// Names and shapes: e2e/helpers/CONTRACT.md § Engine. CODE PASS is this file passing.
import { describe, expect, test } from "bun:test";
import { PRESETS, clone, engine, hex } from "./helpers/engine.ts";

const preset = (name: string): any => engine.presets[name];
const str = (v: unknown) => String(v).trim().toLowerCase();

/** The attr value for a variant key, accepting data-label-case / data-labelcase spellings of `labelCase`. */
const attrFor = (attrs: Record<string, string>, key: string) => {
  const want = `data${key.toLowerCase()}`;
  const hit = Object.keys(attrs).find((a) => a.toLowerCase().replace(/-/g, "") === want);
  return hit === undefined ? undefined : attrs[hit];
};

const VARIANT_KEYS = ["interaction", "disabled", "focus", "emphasis", "labelCase", "labelFont", "inputFont"];
const SIDEBAR_ROLES = ["sidebar", "sidebar-foreground", "sidebar-accent", "sidebar-border", "sidebar-ring"];
const HEADER_ROLES = ["header", "header-foreground", "header-border"];
const CODE_ROLES = ["code-background", "code-foreground", "code-keyword", "code-string", "code-comment", "code-function", "code-number"];
const SCALE_TOKENS = ["spacing-base", "density", "font-size-base", "type-ratio", "shadow-sm", "shadow-md", "shadow-lg"];

const expectRoles = (b: any, mode: string, want: Record<string, string>) => {
  for (const [role, value] of Object.entries(want))
    expect({ role: `${mode}.${role}`, value: hex(b.modes[mode].roles[role]) }).toEqual({ role: `${mode}.${role}`, value: hex(value) });
};
const expectTokens = (b: any, want: Record<string, string>) => {
  for (const [key, value] of Object.entries(want))
    expect({ token: key, value: str(b.tokens[key]) }).toEqual({ token: key, value: str(value) });
};

describe("E1 acceptance (foundry-2oo)", () => {
  test("1. validateBundle accepts the three presets and rejects a bundle missing background/foreground/primary in either mode", () => {
    for (const name of PRESETS) {
      const r = engine.validateBundle(preset(name));
      expect({ name, ok: r.ok, errors: r.errors }).toEqual({ name, ok: true, errors: [] });
    }
    for (const mode of ["light", "dark"])
      for (const role of ["background", "foreground", "primary"]) {
        const b = clone(preset("neutral"));
        delete b.modes[mode].roles[role];
        const r = engine.validateBundle(b);
        expect({ case: `${mode}.${role}`, ok: r.ok }).toEqual({ case: `${mode}.${role}`, ok: false });
        expect(r.missing).toContain(`${mode}.${role}`);
      }
  });

  test("2. each preset has light and dark; RawBlock and VoiceBox dark are unset", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      for (const mode of ["light", "dark"])
        for (const role of ["background", "foreground", "primary"])
          expect({ name, mode, role, defined: typeof b.modes?.[mode]?.roles?.[role] === "string" }).toEqual({ name, mode, role, defined: true });
    }
    expect(preset("rawblock").modes.dark.unset).toBe(true);
    expect(preset("voicebox").modes.dark.unset).toBe(true);
    expect(Boolean(preset("neutral").modes.dark.unset)).toBe(false);
    expect(Boolean(preset("neutral").modes.light.unset)).toBe(false);
    expect(Boolean(preset("rawblock").modes.light.unset)).toBe(false);
    expect(Boolean(preset("voicebox").modes.light.unset)).toBe(false);
  });

  test("3. RawBlock light equals the fixture", () => {
    const b = preset("rawblock");
    expectRoles(b, "light", {
      background: "#FFFFFF", foreground: "#000000", primary: "#000000", "primary-foreground": "#FFFFFF",
      link: "#0000FF", success: "#008000", warning: "#FFA500", destructive: "#FF0000",
    });
    expectTokens(b, {
      radius: "0px", "bw-thin": "1px", "bw-default": "3px", "bw-heavy": "5px", shadow: "none",
      "tracking-label": "1px", "tracking-button": "2px",
    });
    expect(b.variants).toEqual({
      interaction: "invert", disabled: "muted-fill", focus: "border-grow", emphasis: "heavy-border",
      labelCase: "uppercase", labelFont: "heading", inputFont: "mono",
    });
    expect(str(b.components.tooltip.arrow)).toBe("none");
  });

  test("4. VoiceBox light equals the fixture", () => {
    const b = preset("voicebox");
    expectRoles(b, "light", {
      background: "#FAFAFA", card: "#F5F5F5", popover: "#E5E5E5", foreground: "#0A0A0A",
      "muted-foreground": "#525252", dim: "#A3A3A3", border: "#E5E5E5", "border-strong": "#0A0A0A",
      input: "#D4D4D4", primary: "#0A0A0A", "primary-foreground": "#FAFAFA", highlight: "#EF4444",
      destructive: "#EF4444", success: "#16A34A", warning: "#CA8A04",
    });
    expectTokens(b, {
      radius: "0px", "bw-default": "2px", shadow: "none", "tracking-label": "0.06em", "tracking-button": "0.06em",
    });
    expect(Number(b.tokens["disabled-opacity"])).toBe(0.35);
    expect(b.variants).toEqual({
      interaction: "accent", disabled: "opacity", focus: "double-ring", emphasis: "accent-top",
      labelCase: "uppercase", labelFont: "body", inputFont: "body",
    });
    expect(str(b.components.tooltip.arrow)).toBe("6px");
    expect(str(b.components.tooltip.delay)).toBe("250ms");
  });

  test("5. toCssVars(preset, light) emits one --<key> per role and token, variants as data-* attributes, no duplicates", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      const { vars, attrs } = engine.toCssVars(b, "light");
      const names = vars.map((v: [string, string]) => v[0]);
      expect({ name, duplicates: names.filter((n: string, i: number) => names.indexOf(n) !== i) }).toEqual({ name, duplicates: [] });
      const got = new Map<string, string>(vars);
      for (const key of [...Object.keys(b.modes.light.roles), ...Object.keys(b.tokens)]) {
        expect({ name, key: `--${key}`, emitted: got.has(`--${key}`) }).toEqual({ name, key: `--${key}`, emitted: true });
        expect(String(got.get(`--${key}`) ?? "").trim().length).toBeGreaterThan(0);
      }
      for (const key of VARIANT_KEYS)
        expect({ name, variant: key, attr: attrFor(attrs, key) }).toEqual({ name, variant: key, attr: b.variants[key] });
      for (const a of Object.keys(attrs)) expect(a.startsWith("data-")).toBe(true);
    }
    expect(engine.toCssVars(preset("rawblock"), "light").attrs["data-interaction"]).toBe("invert");
  });

  test("6. the schema carries the sidebar group and the page-header group", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      for (const mode of ["light", "dark"])
        for (const role of [...SIDEBAR_ROLES, ...HEADER_ROLES])
          expect({ name, mode, role, value: typeof b.modes[mode].roles[role] === "string" && b.modes[mode].roles[role].trim() !== "" })
            .toEqual({ name, mode, role, value: true });
      expect(typeof b.sidebar.width).toBe("string");
      expect(b.sidebar.width.trim().length).toBeGreaterThan(0);
      expect(["solid", "translucent", "inverted"]).toContain(b.sidebar.menu);
      expect(["subtle", "bold"]).toContain(b.sidebar.menuAccent);
      expect(typeof b.header.height).toBe("string");
      expect(b.header.height.trim().length).toBeGreaterThan(0);
      expect(typeof b.header.sticky).toBe("boolean");
      const vars = new Map<string, string>(engine.toCssVars(b, "light").vars);
      for (const role of [...SIDEBAR_ROLES, ...HEADER_ROLES]) expect(vars.has(`--${role}`)).toBe(true);
    }
  });

  test("7. the code roles have values in all three presets", () => {
    for (const name of PRESETS)
      for (const mode of ["light", "dark"])
        for (const role of CODE_ROLES) {
          const v = preset(name).modes[mode].roles[role];
          expect({ name, mode, role, value: typeof v === "string" && v.trim() !== "" }).toEqual({ name, mode, role, value: true });
        }
  });

  test("8. emphasis accepts accent-bottom; interaction accepts shift/invert/accent; unknown values are rejected", () => {
    const base = preset("rawblock");
    const withEmphasis = clone(base);
    withEmphasis.variants.emphasis = "accent-bottom";
    expect(engine.validateBundle(withEmphasis).ok).toBe(true);
    for (const v of ["shift", "invert", "accent"]) {
      const b = clone(base);
      b.variants.interaction = v;
      const r = engine.validateBundle(b);
      expect({ interaction: v, ok: r.ok }).toEqual({ interaction: v, ok: true });
    }
    const bad = clone(base);
    bad.variants.interaction = "wobble";
    const r = engine.validateBundle(bad);
    expect(r.ok).toBe(false);
    expect(r.errors.length).toBeGreaterThan(0);
  });

  test("9. spacing/density/type scale, elevation ladder, icons.library and custom tokens each have a named key in toCssVars", () => {
    for (const name of PRESETS) {
      const b = preset(name);
      for (const key of SCALE_TOKENS)
        expect({ name, token: key, value: typeof b.tokens[key] === "string" && b.tokens[key].trim() !== "" }).toEqual({ name, token: key, value: true });
      expect(["lucide", "tabler", "ph", "none"]).toContain(b.icons.library);
      expect(typeof b.custom).toBe("object");
      expect(b.custom).not.toBeNull();
      const { vars, attrs } = engine.toCssVars(b, "light");
      const got = new Map<string, string>(vars);
      for (const key of SCALE_TOKENS) expect({ name, key: `--${key}`, emitted: got.has(`--${key}`) }).toEqual({ name, key: `--${key}`, emitted: true });
      expect(attrs["data-icons"]).toBe(b.icons.library);
      for (const key of Object.keys(b.custom)) expect(got.has(`--${key}`)).toBe(true);
    }
    const b = clone(preset("rawblock"));
    b.custom = { ...b.custom, "t0-probe-glow": "#123456" };
    expect(engine.validateBundle(b).ok).toBe(true);
    const got = new Map<string, string>(engine.toCssVars(b, "light").vars);
    expect(got.has("--t0-probe-glow")).toBe(true);
    expect(String(got.get("--t0-probe-glow") ?? "").trim().length).toBeGreaterThan(0);
  });
});
