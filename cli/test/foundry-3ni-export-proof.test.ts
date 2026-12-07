// E10 (foundry-3ni) — export proof in a clean project.
// Codifies the acceptance spec § E10 (CODE PASS line + AC 1–5). The BROWSER PASS line (walk
// W-export) is e2e/specs/foundry-3ni-walk.spec.ts; "critic report PASS" is the critic's, not a test.
// Locked test: a wrong test is a question for the owner, not an edit.
//
// Network: npm registry, the shadcn CLI (pinned in e2e/helpers/scratch.ts), api.iconify.design.
// The scratch project is built by e2e/helpers/scratch.ts (CONTRACT.md § E10): a fresh Vite +
// Tailwind v4 project, no Foundry package, `foundry export`, every registry item installed with
// the shadcn CLI, the proof block mounted.
//
// 2026-10-04:
// - foundry-svb: driveCell (e2e/helpers/proof.ts) lets computed values settle (animations finished, then two equal reads)
//   before it compares. The setup hook's and each test's timeout are sized to the worst case measured on this host
//   (TIMEOUT below, with the measurement): a hang fails its own test instead of holding the run. The scratch servers are
//   stopped by process group (Scratch.stop, foundry-5uk) and their folders removed in afterAll, which bun runs after a
//   failed test or a failed setup too. A run that is killed (a timeout's SIGTERM, a SIGKILL) runs no handler under bun
//   test (measured), so a detached watchdog (e2e/helpers/scratch.ts `reaper`) holds the list of what the run
//   has made, folder by folder and process group by process group as each is created, and sweeps it when this process
//   is gone; the run's own cleanup clears the list first. A scratch server's first page load transforms the proof page's
//   ~850 components: more than Playwright's default 30 s under load, so each visit waits for the page to commit
//   and then up to 3 minutes for the proof page to be on it.
// - decision 17 (test 4): a library's own style tag (one the page did not import from the export: sonner's,
//   react-fast-marquee's, CodeMirror's) is allowed when none of its literal colours applies on the page: for each
//   declaration with a literal colour (custom properties aside, as before), no element its selector matches at rest
//   computes that colour for that property (pseudo-elements read on the element). Test 3's computed audit is the same
//   rule seen from the page (0 off-token). Still failing: a library tag whose colours DO apply, any tag not in the known
//   list unless it passes the same rule (it is named in the failure or, passing, in the log), and any literal colour in
//   the export's own stylesheets (index.css, design/*.css, the installed components).
// - The proof page audited is the default one (s.url). `?origin=all` (Origin UI's 510 particles on one page) is NOT
//   audited here: it costs about 8 minutes per preset (510 on one page took the audit to ~18 min), and the
//   particles' install is checked by test 1 (every registry:ui item's files, all 510 among them) and their look by the
//   Registries gallery specs (foundry-qwt, name by name, both panes, three presets). Default: NO.
//
// 2026-10-06, decision 24 (2026-10-05):
// - Test 4 no longer reads its own probe. It turns colours into the browser's computed form through a <span> it appends
//   to <body>; the span kept the last colour it was given as an inline style, and the inline-style scan at the end then
//   reported it as a hardcoded colour on the page (an earlier run, 2026-10-05: `neutral: … "span# style="color: rgba(0, 0, 0,
//   0.2);""`). The probe now clears its colour after each read, is skipped wherever the page's elements are read (a
//   library rule's matches), and is removed before the inline-style scan.
// - Test 5 runs HANDOFF.md's shadcn adds in one CLI start. HANDOFF.md says "Install every component from design/registry/
//   with the shadcn CLI, one line per component": 845 `npx shadcn@4.21.0 add ./design/registry/<item>.json` lines at this
//   batch (and one `npm install @iconify/react`). Run line by line that is 845 CLI starts, 7.0-9.0 s each (three lines
//   timed on a RawBlock scratch project at this batch), about an hour and fifty minutes: past this test's 30 minutes,
//   and the cause of a cut run (2026-10-05: test 5 was still running when the run's own 57-minute limit stopped
//   it). The shadcn CLI adds many items in one start (the harness's own install, scratch.ts, does), so the test runs one
//   `add` of every item HANDOFF's lines name, in their order, with the CLI version this suite pins; every other install
//   line (Iconify's) runs as written, in its place. What it checks is unchanged: the files installed by following
//   HANDOFF.md are the harness's.
// - Test 2 drives its cells from a child Node process with a hard deadline (e2e/helpers/child-page.ts), not from this
//   process. An earlier run (2026-10-05) timed test 2 out at 300 s; the same work on a freshly built RawBlock scratch,
//   driven from Node, took 18 s to show the page and 13 s for its 17 cells, every cell matching (2026-10-06, this batch).
//   A test that fails runs into Playwright's 30 s action timeouts and stops; one held to bun's 300 s limit has a call that
//   never returned: Playwright inside `bun test` wedging (foundry-kg8). In a child process the
//   page either answers or is killed at the deadline (4 minutes per preset; the test's limit is two of those plus room).
//   Tests 1 and 4 read their pages the same way: in this batch's first full run (2026-10-06 08:03) test 4's in-process
//   `chromium.launch` timed out at 180 s ("Connection terminated while reading from pipe", the browser exiting 0), so its
//   probe fix could not even be read; tests 1-4 now open no browser in this process (kg8's remedy, for E10).
// - Cleanup: afterAll gets 2 minutes (the first full run's took 8.9 s, past bun's 5 s hook default, and bun reported it as
//   a failed test), and test 5's second project is registered with the watchdog (a cut run had left one behind,
//   /tmp/foundry-handoff-*, 298 MB, removed at this batch).
// - Runs at this batch (HEAD e1da1b6): with every change above, 5/5 (2026-10-06 10:01-10:31; setup 1075 s, then 39, 37,
//   335, 27 and 233 s). Before: test 4 failed on the in-process launch (run 2), then once on a VoiceBox page that never
//   drew within 180 s in its child browser (run 3; read again at once it drew in 11 s and passed: foundry-i9n's notes).
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { buildScratch, forbiddenAttributes, reaper, scaffold, SHADCN, withoutBaseUiState, type Scratch } from "../../e2e/helpers/scratch.ts";
import { readInChild } from "../../e2e/helpers/child-page.ts";
import { PROOF_IDS, tokenFamily } from "../../e2e/helpers/proof.ts";
import { FIXTURE_CELLS } from "../../e2e/helpers/tables.ts";
import { foundry, sh } from "./helpers/cli.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
type P = (typeof PRESETS)[number];
const built: Partial<Record<P, Scratch>> = {};
const bundles: Partial<Record<P, any>> = {};
/**
 * Timeouts sized to what was measured on this host (2026-10-04, HEAD 0a6e90c, studio dev server up), about twice
 * the worst case: setup 1133 s idle and 1262 s with other builds running (369-436 s per preset: npm install, the shadcn
 * CLI over 847 items, vite); test 1 13-15 s; test 2 41 s (every fixture cell, with settle); test 3 231 s (three
 * `foundry check --states`); test 4 a few seconds per page (read outside the run, the run's own launch failed, see
 * below); test 5 not measured to its end (the run wedged before it, see below): bounded by its own install timeouts.
 * Measured, also: under `bun test` a Playwright launch can fail with "Failed to connect … ENOENT" while bun
 * creates the browser's stdio pipes, reported as an unhandled error between tests, after which the runner fired no
 * further per-test timeout and the run waited for good (the svb "HUNG"); the watchdog below still cleans up when such a
 * run is killed. Running the browser checks outside bun is the follow-up (foundry-kg8).
 */
