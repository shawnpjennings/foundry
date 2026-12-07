// U7 (foundry-ldf) builder tests beside the code: CODE PASS says "passes" and names no API (CONTRACT.md § Walks for
// GUI beads). The rules' rendering and their export under Do's and Don'ts; the icon table (every glyph in every set,
// `none` draws Lucide); the registry export compiling the icon set in and leaving no Foundry attribute behind.
import { describe, expect, test } from "bun:test";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { exportDesignMd, exportRegistry, presets } from "@foundry/engine";
import { GLYPHS, ICON_SETS, iconName, iconSet } from "@foundry/catalog";
import { LUCIDE_ICONS } from "../preview/icons-lucide.gen";
import { ruleText } from "./RulesPanel";

/** The rendered rule as markup-ish text: strings as they are, elements as <tag>children</tag>. */
const text = (rule: string) =>
  ruleText(rule)
    .map((n: ReactNode) => {
      if (!isValidElement(n)) return String(n);
      const el = n as ReactElement<{ children: string }>;
      return `<${String(el.type)}>${el.props.children}</${String(el.type)}>`;
    })
    .join("");

describe("U7 rules (foundry-ldf)", () => {
  test("a rule shows as written with its emphasis rendered: **Do** bold, `code` as code", () => {
    expect(text(presets.rawblock.rules[0]!)).toBe("<strong>Do</strong> use thick borders (3-5px) as the primary visual organizer; they replace shadows entirely.");
    expect(text(presets.voicebox.rules[1]!)).toContain("<code>#EF4444</code>");
    expect(text("Never center body text.")).toBe("Never center body text.");
  });

  test("an added rule exports under Do's and Don'ts; a deleted one does not", () => {
    const b = { ...presets.rawblock, rules: [...presets.rawblock.rules.slice(0, 9), "Never center body text, ever."] };
    const md = exportDesignMd(b);
    const section = md.split(/^## Do's and Don'ts\s*$/m)[1]!.split(/^## /m)[0]!;
    expect(section).toContain("Never center body text, ever.");
    expect(section).not.toContain("polish or refine");
  });
});

describe("U7 icons (foundry-ldf)", () => {
  test("every glyph has a name in each set; none draws Lucide", () => {
    for (const [g, names] of Object.entries(GLYPHS)) for (const set of ICON_SETS) expect(names[set], `${g} in ${set}`).toMatch(/^[a-z0-9-]+$/);
    expect(iconSet("none")).toBe("lucide");
    expect(iconSet("tabler")).toBe("tabler");
    expect(iconName("home", "ph")).toBe("ph:house");
    expect(iconName("search", "none")).toBe("lucide:search");
  });

  test("the studio ships every Lucide glyph the catalog draws (no network for the default set)", () => {
    const want = new Set(Object.values(GLYPHS).map((g) => g.lucide));
    expect(LUCIDE_ICONS.prefix).toBe("lucide");
    for (const n of want) expect(Object.keys(LUCIDE_ICONS.icons), n).toContain(n);
  });

  test("exported components draw from the bundle's set and carry no Foundry icon attribute", () => {
    for (const [name, set] of [["voicebox", "lucide"], ["rawblock", "lucide"]] as const) {
      const b = name === "voicebox" ? { ...presets.voicebox, icons: { library: "tabler" as const } } : presets.rawblock;
      const want = name === "voicebox" ? "tabler" : set; // RawBlock is `none`: functional icons in Lucide
      const item = JSON.parse(exportRegistry(b)["design/registry/select.json"]!);
      const icon = item.files.find((f: { path: string }) => f.path.endsWith("components/icon.tsx"));
      expect(icon, `${name}: the icon component ships with select`).toBeDefined();
      expect(icon.content).toContain(`const THEME_ICONS = "${want}"`);
      const all = item.files.map((f: { content: string }) => f.content.replace(/^\s*\/\/.*$/gm, "")).join("\n");
      expect(all).not.toMatch(/data-foundry/);
      expect(item.dependencies.filter((d: string) => /^@iconify\/react(@|$)/.test(d)).length).toBe(1);
    }
  });
});
