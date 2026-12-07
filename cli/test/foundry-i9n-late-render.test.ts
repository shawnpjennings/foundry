// foundry-i9n — the audit waits for the page to render before it settles (CODE PASS).
// Codifies the acceptance criteria of foundry-i9n:
//   CODE PASS — settle() waits for the scope element and at least one descendant to exist before measuring; unit test
//               covers a late-rendering page
//   1. 10 cold audits of a scratch VoiceBox page all report the same usage. (Played 2026-10-11:
//      the reliability notes § foundry-i9n; not repeated here.)
// 2026-10-11. The failure it covers (2026-09-30): a cold read of a client-rendered
// page saw only body and an empty #root and reported usage 0.048 with the shell's body colour flagged. Here three pages
// are served (from a child process, as foundry-y0i serves its pages: the CLI blocks this process's event loop): `now`
// renders its themed markup at once; `late` is the same markup written into an empty #root by a script 4 s after load
// (a client-rendered app on a cold server); `never` stays an empty #root. Every element in the markup reads the VoiceBox
// bundle's variables (y0i's audit page), so the right answer is zero off-token values and the same usage as `now`.
// `foundry check` is run without --scope (it finds the scope itself, as a person runs it first) and with
// --scope [data-foundry-theme].
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { engine } from "../../packages/engine/test/helpers/engine.ts";
import { foundry, tmp, writePreset } from "./helpers/cli.ts";

const DELAY_MS = 4_000;
const dir = tmp("i9n");
const pagesDir = join(dir, "pages");
let server: { port: number; stop: () => void };
let bundleFile = "";

const SERVE = `const { existsSync, readFileSync } = require("node:fs");
const s = Bun.serve({ port: 0, fetch(req) {
  const f = process.env.I9N_PAGES + "/" + encodeURIComponent(new URL(req.url).pathname.slice(1)) + ".html";
  return existsSync(f) ? new Response(readFileSync(f), { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("not found", { status: 404 });
} });
console.log(s.port);`;

const MARKUP = `<main data-foundry-theme><h1>Audit page</h1><p>Body copy set from the bundle.</p><section><span>Nested</span></section></main>`;

function page(name: string, mode: "now" | "late" | "never") {
  const vb = engine.presets.voicebox;
  const themeCss: string = engine.exportFiles(vb)["design/theme.css"];
  const vars = (engine.toCssVars(vb, "light").vars as [string, string][]).map(([k, v]) => `${k}: ${v};`).join(" ");
  const body = mode === "now" ? `<div id="root">${MARKUP}</div>` : `<div id="root"></div>`;
  const script = mode === "late" ? `<script>setTimeout(() => { document.getElementById("root").innerHTML = ${JSON.stringify(MARKUP)}; }, ${DELAY_MS});</script>` : "";
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>i9n ${mode}</title>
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
</style></head>
<body>${body}${script}</body></html>`;
  writeFileSync(join(pagesDir, `${name}.html`), html);
  return `http://localhost:${server.port}/${name}`;
}

const checkJson = (url: string, extra: string[] = []) => {
  const r = foundry(["check", "--url", url, "--bundle", bundleFile, "--json", ...extra], { timeoutMs: 180_000 });
  let json: any = null;
  try { json = JSON.parse(r.stdout); } catch { /* not JSON: the caller reads r */ }
  return { r, json };
};

beforeAll(async () => {
  mkdirSync(pagesDir, { recursive: true });
  bundleFile = writePreset("voicebox", dir);
  const child = Bun.spawn(["bun", "-e", SERVE], { env: { ...process.env, I9N_PAGES: pagesDir }, stdout: "pipe", stderr: "inherit" });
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
  rmSync(dir, { recursive: true, force: true });
});

describe("foundry-i9n: a page that renders after load is audited once it has rendered", () => {
  for (const scoped of [false, true]) {
    const extra = scoped ? ["--scope", "[data-foundry-theme]"] : [];
    const label = scoped ? "--scope [data-foundry-theme]" : "no --scope";
    test(`late-rendering page (${DELAY_MS / 1000} s after load), ${label}: same scope, usage and zero off-token values as the page that renders at once`, () => {
      const now = checkJson(page(`now-${scoped}`, "now"), extra);
      const late = checkJson(page(`late-${scoped}`, "late"), extra);
      expect(now.json, `now: JSON (exit ${now.r.code})\n${now.r.out}`).not.toBeNull();
      expect(late.json, `late: JSON (exit ${late.r.code})\n${late.r.out}`).not.toBeNull();
      console.log(`foundry-i9n: ${label}: now usage ${now.json.usage} scope ${now.json.scope} off ${now.json.offToken.length}; late usage ${late.json.usage} scope ${late.json.scope} off ${late.json.offToken.length}`);
      expect(now.json.offToken, "now: off-token values").toEqual([]);
      expect(late.json.scope, "late: the scope it read").toBe(now.json.scope);
      expect(late.json.offToken, "late: off-token values (an unrendered shell flags its own colours)").toEqual([]);
      expect(late.json.usage, "late: usage (an unrendered shell reads almost none)").toBe(now.json.usage);
      expect(late.r.code, `late: exit code\n${late.r.out}`).toBe(now.r.code);
    }, 400_000);
  }

  test("a page that never renders anything is an error, not an audit of its shell", () => {
    const never = checkJson(page("never", "never"));
    console.log(`foundry-i9n: never: exit ${never.r.code}: ${never.r.out.trim().split("\n").slice(-2).join(" | ")}`);
    expect(never.r.code, `never: exit code\n${never.r.out}`).not.toBe(0);
    expect(never.json, "never: no audit report is printed").toBeNull();
    expect(never.r.out, "never: says nothing rendered").toMatch(/nothing rendered/i);
  }, 400_000);
});