const MIN = 60_000;
const TIMEOUT = { setup: 45 * MIN, test1: 15 * MIN, test2: 10 * MIN, test2PerPreset: 4 * MIN, childPage: 4 * MIN, test3: 10 * MIN, test4: 15 * MIN, test5: 30 * MIN };

/** Test 2's browser work, run in a child Node process (e2e/helpers/child-page.ts): load the page, drive every fixture cell. */
const PROOF_HELPERS = join(import.meta.dir, "..", "..", "e2e", "helpers", "proof.ts");
const TABLES_HELPERS = join(import.meta.dir, "..", "..", "e2e", "helpers", "tables.ts");
const DRIVE_CELLS = `async (page, { url, preset, proof, tables }) => {
  const { driveCell } = await import(proof);
  const { FIXTURE_CELLS } = await import(tables);
  await page.goto(url, { waitUntil: "commit", timeout: 120000 });
  await page.locator("#proof-button-primary").waitFor({ timeout: 180000 });
  const out = [];
  for (const cell of FIXTURE_CELLS[preset]) for (const m of await driveCell(page, cell)) out.push(m);
  return out;
}`;

/**
 * Test 4's read of the proof page, run in the page (it is serialized into the child browser, so it uses nothing from
 * this module): the page's stylesheet sources, hardcoded colours in the export's own stylesheets and inline styles, and
 * each library style tag with the literal colours of it that apply on the page (decision 17).
 */
