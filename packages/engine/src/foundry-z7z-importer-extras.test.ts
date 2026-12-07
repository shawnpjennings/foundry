// E2 (foundry-z7z) — builder's tests next to the code, beyond the locked packages/engine/test/foundry-z7z-importer.test.ts:
// the freeform path's mapping rules (J3, groups, uses, components), references, fonts, loose section headings and
// fillRoles. The locked file stays the acceptance oracle; these pin the behaviour it rests on.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROLE_KEYS, fillRoles, importDesignMd, looseSection, presets, roleForName, validateBundle } from "./index.ts";

const fixture = (name: string) => readFileSync(join(import.meta.dir, "..", "..", "..", "fixtures", "design-md", name), "utf8");
const imp = (text: string) => importDesignMd(text);
const roles = (text: string) => imp(text).bundle!.modes.light.roles;

describe("names → roles", () => {
  test("J3: a palette's Secondary and Accent are brand colours (highlight), not shadcn's surfaces", () => {
    expect(roleForName("secondary")).toBe("highlight");
    expect(roleForName("accent")).toBe("highlight");
    const vb = roles(fixture("voicebox.DESIGN.md"));
    expect(vb.highlight).toBe("#EF4444");
    expect(vb.secondary).toBeUndefined();
  });
  test("a group heading gives a name its sense: Muted under Text is muted-foreground, Subtle under Borders is border", () => {
    expect(roleForName("muted", "Text")).toBe("muted-foreground");
    expect(roleForName("muted")).toBe("muted");
    expect(roleForName("text-tertiary", "Content Palette")).toBe("dim");
    expect(roleForName("border-subtle", "Border Palette")).toBe("border");
    expect(roleForName("border-medium", "Border Palette")).toBeNull();
    expect(roleForName("line")).toBe("border");
  });
  test("an unnamed colour is read by its use; a named one only adds roles nobody claimed", () => {
    const doc = [
      "# Uses", "", "## Colors", "",
      "- **Ink** (#111111): body text, borders", "- **Paper** (#FAFAFA): page background", "- **Cobalt** (#0033CC): links",
      "- **Surface** (#EEEEEE): card backgrounds, hover backgrounds", "- **Brand** (#FF5500): primary actions", "",
    ].join("\n");
    const r = roles(doc);
    expect(r).toMatchObject({ foreground: "#111111", border: "#111111", background: "#FAFAFA", link: "#0033CC", card: "#EEEEEE", accent: "#EEEEEE", primary: "#FF5500" });
  });
});

describe("component slots", () => {
  test("RawBlock: primary, secondary, destructive text, input, ring and status fills come from Components", () => {
    const r = roles(fixture("rawblock.DESIGN.md"));
    expect(r).toMatchObject({
      primary: "#000000", secondary: "#FFFFFF", "secondary-foreground": "#000000", "destructive-foreground": "#FFFFFF",
      input: "#000000", ring: "#000000", "warning-muted": "#FFFFFF", "destructive-muted": "#FFFFFF",
    });
    const u = imp(fixture("rawblock.DESIGN.md")).report.unmapped.find((e) => e.name === "disabled-border");
    expect(u?.note).toMatch(/not a role/);
  });
  test("a status word opening a clause is a colour name, not a state (\"error (#FF0000) fill, white text\")", () => {
    const doc = "# D\n\n## Colors\n\n- **Error** (#FF0000): errors\n\n## Components\n\n### Buttons\n\n#### Destructive\nerror (#FF0000) fill, white text.\n";
    expect(roles(doc)["destructive-foreground"]).toBe("#FFFFFF");
  });
});

describe("references", () => {
  test("RawBlock's two undefined references, and no others", () => {
    expect(imp(fixture("rawblock.DESIGN.md")).report.undefinedReferences.sort()).toEqual(["content-secondary", "content-tertiary"]);
  });
  test("VoiceBox has none (W-DoD step 3)", () => {
    expect(imp(fixture("voicebox.DESIGN.md")).report.undefinedReferences).toEqual([]);
  });
  test("var() to an undeclared name and {colors.x} to a missing key are undefined references", () => {
    const css = "# C\n\n## Colors\n\n```css\n:root {\n  --ink: #111111;\n  --text: var(--ink);\n  --brand: var(--nowhere);\n}\n```\n";
    expect(imp(css).report.undefinedReferences).toContain("nowhere");
    expect(roles(css).foreground).toBe("#111111");
    const fm = "---\nname: F\ncolors:\n  primary: \"#111111\"\n  background: \"#FFFFFF\"\n  foreground: \"#000000\"\ncomponents:\n  button:\n    backgroundColor: \"{colors.brand}\"\n---\n\n# F\n";
    expect(imp(fm).report.undefinedReferences).toContain("colors.brand");
  });
});

