// foundry-9t4 — scratch-project page tests no longer time out on a cold scratch page (CODE PASS).
// Codifies the acceptance criteria of foundry-9t4:
//   CODE PASS — cli/test/foundry-9jr-fonts-order.test.ts and cli/test/foundry-sf4-scratch-sizes.test.ts pass on HEAD, run
//   alone, all three presets
//   1. The scratch dev server is warm (Vite's dependency pre-bundle done) before a test opens its page; the change is in
//      the locked helper e2e/helpers/scratch.ts, so it reaches the tag only through a tests-only re-tag the owner applies.
//   2. The theme's font @imports in the scratch build: Vite's warning checked against foundry-9jr's intent.
// Measured 2026-10-14 on a built VoiceBox scratch, quiet host, Vite cache cleared: first load 23.7 s, second 3.6 s; 9jr's
// goto allows 30 s. Each file runs in its own bun process (as scripts/test-split.ts does), one after the other: both
// build three scratch projects (npm, the shadcn CLI), about 25 min each. [network]
import { describe, expect, test } from "bun:test";
import { root, sh } from "./helpers/cli.ts";

const FILES = ["cli/test/foundry-9jr-fonts-order.test.ts", "cli/test/foundry-sf4-scratch-sizes.test.ts"];

describe("foundry-9t4 CODE PASS — scratch page tests pass on a warmed scratch", () => {
  for (const file of FILES) {
    test(`[network] ${file} passes on HEAD`, () => {
      const r = sh(["bun", "test", file], { cwd: root, timeoutMs: 60 * 60_000 });
      expect(r.code, r.out.slice(-3000)).toBe(0);
      expect(r.out, "it ran tests and none failed").toMatch(/\b[1-9]\d* pass\b[\s\S]*\b0 fail\b/);
    }, 61 * 60_000);
  }
});