const readStylesheets = () => {
    /** The export's own stylesheets: the project's index.css, design/*.css, Google Fonts, the installed components. */
    const OWN = /src\/index\.css|design\/(fonts|theme|tailwind)\.css|fonts\.googleapis\.com|src\/components\//;
    /** Libraries known to add a style tag of their own (decision 17 and its note): by what their rules name. */
    const KNOWN: [string, RegExp][] = [["sonner", /\[data-sonner-toaster\]/], ["react-fast-marquee", /\.rfm-marquee/], ["CodeMirror", /\.cm-editor|\.ͼ/]];
    const literal = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i;
    const literals = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\([^()]*\)|\b(?:white|black)\b/gi;
    // This test's own probe (decision 24): never read as part of the page; cleared after each read, removed before
    // the inline-style scan.
    const probe = document.createElement("span");
    document.body.appendChild(probe);
    /** A colour as the browser serializes a computed colour ("rgb(255, 255, 255)"). */
    const canon = (c: string) => {
      probe.style.color = "";
      probe.style.color = c;
      const out = probe.style.color ? getComputedStyle(probe).color : "";
      probe.style.color = "";
      return out;
    };
    const sources: string[] = [];
    const hard: string[] = [];
    const libraries: { lib: string; rules: number; literal: number; applies: string[] }[] = [];
    const own = (n: Element | null) => OWN.test(n?.getAttribute("data-vite-dev-id") ?? n?.getAttribute("href") ?? "");
    for (const n of Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))) {
      sources.push(n.getAttribute("data-vite-dev-id") ?? n.getAttribute("href") ?? "(inline <style>)");
    }
    /** Every style rule of a sheet, nested ones included. */
    const rulesOf = (rules: CSSRuleList): CSSStyleRule[] =>
      Array.from(rules).flatMap((r) => [...((r as CSSStyleRule).style ? [r as CSSStyleRule] : []), ...((r as CSSGroupingRule).cssRules ? rulesOf((r as CSSGroupingRule).cssRules) : [])]);
    for (const sh of Array.from(document.styleSheets)) {
      let rules: CSSStyleRule[] = [];
      try { rules = rulesOf(sh.cssRules); } catch { continue; } // cross-origin (Google Fonts)
      const node = sh.ownerNode as Element | null;
      if (own(node)) {
        for (const r of rules) for (let i = 0; i < r.style.length; i++) {
          const prop = r.style[i]!;
          if (prop.startsWith("--")) continue; // token declarations are the theme
          const v = r.style.getPropertyValue(prop);
          // a var() fallback is still a hardcoded colour if it is literal
          if (literal.test(v)) hard.push(`${r.selectorText} { ${prop}: ${v} }`);
        }
        continue;
      }
      // A library's own tag: allowed when none of its literal colours applies on the page (decision 17).
      const text = rules.map((r) => r.cssText).join("\n");
      const lib = KNOWN.find(([, re]) => re.test(text))?.[0] ?? `unknown library tag: ${text.slice(0, 160).replace(/\s+/g, " ")}`;
      const entry = { lib, rules: rules.length, literal: 0, applies: [] as string[] };
      for (const r of rules) for (let i = 0; i < r.style.length; i++) {
        const prop = r.style[i]!;
        if (prop.startsWith("--")) continue;
        const v = r.style.getPropertyValue(prop);
        const cols = (v.match(literals) ?? []).map(canon).filter(Boolean);
        if (!cols.length) continue;
        entry.literal++;
        const pseudo = /::?(before|after|placeholder|marker|selection|backdrop|first-line|first-letter)\b/i.exec(r.selectorText)?.[0] ?? null;
        let els: Element[] = [];
        try { els = Array.from(document.querySelectorAll(pseudo ? r.selectorText.replace(/::?(before|after|placeholder|marker|selection|backdrop|first-line|first-letter)\b/gi, "") : r.selectorText)).filter((e) => e !== probe).slice(0, 200); } catch { /* a selector the DOM API cannot run */ }
        for (const el of els) {
          const got = getComputedStyle(el, pseudo).getPropertyValue(prop);
          const hit = cols.find((c) => got.includes(c));
          if (hit) { entry.applies.push(`${r.selectorText} { ${prop}: ${v} } → ${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""} computes ${hit}`); break; }
        }
      }
      libraries.push(entry);
    }
    probe.remove(); // before the inline-style scan: the probe is not the page (decision 24)
    for (const el of Array.from(document.querySelectorAll("[style]"))) {
      const st = el.getAttribute("style") ?? "";
      if (literal.test(st.replace(/--[\w-]+\s*:[^;]+;?/g, ""))) hard.push(`${el.tagName.toLowerCase()}#${el.id} style="${st}"`);
    }
    return { sources, hard, libraries };
  };