describe("front matter", () => {
  test("with front matter colours, the prose only cross-checks: prose-only names are not custom tokens", () => {
    const r = imp(fixture("foundry-chrome.DESIGN.md"));
    expect(r.bundle!.custom.bone).toBeUndefined();
    expect(r.report.warnings).toEqual([]);
  });
});

describe("fonts", () => {
  test("a first family Google Fonts does not serve is one warning naming the family and its tokens", () => {
    const doc = "# F\n\n## Colors\n\n- **Black** (#000000): text\n\n## Typography\n\n- **Headline Font**: Zzyzx Grotesk Nonexistent\n- **Body Font**: Zzyzx Grotesk Nonexistent\n- **Mono Font**: Space Mono\n";
    const r = imp(doc);
    const fontWarnings = r.report.warnings.filter((w) => /Google Fonts/.test(w.message));
    expect(fontWarnings.length).toBe(1);
    expect(fontWarnings[0]!.message).toContain("Zzyzx Grotesk Nonexistent");
    expect(fontWarnings[0]!.message).toContain("font-heading");
    expect(r.bundle!.tokens["font-heading"]).toBe("'Zzyzx Grotesk Nonexistent', sans-serif");
    expect(r.bundle!.tokens["font-mono"]).toBe("'Space Mono', monospace");
  });
  test("preset fixtures name only served faces: no font warnings; stacks as written", () => {
    expect(imp(fixture("voicebox.DESIGN.md")).report.warnings).toEqual([]);
    expect(imp(fixture("voicebox.DESIGN.md")).bundle!.tokens["font-heading"]).toBe(presets.voicebox.tokens["font-heading"]);
    expect(imp(fixture("rawblock.DESIGN.md")).bundle!.tokens["font-heading"]).toBe(presets.rawblock.tokens["font-heading"]);
  });
});

describe("tokens a source states", () => {
  test("RawBlock and VoiceBox: radius 0px, spacing 8px, body 16px (as their presets)", () => {
    for (const [name, preset] of [["rawblock.DESIGN.md", presets.rawblock], ["voicebox.DESIGN.md", presets.voicebox]] as const) {
      const t = imp(fixture(name)).bundle!.tokens;
      expect(t.radius).toBe(preset.tokens.radius);
      expect(t["spacing-base"]).toBe(preset.tokens["spacing-base"]);
      expect(t["font-size-base"]).toBe(preset.tokens["font-size-base"]);
    }
  });
});

describe("loose section headings", () => {
  test("numbered and renamed headings are read as the sections they are", () => {
    expect(looseSection("2. Color Palette & Roles")).toBe("Colors");
    expect(looseSection("Register: color")).toBe("Colors");
    expect(looseSection("3. Typography Rules")).toBe("Typography");
    expect(looseSection("4. Component Stylings")).toBe("Components");
    expect(looseSection("7. Do's and Don'ts")).toBe("Do's and Don'ts");
    expect(looseSection("Border Radius")).toBe("Shapes");
    expect(looseSection("Overview")).toBeNull();
  });
  test("trading-terminal: a numbered Do's and Don'ts gives its rules; its palette maps by name and group", () => {
    const r = imp(fixture("external/open-design-trading-terminal.DESIGN.md"));
    expect(r.report.rules.length).toBe(6);
    expect(r.bundle!.modes.light.roles).toMatchObject({ background: "#0D0D0D", foreground: "#FFFFFF", "muted-foreground": "#AAAAAA", primary: "#00D4AA" });
  });
});

describe("fillRoles", () => {
  test("every role defined; the stated ones untouched; fallbacks follow (card → background); charts from Neutral", () => {
    const b = imp(fixture("rawblock.DESIGN.md")).bundle!;
    const f = fillRoles(b);
    for (const k of ROLE_KEYS) expect(f.modes.light.roles[k], k).toBeDefined();
    for (const [k, v] of Object.entries(b.modes.light.roles)) expect(f.modes.light.roles[k]).toBe(v);
    expect(f.modes.light.roles.card).toBe(b.modes.light.roles.background);
    expect(f.modes.light.roles["chart-1"]).toBe(presets.neutral.modes.light.roles["chart-1"]);
    expect(f.modes.dark.roles).toEqual(f.modes.light.roles);
    expect(validateBundle(f).ok).toBe(true);
  });
  test("a complete bundle is unchanged", () => {
    expect(fillRoles(presets.voicebox)).toEqual(presets.voicebox);
  });
});
