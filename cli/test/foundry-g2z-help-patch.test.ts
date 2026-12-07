// foundry-g2z — `foundry --help` says what `foundry add --patch` does since decision 29 (CODE PASS).
// Codifies the acceptance criteria of foundry-g2z:
//   CODE PASS — id-named test: `foundry --help`'s add paragraph says a painted gradient's colour stops map onto the
//               chart roles (decision 29) and names only color-mix() and inline-SVG/data-URI colours as values that
//               fail the add; it no longer lists "a gradient" among them
// 2026-10-11. The paragraph is the one under the `foundry add` usage line, up to
// the next usage line (a line that starts with two spaces and "foundry ").
import { describe, expect, test } from "bun:test";
import { foundry } from "./helpers/cli.ts";

/** The add paragraph of `foundry --help`, joined into one line. */
function addParagraph(help: string): string {
  const lines = help.split("\n");
  const start = lines.findIndex((l) => /^\s{2}foundry add\b/.test(l));
  if (start < 0) return "";
  const end = lines.findIndex((l, i) => i > start && /^\s{2}foundry \w/.test(l));
  return lines.slice(start + 1, end < 0 ? undefined : end).map((l) => l.trim()).join(" ");
}

describe("foundry-g2z: foundry --help, the add paragraph", () => {
  test("says a painted gradient's stops map onto the chart roles; names only color-mix() and SVG/data-URI colours as failing; no 'a gradient' among them", () => {
    const r = foundry(["--help"]);
    expect(r.code, `foundry --help exit code\n${r.out}`).toBe(0);
    const p = addParagraph(r.stdout);
    expect(p, "the add paragraph is found").not.toBe("");
    console.log(`foundry-g2z: ${p}`);
    expect(p, "gradient stops map onto the chart roles").toMatch(/gradient[^.;]*stops?[^.;]*chart/i);
    expect(p, "the chart roles are named (chart-1 …)").toMatch(/chart-1/);
    // The sentence that says what fails the add: it names color-mix() and a colour inside an inline SVG / data-URI.
    const fails = p.split(/(?<=[.;])\s+/).filter((s) => /fail/i.test(s));
    expect(fails.length, "a sentence says what fails the add").toBeGreaterThan(0);
    const failing = fails.join(" ");
    expect(failing, "color-mix() fails the add").toMatch(/color-mix\(\)/);
    expect(failing, "an SVG or data-URI colour fails the add").toMatch(/SVG/);
    expect(failing, "an SVG or data-URI colour fails the add").toMatch(/data-URI/i);
    expect(failing, "a gradient is no longer listed among the values that fail").not.toMatch(/\ba gradient\b|gradients? fails?/i);
    expect(p, "the old list ('a gradient, color-mix(), …') is gone").not.toMatch(/\(a gradient,/);
  });
});
