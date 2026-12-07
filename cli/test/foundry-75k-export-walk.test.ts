// foundry-75k — the W-export walk spec passes on the whole-set proof page (CODE PASS).
// Codifies the acceptance criteria of foundry-75k (restated as CODE PASS by its author, 2026-10-11: the walk is the
// locked spec foundry-3ni-walk.spec.ts, so this test runs it as the gate runs a spec, as foundry-lqk runs 7fc's):
//   CODE PASS — id-named test: e2e/specs/foundry-3ni-walk.spec.ts passes for neutral, rawblock and voicebox on HEAD (the
//               Email field resolves to one element; the icon step waits a stated, measured time)
//   1. The locator change lands through a test-author batch and the owner's re-tag (locked spec).
// 2026-10-11. Found 2026-10-11: the whole-set proof page holds Origin UI's email field
// beside the core one (same label: strict mode), and the icon is fetched from api.iconify.design at run time. Network:
// three clean scratch builds (npm, the shadcn CLI), ~25 min.
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { root } from "./helpers/cli.ts";

const e2e = join(root, "e2e");
const SPEC = "specs/foundry-3ni-walk.spec.ts";

describe("foundry-75k: W-export on the whole-set proof page", () => {
  test("the Email field resolves to one element and the icon wait is stated", () => {
    const src = readFileSync(join(e2e, SPEC), "utf8");
    expect(src).toMatch(/getByRole\("textbox", \{ name: "Email", exact: true \}\)\.first\(\)/);
    expect(src).toMatch(/#proof-icon"\)\)\.toBeVisible\(\{ timeout: 90_000 \}\)/);
  });

  test("[network] the spec passes for neutral, rawblock and voicebox", async () => {
    const p = Bun.spawn(["./node_modules/.bin/playwright", "test", SPEC, "--workers=1", "--reporter=json"], { cwd: e2e, stdout: "pipe", stderr: "pipe", env: { ...process.env, CI: "" } });
    const [stdout, stderr, code] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    let report: any = null;
    try { report = JSON.parse(stdout); } catch { /* below */ }
    expect(report, stderr.slice(0, 2000)).not.toBeNull();
    const specs = (report.suites ?? []).flatMap(function all(s: any): any[] { return [...(s.specs ?? []), ...(s.suites ?? []).flatMap(all)]; });
    const results = specs.map((s: any) => ({ title: s.title as string, status: s.tests[0].results.at(-1).status as string }));
    console.log(`foundry-75k: ${results.map((r: any) => `${r.title}: ${r.status}`).join("; ")}`);
    expect(results.map((r: any) => r.title).sort()).toEqual(["W-export — neutral", "W-export — rawblock", "W-export — voicebox"]);
    expect(results.filter((r: any) => r.status !== "passed")).toEqual([]);
    expect(code).toBe(0);
  }, 60 * 60_000);
});
