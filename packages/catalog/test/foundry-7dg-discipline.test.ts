// K1 (foundry-7dg) — catalog core components: the token-discipline script.
// Codifies the acceptance spec § K1 — the CODE PASS line: "`bun run discipline` finds zero
// hex/rgb/hsl/named colors in component source". Its second half ("`bun test` passes") is the gate
// itself, not a test. K1's numbered AC 1–8 and the BROWSER PASS line are browser checks:
// e2e/specs/foundry-7dg-catalog-core.spec.ts and e2e/specs/foundry-7dg-walk.spec.ts (W-K1);
// "critic report PASS" is the critic's, not a test.
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Script contract (e2e/helpers/CONTRACT.md § Catalog): `bun run discipline [paths…]` is a root
// script; with no paths it scans packages/catalog/src; it exits non-zero on any hex, rgb(a),
// hsl(a) or named CSS colour and prints one line per finding, `<file>:<line> <value>`.
//
// What counts as a colour (T0 reading, locked here):
// - Hard-coded colour values are flagged: hex (`#fff`), rgb()/rgba(), hsl()/hsla(), and CSS named
//   colours (`red`, `tomato`, …) wherever they appear as a value — a style object, a CSS
//   declaration, or a Tailwind arbitrary value such as `bg-[red]`.
// - `transparent`, `currentColor` and `inherit` are NOT colours for this check: they are keywords
//   that carry no colour of their own (no alpha-less paint, the element's own `color`, the
//   parent's value), so they cannot drift from the theme.
// - `black` / `white` as the mixing operand of `color-mix(in oklch, var(--x), black 12%)` are NOT
//   flagged: that is how the interaction tables defines `darken(x)`, a derivation of a token, not a
//   hard-coded colour value.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

const root = join(import.meta.dir, "..", "..", "..");
const temps: string[] = [];
const tempDir = (label: string) => {
  const d = mkdtempSync(join(tmpdir(), `foundry-7dg-${label}-`));
  temps.push(d);
  return d;
};
afterAll(() => {
  for (const d of temps) rmSync(d, { recursive: true, force: true });
});

/** `bun run discipline [paths…]` from the repo root. */
const discipline = (...paths: string[]) => {
  const r = Bun.spawnSync(["bun", "run", "discipline", ...paths], { cwd: root, stdout: "pipe", stderr: "pipe", timeout: 60_000 });
  const stdout = r.stdout.toString();
  const stderr = r.stderr.toString();
  return { code: r.exitCode ?? -1, stdout, stderr, out: stdout + stderr };
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A finding line for `<file>:<line> <value>`: the path may be absolute or relative; the value may sit inside a larger token (e.g. `bg-[red]`). */
const hasFinding = (out: string, file: string, line: number, value: string) => {
  const head = new RegExp(`(^|[\\s/\\\\])${esc(basename(file))}:${line}\\s`);
  return out.split("\n").some((l) => head.test(l) && l.toLowerCase().includes(value.toLowerCase()));
};

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

/** Write `lines` to `file` and return the 1-based line of each marker value. */
const writeLines = (file: string, lines: string[]) => writeFileSync(file, lines.join("\n") + "\n");

describe("K1 CODE PASS — bun run discipline", () => {
  test("CODE PASS: with no args it scans packages/catalog/src, finds zero colours, and the catalog has component files", () => {
    const r = discipline();
    expect(r.code, `bun run discipline:\n${r.out}`).toBe(0);
    // An empty catalog cannot pass: at least one component source file exists.
    const components = walk(join(root, "packages", "catalog", "src")).filter((f) => f.endsWith(".tsx"));
    expect(components.length, "component .tsx files under packages/catalog/src").toBeGreaterThan(0);
  });

  test("CODE PASS: hex, rgb, hsl and named colours in .tsx and .css are each flagged as <file>:<line> <value>, exit non-zero", () => {
    const dir = tempDir("bad");
    mkdirSync(join(dir, "ui"));
    const tsx = join(dir, "ui", "bad-swatch.tsx");
    // [line, value] — one colour per line so the line number is unambiguous.
    writeLines(tsx, [
      `export function BadSwatch() {`, // 1
      `  return (`, // 2
      `    <div style={{ background: "#fff" }}>`, // 3
      `      <span style={{ borderColor: "rgb(0 0 0)" }}>a</span>`, // 4
      `      <span style={{ outlineColor: "hsl(0,0%,0%)" }}>b</span>`, // 5
      `      <span style={{ color: "red" }}>c</span>`, // 6
      `      <span className="bg-[red] p-2">d</span>`, // 7
      `      <span style={{ background: "tomato" }}>e</span>`, // 8
      `    </div>`,
      `  );`,
      `}`,
    ]);
    const css = join(dir, "ui", "bad-swatch.css");
    writeLines(css, [
      `.bad-swatch {`, // 1
      `  color: #fff;`, // 2
      `  background: rgb(0 0 0);`, // 3
      `  border-color: hsl(0,0%,0%);`, // 4
      `  outline-color: tomato;`, // 5
      `}`,
    ]);

    const r = discipline(dir);
    const expected: [string, number, string][] = [
      [tsx, 3, "#fff"],
      [tsx, 4, "rgb(0 0 0)"],
      [tsx, 5, "hsl(0,0%,0%)"],
      [tsx, 6, "red"],
      [tsx, 7, "red"],
      [tsx, 8, "tomato"],
      [css, 2, "#fff"],
      [css, 3, "rgb(0 0 0)"],
      [css, 4, "hsl(0,0%,0%)"],
      [css, 5, "tomato"],
    ];
    const missing = expected.filter(([f, l, v]) => !hasFinding(r.out, f, l, v)).map(([f, l, v]) => `${basename(f)}:${l} ${v}`);
    expect(missing, `findings not printed; output was:\n${r.out}`).toEqual([]);
    expect(r.code, r.out).not.toBe(0);
  });

  test("CODE PASS: var(), color-mix over a var, transparent, currentColor and inherit pass (exit 0, nothing flagged)", () => {
    const dir = tempDir("clean");
    writeLines(join(dir, "clean-swatch.tsx"), [
      `export function CleanSwatch() {`,
      `  return (`,
      `    <div style={{ background: "var(--primary)", color: "var(--primary-foreground)", borderColor: "transparent" }}>`,
      `      <span style={{ color: "currentColor", outlineColor: "inherit" }}>a</span>`,
      `      <span style={{ background: "color-mix(in oklch, var(--primary), black 12%)" }}>b</span>`,
      `      <span className="bg-[var(--muted)] text-[color:var(--muted-foreground)]">c</span>`,
      `    </div>`,
      `  );`,
      `}`,
    ]);
    writeLines(join(dir, "clean-swatch.css"), [
      `.clean-swatch {`,
      `  background: var(--primary);`,
      `  color: currentColor;`,
      `  border-color: transparent;`,
      `  outline-color: inherit;`,
      `}`,
      `.clean-swatch:active {`,
      `  background: color-mix(in oklch, var(--x), black 12%);`,
      `}`,
    ]);
    const r = discipline(dir);
    expect(r.code, `bun run discipline <clean dir>:\n${r.out}`).toBe(0);
    expect(r.out).not.toMatch(/clean-swatch\.(tsx|css):\d+/);
  });
});