/** Load a scratch page in the child browser, wait for its specimens, then run an in-page reader (a function's source). */
const READ_PAGE = `async (page, { url, wait, inPage }) => {
  await page.goto(url, { waitUntil: "commit", timeout: 120000 });
  for (const id of wait) await page.locator("#" + id).first().waitFor({ state: "attached", timeout: 180000 });
  return await page.evaluate("(" + inPage + ")()");
}`;

/** Test 1's reads of a scratch page in the child browser: Foundry attributes, variant leaks, fonts, the icon's class. */
const SCRATCH_HELPERS = join(import.meta.dir, "..", "..", "e2e", "helpers", "scratch.ts");
const READ_PROOF = `async (page, { url, ids, forbidden, preset, proof, scratch }) => {
  const P = await import(proof);
  const S = await import(scratch);
  await page.goto(url, { waitUntil: "commit", timeout: 120000 });
  for (const id of ids) await page.locator("#" + id).first().waitFor({ state: "attached", timeout: 180000 });
  const attributes = await P.forbiddenAttributesOnPage(page, forbidden);
  const leaks = await S.variantAttributeLeaks(page, preset);
  const h1 = await P.firstFontFamily(page, "proof-h1");
  const body = await P.firstFontFamily(page, "proof-body");
  await page.locator("#proof-icon").waitFor({ state: "visible", timeout: 30000 });
  const iconClass = (await page.locator("#proof-icon").getAttribute("class")) ?? "";
  return { attributes, leaks, h1, body, iconClass };
}`;

const registryItems = (s: Scratch) => {
  const reg = join(s.dir, "design", "registry");
  return readdirSync(reg)
    .filter((f) => f.endsWith(".json") && f !== "registry.json")
    .map((f) => JSON.parse(readFileSync(join(reg, f), "utf8")) as { name: string; type: string; files?: { path: string; target?: string }[] });
};

/** The watchdog that sweeps what this run made if the run is killed (see the header). */
const watch = reaper("3ni");

/** Stop every scratch server (its process group) and remove its folder. Safe to call twice. */
function cleanup() {
  for (const p of PRESETS) {
    const s = built[p];
    if (!s) continue;
    try { s.stop(); } catch { /* already gone */ }
    rmSync(s.dir, { recursive: true, force: true });
    delete built[p];
  }
  watch.done();
}

