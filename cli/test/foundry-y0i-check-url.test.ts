// E8 (foundry-y0i) — page audit: `foundry check --url`.
// Codifies the acceptance spec § E8 (CODE PASS line + AC 1–5).
// Locked test: a wrong test is a question for the owner, not an edit.
//
// CLI shape per e2e/helpers/CONTRACT.md § CLI: `foundry check --url <u> --bundle <f> [--scope <sel>]
// [--states] [--min-usage n] [--max-offtoken n] [--json]`; `--json` prints only
// `{ scope, offToken: {selector, property, value}[], usage, states: {family, state, property, expected, actual}[] }`.
// `states` is read as the list of state mismatches (AC 3: "mismatches listed per family").
//
// Pages: the studio on 5190 (ensureStudio), and pages this test serves itself with Bun.serve so the
// right answer is known. That Bun.serve runs in a child process (foundry-5c4): the
// CLI runs through Bun.spawnSync, which blocks this process's event loop, so an in-process server
// could never answer it. Those pages take every colour, radius, border and font from the VoiceBox
// bundle's CSS variables (design/theme.css from engine.exportFiles, plus toCssVars' `--<key>` block
// so the variable names are the contract's), with at most one hard-coded #ff0000. VoiceBox has no
// #FF0000 (its red is #EF4444); RawBlock does, so VoiceBox is the bundle for those pages.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clone, engine } from "../../packages/engine/test/helpers/engine.ts";
import { ensureStudio, foundry, tmp, writePreset } from "./helpers/cli.ts";

const SCOPE = "[data-foundry-theme]";
const FIRST_LINE =
  "This audit proves token discipline and driven state colors. It does not prove layout or feel; run the walk in a browser.";
const T = 240_000;

let studio: { url: string; stop: () => void };
let server: { port: number; stop: () => void };
const dir = tmp("y0i");
const pagesDir = join(dir, "pages");

/** Serves `<pagesDir>/<name>.html` at `/<name>` from a child process; prints its port first. */
const SERVE = `const { existsSync, readFileSync } = require("node:fs");
const s = Bun.serve({ port: 0, fetch(req) {
  const f = process.env.Y0I_PAGES + "/" + encodeURIComponent(new URL(req.url).pathname.slice(1)) + ".html";
  return existsSync(f) ? new Response(readFileSync(f), { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("not found", { status: 404 });
} });
console.log(s.port);`;
const presetFiles: Record<string, string> = {};

