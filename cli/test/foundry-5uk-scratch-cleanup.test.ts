// foundry-5uk — the scratch helper (e2e/helpers/scratch.ts) leaves nothing behind.
// CODE PASS: after a scratch build + stop(), no vite (or esbuild) process of that project survives,
// and a failed buildScratch removes its own /tmp/foundry-scratch-* dir.
// Written 2026-09-30. A wrong test is a question for the owner, not an edit.
//
// Network: npm registry and the shadcn CLI (test 2 builds one real scratch project).
import { describe, expect, test } from "bun:test";
import { readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildScratch } from "../../e2e/helpers/scratch.ts";
import { sh } from "./helpers/cli.ts";

const scratchDirs = (prefix: string) => readdirSync(tmpdir()).filter((d) => d.startsWith(prefix));
/** Command lines of live processes that mention `needle`. */
const procsWith = (needle: string) => sh(["ps", "-eo", "cmd"]).stdout.split("\n").filter((l) => l.includes(needle));

describe("foundry-5uk scratch cleanup", () => {
  test("1. a failed buildScratch removes its temp dir", async () => {
    const prefix = "foundry-scratch-no-such-preset-5uk-";
    const before = scratchDirs(prefix);
    await expect(buildScratch("no-such-preset-5uk")).rejects.toThrow();
    expect(scratchDirs(prefix).filter((d) => !before.includes(d)), "temp dirs left by the failed build").toEqual([]);
  }, 60_000);

  test("2. [network] stop() ends the whole vite process group; nothing of the project keeps running", async () => {
    const s = await buildScratch("neutral");
    try {
      expect((await fetch(s.url)).ok, "precondition: the scratch vite answers").toBe(true);
      expect(procsWith(s.dir).some((l) => /vite/.test(l)), "precondition: a vite process runs in the project").toBe(true);
      s.stop();
      const t0 = Date.now();
      while (procsWith(s.dir).length && Date.now() - t0 < 10_000) await Bun.sleep(200);
      expect(procsWith(s.dir), "processes still running in the scratch project after stop()").toEqual([]);
      let answered = true;
      try { await fetch(s.url); } catch { answered = false; }
      expect(answered, `${s.url} still answers after stop()`).toBe(false);
      s.stop(); // idempotent
    } finally {
      s.stop();
      rmSync(s.dir, { recursive: true, force: true });
    }
  }, 15 * 60_000);
});