describe("[network] E10 export proof in a clean project", () => {
  beforeAll(async () => {
    for (const p of PRESETS) {
      const t0 = Date.now();
      built[p] = await buildScratch(p, { track: watch.track });
      bundles[p] = JSON.parse(readFileSync(built[p]!.bundleFile, "utf8"));
      console.log(`foundry-3ni: ${p} scratch built and served in ${Math.round((Date.now() - t0) / 1000)} s`);
    }
  }, TIMEOUT.setup);

  // Stopping three servers and removing three projects (~1 GB each with node_modules) takes longer than bun's 5 s hook
  // default (batch 8: 8.9 s in the first full run, reported as a failed test).
  afterAll(() => cleanup(), 2 * MIN);

  // Each test's time, for the timeouts above.
  let started = 0;
  beforeEach(() => { started = Date.now(); });
  afterEach(() => console.log(`foundry-3ni: test took ${Math.round((Date.now() - started) / 1000)} s`));

  test("1. each preset: clean project, every catalog component installed, fonts and icons are the bundle's, no Foundry attributes", () => {
    for (const p of PRESETS) {
      const s = built[p]!;
      const pkg = JSON.parse(readFileSync(join(s.dir, "package.json"), "utf8"));
      const deps = { ...pkg.dependencies, ...pkg.devDependencies };
      expect(Object.keys(deps).filter((d) => d.startsWith("@foundry/")), `${p}: Foundry in dependencies`).toEqual([]);
      expect(deps["@iconify/react"], `${p}: @iconify/react installed`).toBeDefined();

      // every registry:ui item's files landed in the project
      const srcFiles = sh(["find", join(s.dir, "src"), "-type", "f"]).stdout.split("\n").map((f) => basename(f));
      const ui = registryItems(s).filter((i) => i.type === "registry:ui");
      expect(ui.length, `${p}: registry:ui items`).toBeGreaterThan(0);
      const thirdParty = ui.filter((i) => /origin|kibo|tremor|assistant/i.test(JSON.stringify(i)));
      expect(thirdParty.length, `${p}: third-party items in the export`).toBeGreaterThan(0);
      for (const item of ui) for (const f of item.files ?? []) expect(srcFiles, `${p}: ${item.name} → ${f.path}`).toContain(basename(f.target ?? f.path));

      // In a child Node process with a hard deadline (batch 8, see the header): the same page, the same reads.
      // Base UI's own state attributes (data-disabled, data-checked, …) are exempt by name; the same
      // names carrying a Foundry variant value are not (foundry-hh3).
      const read = readInChild<{ attributes: string[]; leaks: string[]; h1: string; body: string; iconClass: string }>(
        READ_PROOF,
        { url: s.url, ids: PROOF_IDS, forbidden: withoutBaseUiState(forbiddenAttributes(p)), preset: p, proof: PROOF_HELPERS, scratch: SCRATCH_HELPERS },
        { timeoutMs: TIMEOUT.childPage },
      );
      expect(read.attributes, `${p}: Foundry/variant attributes on the page`).toEqual([]);
      expect(read.leaks, `${p}: variant values under Base UI state names`).toEqual([]);
      const b = bundles[p];
      expect(read.h1, `${p}: H1 font`).toBe(tokenFamily(b.tokens["font-heading"]));
      expect(read.body, `${p}: body font`).toBe(tokenFamily(b.tokens["font-body"]));
      const prefix = b.icons.library === "none" ? "lucide" : b.icons.library;
      expect(read.iconClass, `${p}: icon from api.iconify.design with prefix ${prefix}`).toContain(`iconify--${prefix}`);
    }
  }, TIMEOUT.test1);

  test("2. real hover / focus / active / disabled / selected match every fixture cell of the interaction tables", () => {
    // In a child Node process with a hard deadline per preset (batch 8, see the header): the same page, the same cells,
    // the same driveCell; a browser that stops answering is killed at the deadline and fails this test with its output.
    expect(FIXTURE_CELLS.rawblock.length + FIXTURE_CELLS.voicebox.length, "fixture cells").toBeGreaterThan(0);
    const mismatches: string[] = [];
    for (const p of ["rawblock", "voicebox"] as const) {
      const got = readInChild<string[]>(DRIVE_CELLS, { url: built[p]!.url, preset: p, proof: PROOF_HELPERS, tables: TABLES_HELPERS }, { timeoutMs: TIMEOUT.test2PerPreset });
      for (const m of got) mismatches.push(`${p} ${m}`);
    }
    expect(mismatches, "mismatches per family and cell").toEqual([]);
  }, TIMEOUT.test2);

  test("3. foundry check --url --states on the scratch page: zero off-token values, zero state mismatches", () => {
    for (const p of PRESETS) {
      const s = built[p]!;
      const r = foundry(["check", "--url", s.url, "--bundle", s.bundleFile, "--states", "--json"], { timeoutMs: 300_000 });
      expect(r.code, `${p}: exit code\n${r.out}`).toBe(0);
      const rep = JSON.parse(r.stdout);
      expect(rep.offToken, `${p}: off-token values`).toEqual([]);
      const wrong = (rep.states as any[]).filter((x) => x.expected !== x.actual);
      expect(wrong, `${p}: state mismatches`).toEqual([]);
    }
  }, TIMEOUT.test3);

  test("4. theme.css is the only stylesheet besides the registry items' own; zero hardcoded colours; a library's own style tag only when none of its literal colours applies (decision 17)", () => {
    for (const p of PRESETS) {
      // In a child Node process with a hard deadline (batch 8, see the header): the same page, the same in-page read.
      const found = readInChild<ReturnType<typeof readStylesheets>>(READ_PAGE, { url: built[p]!.url, wait: ["proof-button-primary"], inPage: readStylesheets.toString() }, { timeoutMs: TIMEOUT.childPage });
      // A library's own tag is a <style> it adds itself, or one Vite makes of a stylesheet it imports from node_modules.
      for (const src of found.sources.filter((x) => x !== "(inline <style>)" && !/\/node_modules\//.test(x))) {
        expect(
          /src\/index\.css|design\/(fonts|theme|tailwind)\.css|fonts\.googleapis\.com|src\/components\//.test(src),
          `${p}: unexpected stylesheet source ${src}`,
        ).toBe(true);
      }
      expect(found.hard, `${p}: hardcoded colours in the export's own stylesheets or inline styles`).toEqual([]);
      for (const l of found.libraries) console.log(`foundry-3ni: ${p}: ${l.lib}: ${l.rules} rules, ${l.literal} with a literal colour, ${l.applies.length} applying`);
      expect(found.libraries.filter((l) => l.applies.length).map((l) => `${l.lib}: ${l.applies.join("; ")}`), `${p}: library style tags whose literal colours apply on the page`).toEqual([]);
      const unknown = found.libraries.filter((l) => l.lib.startsWith("unknown"));
      if (unknown.length) console.warn(`foundry-3ni: ${p}: library style tags not in the known list (allowed: none of their literal colours applies):\n${unknown.map((u) => `  ${u.lib}`).join("\n")}`);
    }
  }, TIMEOUT.test4);

  test("5. HANDOFF.md alone is enough to reproduce steps 1–3 (scripted: paths, order, commands, re-install)", async () => {
    for (const p of PRESETS) {
      const s = built[p]!;
      const handoff = readFileSync(join(s.dir, "design", "HANDOFF.md"), "utf8");
      for (const path of ["design/DESIGN.md", "design/fonts.css", "design/theme.css", "design/tailwind.css", "design/tokens.json", "design/registry/", "design/LICENSES.md"]) {
        expect(handoff, `${p}: HANDOFF names ${path}`).toContain(path);
        expect(existsSync(join(s.dir, path)), `${p}: ${path} exists in the export`).toBe(true);
      }
      const at = (x: string) => handoff.indexOf(x);
      expect(at("fonts.css") >= 0 && at("fonts.css") < at("theme.css") && at("theme.css") < at("tailwind.css"), `${p}: import order fonts, theme, tailwind`).toBe(true);
      expect(handoff, `${p}: how dark is toggled`).toMatch(/\.dark|data-mode="dark"/);
      expect(handoff, `${p}: @iconify/react`).toContain("@iconify/react");
      expect(handoff, `${p}: the audit with its scope selector`).toMatch(/foundry check --url[^\n]*--scope/);
      expect(handoff.toLowerCase(), `${p}: verify in a browser`).toContain("browser");
      const adds = handoff.split("\n").filter((l) => /npx (-y )?shadcn(@[\w.-]+)? add /.test(l));
      expect(adds.length, `${p}: install lines`).toBeGreaterThan(0);
      for (const line of adds) {
        for (const ref of line.match(/design\/registry\/[\w.-]+\.json/g) ?? []) expect(existsSync(join(s.dir, ref)), `${p}: ${ref}`).toBe(true);
      }
    }

    // Re-run the install exactly as HANDOFF.md says, in a second fresh project (RawBlock), and get
    // the same installed files as the harness did.
    const s = built.rawblock!;
    const dir = mkdtempSync(join(tmpdir(), "foundry-handoff-"));
    watch.track({ dir }); // a killed run leaves no second project behind either (batch 8)
    try {
      scaffold(dir);
      cpSync(join(s.dir, "design"), join(dir, "design"), { recursive: true });
      expect(sh(["npm", "install", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: dir, timeoutMs: 600_000 }).code).toBe(0);
      const handoff = readFileSync(join(dir, "design", "HANDOFF.md"), "utf8");
      const lines = handoff.split("\n").map((l) => l.replace(/^[\s$>`]+|`+$/g, "").trim()).filter((l) => /^(npx (-y )?shadcn|npm (i|install)|bun add|pnpm add)\b/.test(l));
      // HANDOFF.md installs one component per line (batch 8, decision 24): its shadcn lines run as ONE add of every item
      // they name, in HANDOFF's order (see the header); every other install line runs as written, in its place.
      const ADD = /\bnpx (-y )?shadcn(@[\w.-]+)? add\b/;
      const adds = lines.filter((l) => ADD.test(l));
      const items = adds.flatMap((l) => l.split(ADD).pop()!.trim().split(/\s+/).filter((a) => a && !a.startsWith("-")));
      expect(adds.length, "HANDOFF's shadcn add lines").toBeGreaterThan(0);
      expect(items.length, "the items HANDOFF's add lines name").toBeGreaterThanOrEqual(adds.length);
      console.log(`foundry-3ni: HANDOFF.md: ${adds.length} shadcn add lines naming ${items.length} items, ${lines.length - adds.length} other install lines`);
      let added = false;
      for (const l of lines) {
        if (ADD.test(l)) {
          if (added) continue;
          added = true;
          const cmd = `npx -y ${SHADCN} add --yes --overwrite ${items.join(" ")}`;
          const r = sh(["bash", "-lc", cmd], { cwd: dir, timeoutMs: 900_000 });
          expect(r.code, `HANDOFF's shadcn adds failed (one add of ${items.length} items)\n${r.out.slice(-2000)}`).toBe(0);
          continue;
        }
        const r = sh(["bash", "-lc", l], { cwd: dir, timeoutMs: 600_000 });
        expect(r.code, `HANDOFF command failed: ${l}\n${r.out.slice(-2000)}`).toBe(0);
      }
      // the proof block is the harness's page, not a catalog component: HANDOFF does not install it
      const want = sh(["find", join(s.dir, "src", "components"), "-type", "f"]).stdout.split("\n").filter(Boolean).map((f) => f.slice(s.dir.length)).filter((f) => !/foundry-proof\./.test(f));
      const got = sh(["find", join(dir, "src", "components"), "-type", "f"]).stdout.split("\n").filter(Boolean).map((f) => f.slice(dir.length)).filter((f) => !/foundry-proof\./.test(f));
      expect(got.sort(), "files installed by following HANDOFF.md").toEqual(want.sort());
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, TIMEOUT.test5);
});
