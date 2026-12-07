// foundry-5jj — `bun run test` runs every unit test file in a fresh process (CODE PASS).
// Codifies the acceptance criteria of foundry-5jj:
//   CODE PASS — a full 'bun run test' has no browser-launch failures (3 consecutive full runs), or the root script is
//               split so browser tests run in fresh processes
//   1. Root cause named with evidence (fd/process counts over the run). (Named 2026-10-11:
//      the reliability notes § foundry-5jj, with the full runs' tallies.)
// 2026-10-11. The root script is split (scripts/test-split.ts, 7f445a2). This test
// holds the split:
//   1. package.json's `test` script runs scripts/test-split.ts;
//   2. the splitter finds every test file `bun test ./packages ./cli` finds (the same list, by name);
//   3. on fixture files (FOUNDRY_TEST_DIRS): two passing files run in two different processes (each writes its pid), a
//      failing file fails the run, a file that never ends is stopped at the deadline (FOUNDRY_TEST_FILE_DEADLINE_MS) and
//      the files after it still run; the total line counts them; the exit code is 1.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { root, tmp } from "./helpers/cli.ts";

const dir = tmp("5jj");
afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** The files bun test finds under a directory: *.test|spec.* and *_test|_spec.*, node_modules and dot-dirs left out. */
function bunTestFiles(d: string): string[] {
  return readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const p = join(d, e.name);
    return e.isDirectory() ? bunTestFiles(p) : /(\.|_)(test|spec)\.(ts|tsx|js|jsx|mts|cts|mjs|cjs)$/.test(e.name) && statSync(p).isFile() ? [relative(root, p)] : [];
  });
}

describe("foundry-5jj: the unit suite runs file by file in fresh processes", () => {
  test("1. package.json's test script runs scripts/test-split.ts", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    expect(pkg.scripts.test, "root test script").toMatch(/^bun scripts\/test-split\.ts\b/);
  });

  test("2. the splitter covers the same files `bun test ./packages ./cli` finds", () => {
    // `bun test` names every file it loads in a JUnit report (a <testsuite> per file), also when a name filter that
    // matches no test leaves every test out (its plain output, off a terminal, prints only failures).
    const xml = join(dir, "bun-test.xml");
    Bun.spawnSync(["bun", "test", "--pass-with-no-tests", "-t", "^foundry-5jj-no-such-test-name$", "--reporter=junit", `--reporter-outfile=${xml}`, "./packages", "./cli"], { cwd: root, stdout: "ignore", stderr: "ignore", timeout: 10 * 60_000 });
    const listed = new Set([...readFileSync(xml, "utf8").matchAll(/<testsuite name="((?:packages|cli)\/[^"]+\.(?:test|spec)\.\w+)"/g)].map((m) => m[1]!));
    const mine = new Set([...bunTestFiles(join(root, "packages")), ...bunTestFiles(join(root, "cli"))]);
    expect(listed.size, "bun test listed files").toBeGreaterThan(0);
    expect([...listed].filter((f) => !mine.has(f)).sort(), "files bun test runs that the splitter would not").toEqual([]);
    expect([...mine].filter((f) => !listed.has(f)).sort(), "files the splitter runs that bun test does not").toEqual([]);
  }, 11 * 60_000);

  test("3. fixture files: fresh process per file, a failure and a hang are each one failed file, the run goes on", () => {
    const fx = join(dir, "fixtures");
    mkdirSync(fx, { recursive: true });
    // Each passing file writes the pid of the process running it to <fx>/pid-<name>.
    const pid = (name: string) => `import { test, expect } from "bun:test";\nimport { writeFileSync } from "node:fs";\ntest("${name}", () => { writeFileSync(${JSON.stringify(fx)} + "/pid-${name}", String(process.pid)); expect(1).toBe(1); });\n`;
    writeFileSync(join(fx, "a-pass.test.ts"), pid("a"));
    writeFileSync(join(fx, "b-fail.test.ts"), `import { test, expect } from "bun:test";\ntest("b", () => { expect(1).toBe(2); });\n`);
    writeFileSync(join(fx, "c-hang.test.ts"), `import { test } from "bun:test";\ntest("c", async () => { await new Promise(() => {}); }, 3_600_000);\n`);
    writeFileSync(join(fx, "d-pass.test.ts"), pid("d"));
    const r = Bun.spawnSync(["bun", join(root, "scripts", "test-split.ts")], {
      cwd: root,
      env: { ...process.env, FOUNDRY_TEST_DIRS: fx, FOUNDRY_TEST_FILE_DEADLINE_MS: "8000" },
      stdout: "pipe",
      stderr: "pipe",
      timeout: 5 * 60_000,
    });
    const out = r.stdout.toString() + r.stderr.toString();
    console.log(`foundry-5jj: splitter on fixtures (exit ${r.exitCode}):\n${out.trim().split("\n").filter((l) => /^(ok|FAIL)|test-split:/.test(l)).join("\n")}`);
    expect(out, "a passes").toMatch(/^ok\s+\S*a-pass\.test\.ts: 1 pass, 0 fail/m);
    expect(out, "b fails").toMatch(/^FAIL\s+\S*b-fail\.test\.ts: 0 pass, 1 fail/m);
    expect(out, "c is stopped at the deadline").toMatch(/^FAIL\s+\S*c-hang\.test\.ts: .*stopped at the 8 s deadline/m);
    expect(out, "d still runs after the hang, and passes").toMatch(/^ok\s+\S*d-pass\.test\.ts: 1 pass, 0 fail/m);
    expect(out, "the total line").toMatch(/test-split: 4 files, 2 pass, 1 fail, 0 skip/);
    expect(r.exitCode, "exit code with failed files").toBe(1);
    const pids = ["a", "d"].map((n) => readFileSync(join(fx, `pid-${n}`), "utf8").trim());
    console.log(`foundry-5jj: pid of a's process ${pids[0]}, of d's ${pids[1]}`);
    expect(pids[0], "a and d ran in two different processes").not.toBe(pids[1]);
  }, 6 * 60_000);
});
