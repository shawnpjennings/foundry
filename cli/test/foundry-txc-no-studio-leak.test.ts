// foundry-txc — loading the test files does not leave the studio running on 5190 (CODE PASS).
// Codifies the acceptance criteria of foundry-txc:
//   CODE PASS — no test file boots the studio when it is loaded without running its tests; foundry-5jj's listing
//               (every file loaded, every test filtered out) leaves 5190 as it was, so the cold-start tests (5mz, k8b,
//               y1l) are not skipped by a server an earlier file left behind.
// Root cause (2026-10-18): 657, i7e and j35 called `await ensureStudio()` at module top level with afterAll(stop); in
// 5jj's listing run their tests were filtered out, the afterAll never ran, and the studio stayed on 5190 for the rest of
// the full run. The boot now sits in beforeAll, which bun skips when no test of the file runs.
// Written 2026-10-18 (tests-only batch for the owner).
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { root } from "./helpers/cli.ts";

const URL = "http://localhost:5190";

/** Every bun test file under packages/ and cli/ (node_modules and dot-dirs left out), repo-relative. */
function testFiles(d: string): string[] {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const p = join(d, e.name);
    return e.isDirectory() ? testFiles(p) : /(\.|_)(test|spec)\.(ts|tsx|js|jsx|mts|cts|mjs|cjs)$/.test(e.name) && statSync(p).isFile() ? [relative(root, p)] : [];
  });
}

/** The pids listening on 5190 (empty when nothing answers). */
function listeners(): string[] {
  const r = Bun.spawnSync(["ss", "-ltnpH", "sport", "= :5190"], { stdout: "pipe", stderr: "ignore" });
  return [...r.stdout.toString().matchAll(/pid=(\d+)/g)].map((m) => m[1]!).sort();
}

describe("foundry-txc CODE PASS — loading the test files leaves the studio as it was", () => {
  test("1. no test file boots the studio at module top level (ensureStudio only inside a hook or a test)", () => {
    const files = [...testFiles(join(root, "packages")), ...testFiles(join(root, "cli"))];
    expect(files.length).toBeGreaterThan(0);
    // A module-level statement: `const|let|var x = await ensureStudio(` or a bare `await ensureStudio(` starting a line.
    const moduleLevel = /^(?:(?:const|let|var)\s+[\w{}\s,]+=\s*)?await ensureStudio\(/m;
    const topLevel = files.filter((f) => moduleLevel.test(readFileSync(join(root, f), "utf8")));
    expect(topLevel, "files calling ensureStudio at module level").toEqual([]);
  });

  test("2. foundry-5jj's listing run (every file loaded, every test filtered out) leaves 5190 as it was", () => {
    const before = listeners();
    Bun.spawnSync(["bun", "test", "--pass-with-no-tests", "-t", "^foundry-txc-no-such-test-name$", "./packages", "./cli"], { cwd: root, stdout: "ignore", stderr: "ignore", timeout: 10 * 60_000 });
    Bun.sleepSync(3000);
    const after = listeners();
    if (after.join() !== before.join()) {
      // Leave the machine as it was before failing: stop what the listing started.
      for (const pid of after.filter((p) => !before.includes(p))) {
        const parent = Bun.spawnSync(["ps", "-o", "ppid=", "-p", pid], { stdout: "pipe" }).stdout.toString().trim();
        for (const p of [pid, parent]) if (p && p !== "1") try { process.kill(Number(p), "SIGTERM"); } catch { /* gone */ }
      }
    }
    expect(after, `listeners on ${URL} after the listing (before: [${before.join(", ")}])`).toEqual(before);
  }, 11 * 60_000);
});
