// E6 (foundry-jkb) — CLI: import, export, check.
// Codifies the acceptance spec § E6 (CODE PASS line + AC 1–4).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// ACCEPTANCE writes to /tmp/vb.foundry.json and /tmp/out; these tests use fresh temp dirs instead
// (removed in afterAll) so parallel runs cannot collide. CLI shapes per e2e/helpers/CONTRACT.md § CLI.
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clone, engine } from "../../packages/engine/test/helpers/engine.ts";
import { foundry, tmp } from "./helpers/cli.ts";

/** The repo root (cli/test → ../..). */
const root = join(import.meta.dir, "..", "..");

const temps: string[] = [];
const tempDir = (label: string) => {
  const d = tmp(`jkb-${label}`);
  temps.push(d);
  return d;
};
afterAll(() => {
  for (const d of temps) rmSync(d, { recursive: true, force: true });
});

const T = 120_000;

/** `foundry import fixtures/design-md/voicebox.DESIGN.md -o <dir>/vb.foundry.json`; asserts exit 0. */
const importVoiceBox = (dir: string) => {
  const out = join(dir, "vb.foundry.json");
  const r = foundry(["import", join(root, "fixtures/design-md/voicebox.DESIGN.md"), "-o", out]);
  expect(r.code, `foundry import:\n${r.out}`).toBe(0);
  return out;
};

describe("E6 CLI", () => {
  test("1. foundry import voicebox.DESIGN.md -o <file> exits 0 and the file validates", () => {
    const dir = tempDir("import");
    const out = importVoiceBox(dir);
    expect(existsSync(out), out).toBe(true);
    const bundle = JSON.parse(readFileSync(out, "utf8"));
    const v = engine.validateBundle(bundle);
    expect(v.ok, `validateBundle: ${JSON.stringify(v)}`).toBe(true);
  }, T);

  test("2. foundry export <bundle> --out <dir> writes exactly the design/ export set plus design/registry/", () => {
    // Reconciliation (CONTRACT.md § "The export set"): ACCEPTANCE E6 AC 2 says "exactly the six
    // design/ files", which predates the blind review adding fonts.css (#2) and LICENSES.md (#16).
    // W-DoD step 10 and E4 AC 4 name the full set, so this asserts the eight files + registry/.
    // Flagged to the owner in the T0 close.
    const dir = tempDir("export");
    const bundleFile = importVoiceBox(dir);
    const out = join(dir, "out");
    const r = foundry(["export", bundleFile, "--out", out]);
    expect(r.code, `foundry export:\n${r.out}`).toBe(0);

    const design = join(out, "design");
    expect(existsSync(design), design).toBe(true);
    const entries = readdirSync(design).sort();
    const files = entries.filter((e) => statSync(join(design, e)).isFile()).sort();
    const dirs = entries.filter((e) => statSync(join(design, e)).isDirectory()).sort();
    expect(files).toEqual(
      ["DESIGN.md", "fonts.css", "theme.css", "tailwind.css", "tokens.json", "HANDOFF.md", "LICENSES.md", "bundle.foundry.json"].sort(),
    );
    expect(dirs).toEqual(["registry"]);
    expect(existsSync(join(design, "registry", "registry.json")), "design/registry/registry.json").toBe(true);
  }, T);

  test("3. foundry check rawblock.DESIGN.md prints the import report and contrast failures, exits non-zero", () => {
    const r = foundry(["check", join(root, "fixtures/design-md/rawblock.DESIGN.md")]);
    // Import report: RawBlock's undefined references (PRD contrast oracle; E2 AC 2).
    expect(r.stdout, `stdout:\n${r.stdout}\nstderr:\n${r.stderr}`).toContain("content-secondary");
    expect(r.stdout).toContain("content-tertiary");
    expect(r.stdout).toMatch(/undefined/i);
    // Contrast failures: RawBlock warning #FFA500 on #FFFFFF is 1.97 (PRD contrast oracle).
    expect(r.stdout).toContain("1.97");
    expect(r.code).not.toBe(0);
  }, T);

  test("4. foundry check on a bundle with no contrast failures exits 0", () => {
    // Build a bundle with no failures: clone a preset and push each failing pair's foreground role
    // to #000000 or #FFFFFF, whichever contrasts more with its background. Either extreme reaches
    // ≥ 4.58:1 against any background. Interaction "invert" is a swap of role pairs already checked
    // for every family but the destructive button, which is "not a swap" (INTERACTION_TABLES):
    // default paints `primary-foreground` on `destructive`, hover/active paint `destructive` on
    // `foreground`, and the badge/alert paint `destructive` on `destructive-muted`. So `destructive`
    // must clear both `primary-foreground` and `foreground`, which a fg-only loop cannot reach from
    // the preset (the two sit at opposite ends). foundry-3jo: first set that family
    // consistently in each mode — `primary-foreground`, `destructive-foreground` and
    // `destructive-muted` at the extreme on `foreground`'s side, `primary` and `destructive` at the
    // other — then the loop converges.
    const b = clone(engine.presets.neutral);
    b.variants.interaction = "invert";
    const pick = (bg: string) => (engine.contrastRatio("#000000", bg) >= engine.contrastRatio("#FFFFFF", bg) ? "#000000" : "#FFFFFF");
    const norm = (v: unknown) => String(v).trim().toLowerCase();
    for (const mode of Object.keys(b.modes)) {
      const roles = b.modes[mode].roles as Record<string, string>;
      const away = pick(roles.foreground!);
      const near = away === "#FFFFFF" ? "#000000" : "#FFFFFF";
      Object.assign(roles, { primary: away, destructive: away, "primary-foreground": near, "destructive-foreground": near, "destructive-muted": near });
    }
    let failing: any[] = [];
    for (let i = 0; i < 10; i++) {
      failing = engine.checkContrast(b).pairs.filter((p: any) => !p.pass);
      if (failing.length === 0) break;
      for (const p of failing) {
        const roles = b.modes[p.mode].roles as Record<string, string>;
        // The fg is a role name; for a state pair whose fg is not a role key, fix every role that
        // holds the fg's value in that mode.
        const keys = p.fg in roles ? [p.fg] : Object.keys(roles).filter((k) => norm(roles[k]) === norm(p.fgValue));
        for (const k of keys) roles[k] = pick(p.bgValue);
      }
    }
    failing = engine.checkContrast(b).pairs.filter((p: any) => !p.pass);
    expect(
      failing.map((p) => `${p.mode} ${p.fg}/${p.bg} ${p.ratio}`),
      "precondition: the test bundle has zero contrast failures",
    ).toEqual([]);

    const dir = tempDir("check-clean");
    const file = join(dir, "clean.foundry.json");
    writeFileSync(file, JSON.stringify(b));
    const r = foundry(["check", file]);
    expect(r.code, `foundry check <clean bundle>:\n${r.out}`).toBe(0);
  }, T);
});
