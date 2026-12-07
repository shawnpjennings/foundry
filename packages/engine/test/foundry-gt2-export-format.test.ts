// foundry-gt2 — theme.css writes every colour role in one format (CODE PASS).
// Codifies the acceptance criteria of foundry-gt2:
//   CODE PASS — id-named test: export of a bundle with a hex-edited role writes that role in the same format as the
//   others.
// For each preset: one colour role is set to a typed hex (as the studio stores a value typed into Canvas), the bundle
// is exported (exportFiles, CONTRACT § Engine), and every colour role declared in theme.css's light and dark blocks is
// written in one format: all oklch( … ) or all #hex (a preset written in hex stays hex; Neutral, written in oklch, must
// write the typed #123456 as oklch too). Values that are not literal colours (var(), color-mix(), transparent) are not
// counted. The edited value must still be the colour typed (converted, not lost). BROWSER half:
// e2e/specs/foundry-gt2-theme-css-format.spec.ts. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { PRESETS, clone, engine } from "./helpers/engine.ts";

const formatOf = (v: string) => (/^#[0-9a-f]{3,8}$/i.test(v) ? "hex" : /^oklch\(/i.test(v) ? "oklch" : /^(rgb|hsl|hwb|lab|lch|oklab|color)\(/i.test(v) ? "other-literal" : null);

/** Every `--<key>: <value>;` in theme.css, by block (:root, .dark and the rest), literal colours only. */
function colourDecls(css: string): { block: string; key: string; value: string; format: string }[] {
  const out: { block: string; key: string; value: string; format: string }[] = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const block = m[1]!.trim();
    for (const d of m[2]!.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
      const value = d[2]!.trim();
      const format = formatOf(value);
      if (format) out.push({ block, key: d[1]!, value, format });
    }
  }
  return out;
}

describe("foundry-gt2 CODE PASS — one colour format in theme.css", () => {
  for (const p of PRESETS) {
    test(`${p}: a hex-edited role is written in the same format as every other colour role`, () => {
      const b = clone(engine.presets[p]);
      b.modes.light.roles.background = "#123456";
      const css = (engine.exportFiles(b) as Record<string, string>)["design/theme.css"]!;
      const decls = colourDecls(css);
      expect(decls.length, "colour declarations in theme.css").toBeGreaterThan(20);
      const formats = [...new Set(decls.map((d) => d.format))];
      const edited = decls.find((d) => d.key === "background" && !/dark/.test(d.block));
      expect(edited, "--background in the light block").toBeDefined();
      expect(formats, `${p}: formats in theme.css (the edited --background: ${edited?.value}); others: ${decls.filter((d) => d.format !== edited?.format).slice(0, 3).map((d) => `--${d.key}: ${d.value}`).join(", ")}`).toHaveLength(1);
    });
  }

  test("the edited value is the colour typed (#123456), whatever its format", () => {
    const b = clone(engine.presets.neutral);
    b.modes.light.roles.background = "#123456";
    const css = (engine.exportFiles(b) as Record<string, string>)["design/theme.css"]!;
    const v = colourDecls(css).find((d) => d.key === "background" && !/dark/.test(d.block))!.value;
    if (/^#/.test(v)) expect(v.toLowerCase()).toBe("#123456");
    else {
      // oklch of #123456 ≈ L 0.33, C 0.07, h 252: compare loosely.
      const m = /^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)/i.exec(v);
      expect(m, `oklch value: ${v}`).not.toBeNull();
      const L = parseFloat(m![1]!) > 1 ? parseFloat(m![1]!) / 100 : parseFloat(m![1]!);
      expect(Math.abs(L - 0.33), `L of ${v}`).toBeLessThan(0.03);
      expect(Math.abs(parseFloat(m![2]!) - 0.07), `C of ${v}`).toBeLessThan(0.02);
      expect(Math.abs(parseFloat(m![3]!) - 252), `h of ${v}`).toBeLessThan(6);
    }
  });
});
