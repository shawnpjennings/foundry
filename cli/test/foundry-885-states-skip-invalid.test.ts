// foundry-885 — `foundry check --states` leaves an invalid input's hover and focus alone (CODE PASS).
// Codifies the acceptance criteria of foundry-885:
//   CODE PASS — foundry check --states does not compare table hover or focus cells on an element marked
//   aria-invalid="true" (its invalid look is not a table state, as selected and pressed are not); on the studio, Neutral
//   and VoiceBox report no input hover mismatch; a valid input is still driven and compared.
// Found by the full run on HEAD d923206 (2026-10-14): decision 35 gave inputs a hover border, and the Forms "Handle"
// input (demo value '@', invalid on purpose) keeps its destructive border on hover, as it should.
//
// Test 1 serves its own page (a child-process Bun.serve, as foundry-y0i: the CLI runs through Bun.spawnSync, which
// blocks this process's event loop). Two inputs of the input family, one valid and one aria-invalid, both painted a
// #ff0000 border on hover, which no preset's table gives: the valid one must be listed (it is still driven), the
// invalid one must not. Test 2 runs the check on the studio (5190, started if not up) for Neutral and VoiceBox.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ensureStudio, foundry, tmp, writePreset } from "./helpers/cli.ts";

const SCOPE = "[data-foundry-theme]";
const dir = tmp("885");
const pagesDir = join(dir, "pages");
let server: { port: number; stop: () => void };
let studio: { url: string; stop: () => void } | undefined;

const SERVE = `const { existsSync, readFileSync } = require("node:fs");
const s = Bun.serve({ port: 0, fetch(req) {
  const f = process.env.P885_PAGES + "/" + encodeURIComponent(new URL(req.url).pathname.slice(1)) + ".html";
  return existsSync(f) ? new Response(readFileSync(f), { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("not found", { status: 404 });
} });
console.log(s.port);`;

beforeAll(async () => {
  mkdirSync(pagesDir, { recursive: true });
  const child = Bun.spawn(["bun", "-e", SERVE], { env: { ...process.env, P885_PAGES: pagesDir }, stdout: "pipe", stderr: "inherit" });
  const reader = child.stdout.getReader();
  let first = "";
  while (!first.includes("\n")) {
    const { value, done } = await reader.read();
    if (done) throw new Error(`page server exited before printing its port: ${first}`);
    first += new TextDecoder().decode(value);
  }
  reader.releaseLock();
  server = { port: Number(first.trim()), stop: () => child.kill() };
}, 90_000);

afterAll(() => {
  server?.stop();
  studio?.stop();
  rmSync(dir, { recursive: true, force: true });
});

const checkJson = (url: string, bundleFile: string) => {
  const r = foundry(["check", "--url", url, "--bundle", bundleFile, "--scope", SCOPE, "--states", "--json"], { timeoutMs: 400_000 });
  try {
    return JSON.parse(r.stdout) as { states: { family: string; state: string; property: string; selector?: string }[] };
  } catch {
    throw new Error(`foundry check --json did not print JSON (exit ${r.code}):\n${r.out.slice(-3000)}`);
  }
};

describe("foundry-885 CODE PASS — check --states and invalid inputs", () => {
  test("1. a valid input is driven and compared; an aria-invalid input is not", () => {
    const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>885</title>
<style>
input { display: block; margin: 16px; width: 240px; height: 32px; border: 2px solid #d4d4d4; }
input:hover { border-color: #ff0000; }
</style></head>
<body><main data-foundry-theme>
  <input id="valid" class="family-input" value="ok">
  <input id="invalid" class="family-input" aria-invalid="true" value="@">
</main></body></html>`;
    writeFileSync(join(pagesDir, "inputs.html"), html);
    const json = checkJson(`http://localhost:${server.port}/inputs`, writePreset("voicebox", dir));
    const hover = json.states.filter((s) => s.family === "input" && s.state === "hover");
    expect(hover.filter((s) => s.selector === "#valid").length, "the valid input's off-table hover is listed").toBeGreaterThan(0);
    expect(hover.filter((s) => s.selector === "#invalid"), "the invalid input is not compared").toEqual([]);
  }, 600_000);

  test("2. on the studio, Neutral and VoiceBox report no input hover mismatch", async () => {
    studio = await ensureStudio();
    for (const p of ["neutral", "voicebox"]) {
      const json = checkJson(`${studio.url}/?bundle=${p}`, writePreset(p, dir));
      const inputs = json.states.filter((s) => s.family === "input").map((s) => `${s.state} ${s.property} ${s.selector ?? ""}`);
      expect({ preset: p, inputs }).toEqual({ preset: p, inputs: [] });
    }
  }, 900_000);
});
