// foundry-qqj — an exported project type-checks with no error in its installed registry items (CODE PASS).
// Codifies the acceptance criteria of foundry-qqj:
//   CODE PASS — id-named test: in a clean scratch project per preset (neutral, rawblock, voicebox), tsc --noEmit -p .
//               reports 0 errors in installed items, or each remaining error is a named exemption with a reason
//               approved by the owner
//   1. The full error list is enumerated by file and line per preset first (snapshot in docs/), and the test compares
//      against it name by name — not a count.
//   2. Fix choice for the Node-globals class recorded in docs/registries.md. (Recorded 2026-10-11: § Type-check of an
//      exported project — browser-safe types in the items, no @types/node.)
// 2026-10-11. Per preset: the scratch project as E10 builds it
// (e2e/helpers/scratch.ts), then `npx tsc --noEmit -p .` in it; each error read as `<file>(<line>,<col>) TS<code>`.
// The scratch scaffold's own src/main.tsx is not an installed item (scratch.ts writes it; its two errors,
// import.meta.glob and JSX, need vite/client types) and is left out by name. Name by name:
//   (a) every error of the snapshot's "Before" list for the preset (docs/qqj-tsc-2026-10-11.md) is gone, each named;
//   (b) the errors in installed items equal EXEMPT[preset] exactly (empty: the owner has approved no exemption).
// Network: npm, the shadcn CLI. One preset at a time; each scratch folder goes after its preset (or by the watchdog).
import { afterAll, describe, expect, test } from "bun:test";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { buildScratch, reaper } from "../../e2e/helpers/scratch.ts";
import { root, sh } from "./helpers/cli.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const SCAFFOLD = new Set(["src/main.tsx"]);
/** Approved exemptions, `<file>(<line>,<col>) TS<code>` → reason. None approved. */
const EXEMPT: Record<(typeof PRESETS)[number], Record<string, string>> = { neutral: {}, rawblock: {}, voicebox: {} };
const ERR = /^(\S+?)\((\d+),(\d+)\):?\s+(?:error\s+)?(TS\d+)/;

/** The snapshot's "Before" errors for one preset, as `<file>(<line>,<col>) TS<code>`. */
function before(preset: string): string[] {
  const md = readFileSync(join(root, "docs", "qqj-tsc-2026-10-11.md"), "utf8");
  const section = md.split(/^## After/m)[0]!.split(new RegExp(`^### ${preset}\\b`, "m"))[1]?.split(/^### /m)[0] ?? "";
  return section.split("\n").map((l) => ERR.exec(l.trim())).filter((m): m is RegExpExecArray => !!m).map((m) => `${m[1]}(${m[2]},${m[3]}) ${m[4]}`);
}

const watch = reaper("qqj");
const dirs: string[] = [];
afterAll(() => {
  for (const d of dirs) rmSync(d, { recursive: true, force: true });
  watch.done();
}, 2 * 60_000);

describe("[network] foundry-qqj: tsc --noEmit in a clean exported project, per preset", () => {
  for (const preset of PRESETS) {
    test(`${preset}: no error in installed items (every snapshot error gone, by name; none left but approved exemptions)`, async () => {
      const was = before(preset);
      expect(was.length, `${preset}: the snapshot lists its "Before" errors`).toBeGreaterThan(0);
      const s = await buildScratch(preset, { track: watch.track });
      dirs.push(s.dir);
      s.stop();
      try {
        const r = sh(["npx", "tsc", "--noEmit", "-p", "."], { cwd: s.dir, timeoutMs: 15 * 60_000 });
        const all = r.out.split("\n").map((l) => ERR.exec(l.trim())).filter((m): m is RegExpExecArray => !!m).map((m) => ({ file: m[1]!, key: `${m[1]}(${m[2]},${m[3]}) ${m[4]}` }));
        const items = all.filter((e) => !SCAFFOLD.has(e.file)).map((e) => e.key);
        console.log(`foundry-qqj: ${preset}: tsc exit ${r.code}; ${all.length} errors, ${items.length} in installed items${items.length ? `:\n  ${items.join("\n  ")}` : ""}`);
        const stillThere = was.filter((k) => items.includes(k));
        expect(stillThere, `${preset}: snapshot errors still reported`).toEqual([]);
        expect(items.filter((k) => !(k in EXEMPT[preset])).sort(), `${preset}: errors in installed items that are not an approved exemption`).toEqual([]);
      } finally {
        rmSync(s.dir, { recursive: true, force: true });
      }
    }, 30 * 60_000);
  }
});