beforeAll(async () => {
  studio = await ensureStudio();
  mkdirSync(pagesDir, { recursive: true });
  const child = Bun.spawn(["bun", "-e", SERVE], { env: { ...process.env, Y0I_PAGES: pagesDir }, stdout: "pipe", stderr: "inherit" });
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

/** `<dir>/<name>.foundry.json` for a preset (memoised). */
const preset = (name: string) => (presetFiles[name] ??= writePreset(name, dir));

/**
 * A static audit page. Every element in scope takes colour, background, border (width, style,
 * colour), radius and font-family from the VoiceBox bundle's variables. `hard` adds one element
 * whose background is a hard-coded #ff0000 (background, so no currentColor carries it further).
 * `layout` adds layout-only declarations (margin, padding, position, width) the audit cannot judge.
 */
const auditPage = (name: string, opts: { hard: boolean; layout: boolean }) => {
  const vb = engine.presets.voicebox;
  const themeCss: string = engine.exportFiles(vb)["design/theme.css"];
  const vars = (engine.toCssVars(vb, "light").vars as [string, string][]).map(([k, v]) => `${k}: ${v};`).join(" ");
  const layout = opts.layout ? `[data-foundry-theme] * { margin: 37px 11px; padding: 9px; position: relative; top: 3px; left: 5px; width: 420px; }` : "";
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>E8 audit page</title>
<style>${themeCss}</style>
<style>
:root { ${vars} }
[data-foundry-theme], [data-foundry-theme] * {
  color: var(--foreground);
  background-color: var(--background);
  border: var(--bw-default) solid var(--border);
  border-radius: var(--radius);
  font-family: var(--font-body);
}
${opts.hard ? "#hard { background-color: #ff0000; }" : ""}
${layout}
</style></head>
<body>
<main data-foundry-theme>
  <h1>Audit page</h1>
  <p>Body copy set from the bundle.</p>
  ${opts.hard ? `<div id="hard">Hard-coded</div>` : ""}
  <section><span>Nested</span></section>
</main>
</body></html>`;
  writeFileSync(join(pagesDir, `${name}.html`), html);
  return `http://localhost:${server.port}/${name}`;
};

const check = (url: string, bundleFile: string, extra: string[] = []) =>
  foundry(["check", "--url", url, "--bundle", bundleFile, "--scope", SCOPE, ...extra], { timeoutMs: 180_000 });

/** Run with --json and parse stdout (which must be the JSON document and nothing else). */
const checkJson = (url: string, bundleFile: string, extra: string[] = []) => {
  const r = check(url, bundleFile, ["--json", ...extra]);
  let json: any;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    throw new Error(`foundry check --json did not print JSON (exit ${r.code}):\n${r.out}`);
  }
  return { r, json };
};

const isRed = (v: unknown) => /#ff0000\b|rgba?\(255,0,0(,1)?\)/.test(String(v).toLowerCase().replace(/\s+/g, ""));
const is123456 = (v: unknown) => /#123456\b|rgba?\(18,52,86(,1)?\)/.test(String(v).toLowerCase().replace(/\s+/g, ""));

describe("E8 foundry check --url", () => {
  test("1. reports each off-token value in scope with selector and value", () => {
    const url = auditPage("ac1-hard", { hard: true, layout: false });
    const { json } = checkJson(url, preset("voicebox"));
    expect(json.scope).toBe(SCOPE);
    expect(Array.isArray(json.offToken)).toBe(true);
    for (const f of json.offToken) {
      expect(typeof f.selector).toBe("string");
      expect(f.selector.length).toBeGreaterThan(0);
      expect(typeof f.property).toBe("string");
      expect(typeof f.value).toBe("string");
    }
    expect(json.offToken.some((f: any) => isRed(f.value)), JSON.stringify(json.offToken)).toBe(true);
    // The text report names the value too.
    const text = check(url, preset("voicebox"));
    expect(text.stdout.toLowerCase().replace(/\s+/g, "")).toMatch(/#ff0000|rgb\(255,0,0\)/);
  }, T);

  test("2. reports token usage; --min-usage 0.6 exits non-zero below it; --max-offtoken 0 exits non-zero on any off-token value", () => {
    const clean = auditPage("ac2-clean", { hard: false, layout: false });
    const hard = auditPage("ac2-hard", { hard: true, layout: false });
    const vb = preset("voicebox");

    const { r: cleanRun, json } = checkJson(clean, vb);
    expect(typeof json.usage).toBe("number");
    expect(json.usage).toBeGreaterThanOrEqual(0);
    expect(json.usage).toBeLessThanOrEqual(1);
    expect(json.offToken).toEqual([]);
    expect(cleanRun.code, cleanRun.out).toBe(0);
    // This page uses a handful of VoiceBox's tokens, far below 60%.
    expect(json.usage, "precondition: the minimal page's usage share").toBeLessThan(0.6);
    const low = check(clean, vb, ["--min-usage", "0.6"]);
    expect(low.code, `--min-usage 0.6 at usage ${json.usage}:\n${low.out}`).not.toBe(0);
    const zero = check(clean, vb, ["--min-usage", "0"]);
    expect(zero.code, `--min-usage 0:\n${zero.out}`).toBe(0);

    const cleanMax = check(clean, vb, ["--max-offtoken", "0"]);
    expect(cleanMax.code, `--max-offtoken 0 on a clean page:\n${cleanMax.out}`).toBe(0);
    const hardMax = check(hard, vb, ["--max-offtoken", "0"]);
    expect(hardMax.code, `--max-offtoken 0 with one #ff0000:\n${hardMax.out}`).not.toBe(0);
  }, T);

  test("3. --states drives hover and focus per family and lists mismatches; RawBlock in the studio has none", () => {
    const { json } = checkJson(`${studio.url}/?bundle=rawblock`, preset("rawblock"), ["--states"]);
    expect(Array.isArray(json.states), JSON.stringify(json).slice(0, 500)).toBe(true);
    expect(
      json.states.map((s: any) => `${s.family} ${s.state} ${s.property}: expected ${s.expected}, got ${s.actual}`),
    ).toEqual([]);
  }, T);

  test("4. studio ?bundle=rawblock has zero off-token values; ?bundle=<file> audits that file; one hard-coded #ff0000 is exactly one finding", () => {
    // a. the studio, RawBlock preset.
    const raw = checkJson(`${studio.url}/?bundle=rawblock`, preset("rawblock")).json;
    expect(raw.offToken, JSON.stringify(raw.offToken).slice(0, 2000)).toEqual([]);

    // b. an edited bundle file: RawBlock with background #123456.
    const edited = clone(engine.presets.rawblock);
    edited.modes.light.roles.background = "#123456";
    const editedFile = join(dir, "edited.foundry.json");
    writeFileSync(editedFile, JSON.stringify(edited));
    const editedUrl = `${studio.url}/?bundle=${encodeURIComponent(editedFile)}`;
    const own = checkJson(editedUrl, editedFile).json;
    expect(own.offToken.filter((f: any) => is123456(f.value)), "audited against the edited file").toEqual([]);
    // Non-vacuous: the page really shows #123456 — audited against the unedited preset, it is off-token.
    const vsPreset = checkJson(editedUrl, preset("rawblock")).json;
    expect(vsPreset.offToken.some((f: any) => is123456(f.value)), JSON.stringify(vsPreset.offToken).slice(0, 2000)).toBe(true);

    // c. a page with exactly one hard-coded #ff0000; everything else from VoiceBox's variables.
    const hard = checkJson(auditPage("ac4-hard", { hard: true, layout: false }), preset("voicebox")).json;
    expect(hard.offToken.length, JSON.stringify(hard.offToken)).toBe(1);
    expect(isRed(hard.offToken[0].value), hard.offToken[0].value).toBe(true);
  }, T);

  test("5. the report's first line states its scope verbatim; exit codes do not move with layout-only changes", () => {
    const vb = preset("voicebox");
    const clean = auditPage("ac5-clean", { hard: false, layout: false });
    const text = check(clean, vb);
    expect(text.stdout.split("\n")[0], text.out).toBe(FIRST_LINE);
    const studioText = check(`${studio.url}/?bundle=rawblock`, preset("rawblock"));
    expect(studioText.stdout.split("\n")[0], studioText.out).toBe(FIRST_LINE);

    // Same page, with and without margin/padding/position/width: identical exit codes and findings.
    const cleanMoved = auditPage("ac5-clean-moved", { hard: false, layout: true });
    const hard = auditPage("ac5-hard", { hard: true, layout: false });
    const hardMoved = auditPage("ac5-hard-moved", { hard: true, layout: true });
    for (const args of [[], ["--max-offtoken", "0"], ["--min-usage", "0.6"]]) {
      const a = check(clean, vb, args).code;
      const b = check(cleanMoved, vb, args).code;
      expect(b, `clean vs layout-moved, args ${JSON.stringify(args)}`).toBe(a);
      const c = check(hard, vb, args).code;
      const d = check(hardMoved, vb, args).code;
      expect(d, `hard vs layout-moved, args ${JSON.stringify(args)}`).toBe(c);
    }
    const hj = checkJson(hard, vb).json;
    const hmj = checkJson(hardMoved, vb).json;
    expect(hmj.offToken.length).toBe(hj.offToken.length);
  }, T * 2);
});
