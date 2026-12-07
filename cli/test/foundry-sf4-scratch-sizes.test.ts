// foundry-sf4 — shadcn's data-horizontal / data-vertical variants work in a clean project (CODE PASS, [network] half).
// Codifies the acceptance criteria of foundry-sf4:
//   CODE PASS — design/tailwind.css declares the data-horizontal and data-vertical custom variants; in E10's scratch
//   project a separator, slider track and tab indicator have non-zero size for every preset; foundry-7v8 +
//   foundry-3ni tests stay green.
//   1. Heading utilities decision recorded (emit or document): packages/engine/test/foundry-sf4-tailwind-variants.test.ts.
// This file is the scratch-project half: for each preset, E10's clean project (e2e/helpers/scratch.ts: `foundry
// export`, every registry item installed with the shadcn CLI, the proof block mounted) is built and served, and in a
// real browser the proof page's horizontal and vertical separators, its slider track (and range) and the line tabs'
// active indicator (the trigger's ::after) are measured. Before the fix all of them were 0px.
// Network: npm registry, the shadcn CLI, api.iconify.design. Written 2026-10-02.
// foundry-9t4 (the owner 2026-10-16): the browser half runs in its own process (./helpers/sf4-sizes.ts) under a hard 150 s
// deadline, its process group killed when it passes it, one more try in a fresh process, both logged: a Playwright call
// inside bun test hung for good on one preset per run (foundry-dk5). The afterAll gets a time limit (7-10 s to remove
// three scratch projects, past bun's 5 s hook default).
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { buildScratch, type Scratch } from "../../e2e/helpers/scratch.ts";

type Box = { width: number; height: number } | null;
type Sizes = Record<"separator" | "separatorVertical" | "sliderTrack" | "sliderRange" | "tabIndicator", Box>;
const SIZES = join(import.meta.dir, "helpers", "sf4-sizes.ts");
const DEADLINE = 150_000;

/** `bun sf4-sizes.ts <url>` in its own process group; the group is killed at the deadline. */
function inChild(url: string): Promise<{ timedOut: boolean; code: number | null; out: string }> {
  return new Promise((resolve) => {
    const p = spawn("bun", [SIZES, url], { detached: true, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    p.stdout!.on("data", (b) => (out += b));
    p.stderr!.on("data", (b) => (out += b));
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try { process.kill(-p.pid!, "SIGKILL"); } catch { /* gone */ }
    }, DEADLINE);
    p.on("close", (code) => { clearTimeout(timer); resolve({ timedOut, code, out }); });
  });
}

/** The sizes, from a child process; a second fresh process when the first passes its deadline. */
async function measure(preset: string, url: string): Promise<Sizes> {
  for (const attempt of [1, 2]) {
    const r = await inChild(url);
    if (!r.timedOut && r.code === 0) return JSON.parse(r.out.trim().split("\n").pop()!) as Sizes;
    if (!r.timedOut) throw new Error(`${preset}: sf4-sizes.ts exited ${r.code}:\n${r.out.slice(-3000)}`);
    console.log(`foundry-sf4: ${preset}: attempt ${attempt} passed its ${DEADLINE / 1000} s deadline (the in-process browser hang, foundry-dk5); killed${attempt === 1 ? ", one more try in a fresh process" : ""}`);
  }
  throw new Error(`${preset}: both attempts passed the ${DEADLINE / 1000} s deadline`);
}

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const LONG = 30 * 60_000;
const built: Partial<Record<(typeof PRESETS)[number], Scratch>> = {};

describe("[network] foundry-sf4 CODE PASS — sizes in E10's scratch project", () => {
  beforeAll(async () => {
    for (const p of PRESETS) built[p] = await buildScratch(p);
  }, LONG);
  afterAll(() => {
    for (const s of Object.values(built)) {
      s?.stop();
      if (s) rmSync(s.dir, { recursive: true, force: true });
    }
  }, 120_000);

  for (const preset of PRESETS) {
    test(`${preset}: a separator (both orientations), the slider's track and the line tabs' indicator have non-zero size`, async () => {
      const s = built[preset]!;
      const sizes = await measure(preset, s.url);
      for (const [what, size] of Object.entries(sizes)) {
        expect(size, `${preset}: ${what} is on the page`).not.toBeNull();
        expect(size!.width, `${preset}: ${what} width`).toBeGreaterThan(0);
        expect(size!.height, `${preset}: ${what} height`).toBeGreaterThan(0);
      }
    }, 2 * DEADLINE + 30_000);
  }
});
