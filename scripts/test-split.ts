#!/usr/bin/env bun
// `bun run test`: every unit test file in a fresh `bun test` process (foundry-5jj).
//
//   bun run test [bun test args…]        e.g. bun run test -t '^(?!.*\[network\]).*'
//
// One long `bun test ./packages ./cli` process drives Chromium from many files (the editor's synthetic pages, E7, E10,
// the scratch builds); late in a full run a browser launch could fail, and a Playwright call inside bun can wedge the
// whole process so no later test or timeout runs (foundry-kg8).
// Here each file gets its own process, so nothing one file opens or leaks reaches the next, and a file that never ends
// is stopped at an external deadline (the file fails; the run goes on). The files are the ones `bun test` itself would
// find under packages/ and cli/, in path order. Prints one line per file and a total; exits 1 when any file failed.
import { readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { counts } from "./test-split-count.ts";

const ROOT = join(import.meta.dir, "..");
/** Where test files are found (repo-relative); FOUNDRY_TEST_DIRS (comma-separated) overrides it, for the splitter's own test. */
const DIRS = (process.env.FOUNDRY_TEST_DIRS ?? "packages,cli").split(",").map((d) => d.trim()).filter(Boolean);
const TEST_FILE = /(\.|_)(test|spec)\.(ts|tsx|js|jsx|mts|cts|mjs|cjs)$/;
/** A file that has not finished in this long is stopped: longer than any single test file's own timeouts add up to. */
const FILE_DEADLINE_MS = Number(process.env.FOUNDRY_TEST_FILE_DEADLINE_MS ?? 3 * 60 * 60_000);

function testFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const p = join(dir, e.name);
    return e.isDirectory() ? testFiles(p) : TEST_FILE.test(e.name) && statSync(p).isFile() ? [p] : [];
  });
}

const args = process.argv.slice(2);
const files = DIRS.flatMap((d) => testFiles(resolve(ROOT, d))).sort();
const total = { pass: 0, fail: 0, skip: 0, files: 0, failedFiles: [] as string[] };
const t0 = Date.now();

for (const file of files) {
  const rel = relative(ROOT, file);
  const started = Date.now();
  const proc = Bun.spawn(["bun", "test", "--pass-with-no-tests", ...args, `./${rel}`], { cwd: ROOT, stdout: "pipe", stderr: "pipe" });
  let timedOut = false;
  const timer = setTimeout(() => { timedOut = true; proc.kill("SIGKILL"); }, FILE_DEADLINE_MS);
  const [out, err] = await Promise.all([new Response(proc.stdout).text(), new Response(proc.stderr).text()]);
  const code = await proc.exited;
  clearTimeout(timer);
  const text = out + err;
  const { pass, fail, skip } = counts(out, err);
  total.pass += pass; total.fail += fail; total.skip += skip; total.files++;
  const ok = code === 0 && !timedOut;
  if (!ok) total.failedFiles.push(rel);
  const secs = Math.round((Date.now() - started) / 1000);
  console.log(`${ok ? "ok  " : "FAIL"} ${rel}: ${pass} pass, ${fail} fail, ${skip} skip, ${secs} s${timedOut ? ` (stopped at the ${Math.round(FILE_DEADLINE_MS / 1000)} s deadline)` : ""}`);
  const why = text.split("\n").filter((l) => /\(fail\)|error:|Error:|SKIPPED|timed out/.test(l)).slice(0, 20);
  if (!ok && why.length) console.log(why.map((l) => `     ${l}`).join("\n"));
}

const mins = Math.round((Date.now() - t0) / 60_000);
console.log(`\ntest-split: ${total.files} files, ${total.pass} pass, ${total.fail} fail, ${total.skip} skip, ${mins} min${total.failedFiles.length ? `; failed files: ${total.failedFiles.join(", ")}` : ""}`);
process.exit(total.failedFiles.length ? 1 : 0);
