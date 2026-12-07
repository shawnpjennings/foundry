// foundry-sak — the generated proof page type-checks in a clean project (CODE PASS).
// Codifies the acceptance criteria of foundry-sak:
//   CODE PASS — tsc --noEmit on a generated proof page (per preset) is clean.
// For each preset, a clean scratch project (e2e/helpers/scratch.ts, as E10 builds it: `foundry export`, every registry
// item installed with the shadcn CLI, the proof block mounted at src/components/foundry-proof.tsx) is type-checked with
// its own TypeScript and tsconfig (`npx tsc --noEmit -p .`), and no error may be reported in the generated proof page.
// Errors elsewhere in the project (an installed item's own) are listed in the log, not counted: the AC is the proof page.
// Network: npm, the shadcn CLI. Each scratch server and folder goes after its preset, or by the watchdog if the run is
// killed. Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { buildScratch, reaper } from "../../e2e/helpers/scratch.ts";
import { sh } from "./helpers/cli.ts";

const watch = reaper("sak");

describe("[network] foundry-sak CODE PASS — the proof page type-checks", () => {
  for (const preset of ["neutral", "rawblock", "voicebox"] as const) {
    test(`${preset}: tsc --noEmit reports no error in the generated proof page`, async () => {
      const s = await buildScratch(preset, { track: watch.track });
      try {
        const r = sh(["npx", "tsc", "--noEmit", "-p", "."], { cwd: s.dir, timeoutMs: 10 * 60_000 });
        const lines = r.out.split("\n").filter((l) => /error TS\d+/.test(l));
        const proof = lines.filter((l) => /foundry-proof\.tsx/.test(l));
        if (lines.length > proof.length) console.log(`foundry-sak: ${preset}: ${lines.length - proof.length} tsc errors outside the proof page (not counted):\n${lines.filter((l) => !proof.includes(l)).slice(0, 10).join("\n")}`);
        expect(proof, `${preset}: tsc errors in the generated proof page`).toEqual([]);
      } finally {
        s.stop();
        rmSync(s.dir, { recursive: true, force: true });
        watch.done();
      }
    }, 30 * 60_000); // one build (~6.5 min measured) and one tsc run
  }
});
