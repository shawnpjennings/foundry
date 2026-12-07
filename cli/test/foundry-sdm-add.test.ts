// E9 (foundry-sdm) — `foundry add <registry item URL or name>`.
// Codifies the acceptance spec § E9 (CODE PASS line + AC 1–6).
// Locked test: a wrong test is a question for the owner, not an edit.
// 2026-09-29: AC 3's location and AC 6 added.
//
// Network: the shadcn CLI and npm. (At first also the Kibo UI registry, for @kibo-ui/kanban.)
// Never touches the real repo: every run adds into a throwaway copy of the checkout
// (`git ls-files -co --exclude-standard`, copied to a temp dir and committed there so it is a
// checkout like the real one) via `--root <copy>` (CONTRACT.md § CLI). The local items are served
// by this test with Bun.serve from a child process (foundry-v7a, as foundry-5c4 did
// for E8): the CLI runs through Bun.spawnSync, which blocks this process's event loop, so an
// in-process server could never answer it. The items: a registry:ui item whose component
// hard-codes #ff0000 (fails the discipline check), one with only the named colour rebeccapurple (a single literal colour, so
// `--patch` must convert it — I-31), one with a painted three-stop linear-gradient (its stops take chart-1, chart-2,
// chart-3 in order — AC 6, decision 29), one with that named colour plus two values that are not a single colour (a
// color-mix() over a literal and a colour inside an inline SVG data-URI string, so `--patch` cannot patch them — AC 6),
// and a URL that answers 404 (cannot be installed).
//
// The kitchen-sink Registries entry (AC 3) is checked here through the report's `sink:` line, which
// names the group's test id `foundry-reg-<source>` (CONTRACT.md § CLI); the section's
// rendering belongs to K4's browser spec.
//
// 2026-10-04, decision 19: the "not yet installed" example is no longer
// @kibo-ui/kanban (under the whole-set rule kanban is in the catalog, so this test could never pass with a complete
// Kibo install). It is a local fixture registry item, fixtures/registry/e9-sample-card.json, in no install set (a test
// below checks its name against every snapshot and the catalog), served by this test's item server. AC 1, 3 and 5 add
// it as `@kibo-ui/e9-sample-card`: the throwaway copy's packages/catalog/components.json maps the `@kibo-ui`
// namespace to the item server ("registries", the shadcn CLI's own mechanism), so the address is a Kibo UI one and AC
// 3's location rule ("a source K4 already shows keeps its group: @kibo-ui/* → foundry-reg-kibo") is still checked,
// without depending on any library's catalogue or network. The server answers the item at its plain and its base-vega
// style address.
//
// 2026-10-10: decision 29 (2026-10-10): "a painted gradient's
// color stops map onto chart-1…chart-5 in order … color-mix() and colors inside SVG/data-URI strings stay unpatchable."
// ACCEPTANCE § E9 AC 6 now reads: "With --patch, a painted gradient's color stops map onto chart-1…chart-5 in order
// (decision 29, 2026-10-10). If any flagged value still cannot be patched — color-mix(), a color inside an inline
// SVG or data-URI string — the command exits non-zero, reverts the install (nothing half-added), and lists each
// unpatched value with file and line." (and CONTRACT.md § CLI's add row said "the tests check a linear-gradient"). Test
// 6's failing example was that linear-gradient, which now patches, so test 6 went red on HEAD 2af8dbb as decision 29
// expected. Its unpatchable item (t0-mixed) now carries, beside the named colour, `color-mix(in oklab, #ff0000 40%,
// transparent)` (line 6) and an inline SVG data URI whose rect is filled `#0000ff` (line 7); the run must exit
// non-zero, leave packages/catalog and docs/registries.md byte-identical, and list both, each with file and line.
// The rest of test 6 is kept (a named colour patches), and one check is added for AC 6's first sentence: a painted
// three-stop gradient (t0-gradient) installs with --patch, its stops chart-1, chart-2, chart-3 in order, no literal left.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative } from "node:path";
import { foundry, sh, tmp } from "./helpers/cli.ts";

/** The repo root (cli/test → ../..). */
const root = join(import.meta.dir, "..", "..");

const NET = 600_000;
const temps: string[] = [];
let server: { port: number; stop: () => void };

const REDBOX_SOURCE = [
  `export function T0Redbox({ children }: { children?: unknown }) {`,
  `  return <div style={{ background: "#ff0000" }}>{children as any}</div>;`,
  `}`,
  ``,
].join("\n");

const REDBOX_ITEM = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "t0-redbox",
  type: "registry:ui",
  title: "T0 Redbox",
  description: "A T0 test item with one hard-coded colour.",
  dependencies: [],
  registryDependencies: [],
  files: [{ path: "registry/ui/t0-redbox.tsx", type: "registry:ui", content: REDBOX_SOURCE }],
};

const NAMED_SOURCE = [
  `export function T0Named({ children }: { children?: unknown }) {`,
  `  return <div style={{ borderColor: "rebeccapurple" }}>{children as any}</div>;`,
  `}`,
  ``,
].join("\n");

const NAMED_ITEM = {
  ...REDBOX_ITEM,
  name: "t0-named",
  title: "T0 Named",
  description: "A T0 test item with one named colour, which --patch converts.",
  files: [{ path: "registry/ui/t0-named.tsx", type: "registry:ui", content: NAMED_SOURCE }],
};

const GRADIENT_SOURCE = [
  `export function T0Gradient({ children }: { children?: unknown }) {`,
  `  return <div style={{ backgroundImage: "linear-gradient(90deg, #ff0000, #00ff00 50%, #0000ff)" }}>{children as any}</div>;`,
  `}`,
  ``,
].join("\n");

const GRADIENT_ITEM = {
  ...REDBOX_ITEM,
  name: "t0-gradient",
  title: "T0 Gradient",
  description: "A T0 test item with a painted three-stop gradient, whose stops --patch maps onto chart-1… in order (AC 6, decision 29).",
  files: [{ path: "registry/ui/t0-gradient.tsx", type: "registry:ui", content: GRADIENT_SOURCE }],
};

// Line 1: a colour inside an inline SVG string (its own <style> rule), shown as a data URI; line 8: a color-mix() over a
// literal. Neither is a single colour. (A colour inside a style value's url(…) is not used: the discipline check never
// reads inside url(), so it is not a flagged value.)
const MIXED_SOURCE = [
  `const MARK = "<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><style>rect { fill: #0000ff; }</style><rect width='8' height='8'/></svg>";`,
  ``,
  `export function T0Mixed({ children }: { children?: unknown }) {`,
  `  return (`,
  `    <div`,
  `      style={{`,
  `        borderColor: "rebeccapurple",`,
  `        backgroundColor: "color-mix(in oklab, #ff0000 40%, transparent)",`,
  `      }}`,
  `    >`,
  `      <img alt="" src={\`data:image/svg+xml;utf8,\${encodeURIComponent(MARK)}\`} />`,
  `      {children as any}`,
  `    </div>`,
  `  );`,
  `}`,
  ``,
].join("\n");

const MIXED_ITEM = {
  ...REDBOX_ITEM,
  name: "t0-mixed",
  title: "T0 Mixed",
  description: "A T0 test item with a patchable named colour, a color-mix() and an inline-SVG colour the patch cannot map (AC 6, I-31, decision 29).",
  files: [{ path: "registry/ui/t0-mixed.tsx", type: "registry:ui", content: MIXED_SOURCE }],
};

/** The local fixture registry item (decision 19): fixtures/registry/e9-sample-card.json. */
const FIXTURE = JSON.parse(readFileSync(join(import.meta.dir, "..", "..", "fixtures", "registry", "e9-sample-card.json"), "utf8")) as { name: string };
const FIXTURE_NAME = FIXTURE.name;
/** The address the shared install uses: a Kibo UI namespace, resolved to the item server in the copy (see the header). */
const FIXTURE_ADDRESS = `@kibo-ui/${FIXTURE_NAME}`;

/** The Registries groups that exist before any add (CONTRACT.md § Studio, K4). */
const K4_GROUPS = ["origin", "kibo", "tremor", "assistant"];
/** Every `foundry-reg-<source>` group id named on a `sink:` value (never the per-item `foundry-reg-item`). */
const sinkGroups = (sink: string) =>
  [...new Set([...sink.matchAll(/foundry-reg-([a-z0-9][a-z0-9-]*)/gi)].map((m) => m[1]!.toLowerCase()))].filter((g) => g !== "item");

/** Serves the items at `/r/<name>.json` from a child process; prints its port first. */
const SERVE = `const items = JSON.parse(process.env.SDM_ITEMS);
const s = Bun.serve({ port: 0, fetch(req) {
  const p = new URL(req.url).pathname;
  return p in items ? Response.json(items[p]) : new Response("not found", { status: 404 });
} });
console.log(s.port);`;

beforeAll(async () => {
  const items = {
    "/r/t0-redbox.json": REDBOX_ITEM, "/r/t0-named.json": NAMED_ITEM, "/r/t0-mixed.json": MIXED_ITEM, "/r/t0-gradient.json": GRADIENT_ITEM,
    [`/r/${FIXTURE_NAME}.json`]: FIXTURE, [`/r/styles/base-vega/${FIXTURE_NAME}.json`]: FIXTURE,
  };
  const child = Bun.spawn(["bun", "-e", SERVE], { env: { ...process.env, SDM_ITEMS: JSON.stringify(items) }, stdout: "pipe", stderr: "inherit" });
  const reader = child.stdout.getReader();
  let first = "";
  while (!first.includes("\n")) {
    const { value, done } = await reader.read();
    if (done) throw new Error(`item server exited before printing its port: ${first}`);
    first += new TextDecoder().decode(value);
  }
  reader.releaseLock();
  server = { port: Number(first.trim()), stop: () => child.kill() };
}, 90_000);

afterAll(() => {
  server?.stop();
  for (const d of temps) rmSync(d, { recursive: true, force: true });
});

const redboxUrl = () => `http://localhost:${server.port}/r/t0-redbox.json`;
const namedUrl = () => `http://localhost:${server.port}/r/t0-named.json`;
const mixedUrl = () => `http://localhost:${server.port}/r/t0-mixed.json`;
const gradientUrl = () => `http://localhost:${server.port}/r/t0-gradient.json`;
/** The redbox item by IP, so its hostname has dots: its group is foundry-reg-127-0-0-1. */
const redboxIpUrl = () => `http://127.0.0.1:${server.port}/r/t0-redbox.json`;
const missingUrl = () => `http://localhost:${server.port}/r/t0-does-not-exist.json`;

/** A throwaway copy of the checkout: tracked + untracked-not-ignored files, committed in a fresh git repo. */
const copyRepo = (label: string) => {
  const dest = tmp(`sdm-${label}`);
  temps.push(dest);
  const ls = Bun.spawnSync(["git", "ls-files", "-co", "--exclude-standard", "-z"], { cwd: root, stdout: "pipe" });
  const files = ls.stdout.toString().split("\0").filter(Boolean);
  for (const f of files) {
    const src = join(root, f);
    if (!existsSync(src) || !statSync(src).isFile()) continue;
    mkdirSync(dirname(join(dest, f)), { recursive: true });
    copyFileSync(src, join(dest, f));
  }
  const git = (...a: string[]) => sh(["git", "-c", "core.hooksPath=/dev/null", "-c", "user.name=T0", "-c", "user.email=t0-throwaway", ...a], { cwd: dest });
  git("init", "-q");
  git("add", "-A");
  git("commit", "-q", "-m", "T0 throwaway copy");
  return dest;
};

const walk = (dir: string, skip = new Set(["node_modules", ".git"])): string[] =>
  !existsSync(dir)
    ? []
    : readdirSync(dir).flatMap((n) => {
        if (skip.has(n)) return [];
        const p = join(dir, n);
        return statSync(p).isDirectory() ? walk(p, skip) : [p];
      });

/** path → sha256 for packages/catalog (minus node_modules) and docs/registries.md. */
const snapshot = (copy: string) => {
  const snap: Record<string, string> = {};
  const files = [...walk(join(copy, "packages", "catalog")), join(copy, "docs", "registries.md")];
  for (const f of files)
    if (existsSync(f)) snap[relative(copy, f)] = createHash("sha256").update(readFileSync(f)).digest("hex");
  return snap;
};

const add = (args: string[], copy: string) => foundry(["add", ...args, "--root", copy], { timeoutMs: NET });

/** The report block: the five `installed:` … `sink:` lines, contiguous. Returns key → value, or null. */
const reportBlock = (out: string) => {
  const keys = ["installed", "flavor", "flagged", "manifest", "sink"];
  const lines = out.split("\n").map((l) => l.trim());
  for (let i = 0; i + keys.length <= lines.length; i++) {
    const win = lines.slice(i, i + keys.length);
    const found: Record<string, string> = {};
    for (const l of win) {
      const m = /^(installed|flavor|flagged|manifest|sink):\s*(.*)$/.exec(l);
      if (m) found[m[1]] = m[2];
    }
    if (keys.every((k) => k in found)) return found;
  }
  return null;
};

/** Files under the copy's packages/catalog (minus node_modules) whose path contains `needle`. */
const catalogFiles = (copy: string, needle: string) =>
  walk(join(copy, "packages", "catalog")).filter((f) => relative(copy, f).toLowerCase().includes(needle));

/** Map `@kibo-ui` to this test's item server in the copy's packages/catalog/components.json, and commit it there. */
const withFixtureRegistry = (copy: string) => {
  const file = join(copy, "packages", "catalog", "components.json");
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.registries = { ...(config.registries ?? {}), "@kibo-ui": `http://localhost:${server.port}/r/{name}.json` };
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  sh(["git", "-c", "core.hooksPath=/dev/null", "-c", "user.name=T0", "-c", "user.email=t0-throwaway", "commit", "-qam", "fixture registry"], { cwd: copy });
  return copy;
};

// One install of the fixture item (decision 19), shared by AC 1, 3 and 5.
let fixture: { copy: string; r: ReturnType<typeof foundry> } | undefined;
const addFixture = () => {
  if (!fixture) {
    const copy = withFixtureRegistry(copyRepo("fixture"));
    fixture = { copy, r: add([FIXTURE_ADDRESS], copy) };
  }
  return fixture;
};

describe("[network] E9 foundry add", () => {
  test("the fixture item is in no install set: its name is in no registry snapshot and not in the catalog (decision 19)", () => {
    const snaps = join(root, "packages", "catalog", "registries");
    const lists = ["shadcn/items-2026-10-02.txt", "coss/ui-2026-10-02.txt", "coss/particles-2026-10-02.txt", "kibo/items-2026-10-02.txt", "tremor/components-ca4d588.txt", "assistant-ui/chosen-elements-2026-10-02.txt", "assistant-ui/items-2026-10-02.txt"];
    for (const l of lists) {
      const names = readFileSync(join(snaps, l), "utf8").split("\n").map((x) => x.split("\t")[0]!.trim().toLowerCase()).filter(Boolean);
      expect(names, l).not.toContain(FIXTURE_NAME);
    }
    expect(readFileSync(join(root, "packages", "catalog", "src", "catalog.ts"), "utf8")).not.toContain(`"${FIXTURE_NAME}"`);
    expect(readFileSync(join(root, "packages", "catalog", "src", "added.json"), "utf8")).not.toContain(FIXTURE_NAME);
  });

  test("1. foundry add @kibo-ui/<fixture item> installs into packages/catalog via the shadcn CLI and reports its flavor", () => {
    const { copy, r } = addFixture();
    expect(r.code, `foundry add ${FIXTURE_ADDRESS}:\n${r.out}`).toBe(0);
    expect(catalogFiles(copy, FIXTURE_NAME).length, `${FIXTURE_NAME} files under packages/catalog`).toBeGreaterThan(0);
    const block = reportBlock(r.stdout);
    expect(block, r.stdout).not.toBeNull();
    expect(block!.flavor.length, "flavor reported").toBeGreaterThan(0);
  }, NET);

  test("2. runs the discipline check on the new item and prints every flagged value with file and line; --patch applies hex → role", () => {
    // Without --patch: flagged with file and line.
    const plain = copyRepo("redbox-plain");
    const r = add([redboxUrl()], plain);
    expect(r.out, `foundry add <redbox url>:\n${r.out}`).toMatch(/t0-redbox[^\s:]*:\d+\s+[^\n]*#ff0000/i);

    // With --patch: the hex becomes a role and the item installs.
    const patched = copyRepo("redbox-patch");
    const p = add([redboxUrl(), "--patch"], patched);
    expect(p.code, `foundry add <redbox url> --patch:\n${p.out}`).toBe(0);
    const installed = catalogFiles(patched, "t0-redbox").filter((f) => /\.(tsx|jsx|ts|js|css)$/.test(f));
    expect(installed.length, "installed t0-redbox source under packages/catalog").toBeGreaterThan(0);
    const src = installed.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(src.toLowerCase()).not.toContain("#ff0000");
    expect(src).toContain("var(--");
  }, NET);

  test("3. appends a docs/registries.md row (item, registry, flavor, license, patch summary, date) and a Registries-section entry", () => {
    const { copy, r } = addFixture();
    expect(r.code, `foundry add ${FIXTURE_ADDRESS}:\n${r.out}`).toBe(0);
    const manifestFile = join(copy, "docs", "registries.md");
    expect(existsSync(manifestFile), "docs/registries.md").toBe(true);
    const row = readFileSync(manifestFile, "utf8")
      .split("\n")
      .find((l) => l.trim().startsWith("|") && l.toLowerCase().includes(FIXTURE_NAME));
    expect(row, `a table row naming ${FIXTURE_NAME}`).toBeDefined();
    expect(row!).toMatch(/kibo/i);
    expect(row!).toMatch(/\d{4}-\d{2}-\d{2}/);
    // item | registry | flavor | license | patch summary | date → at least six cells.
    expect(row!.split("|").slice(1, -1).length).toBeGreaterThanOrEqual(6);
    const block = reportBlock(r.stdout);
    expect(block, r.stdout).not.toBeNull();
    expect(block!.sink.length, "sink location reported").toBeGreaterThan(0);
  }, NET);

  test("3. (location) the Registries entry lands under its source's group: Kibo UI keeps foundry-reg-kibo; a raw URL goes in its hostname's group, dots as dashes", () => {
    const { r } = addFixture();
    expect(r.code, `foundry add ${FIXTURE_ADDRESS}:\n${r.out}`).toBe(0);
    const block = reportBlock(r.stdout);
    expect(block, r.stdout).not.toBeNull();
    expect(sinkGroups(block!.sink), `sink: ${block!.sink}`).toEqual(["kibo"]);

    // A raw URL from a host K4 does not show: 127.0.0.1 → foundry-reg-127-0-0-1.
    const copy = copyRepo("new-source");
    const n = add([redboxIpUrl(), "--patch"], copy);
    expect(n.code, `foundry add <redbox url by IP> --patch:\n${n.out}`).toBe(0);
    const nb = reportBlock(n.stdout);
    expect(nb, n.stdout).not.toBeNull();
    expect(sinkGroups(nb!.sink), `sink: ${nb!.sink}`).toEqual(["127-0-0-1"]);
    for (const g of K4_GROUPS) expect(sinkGroups(nb!.sink), `sink: ${nb!.sink}`).not.toContain(g);
  }, NET);

  test("4. exits non-zero when the item cannot be installed or fails discipline without --patch, and leaves nothing half-added", () => {
    const copy = copyRepo("fail");
    const before = snapshot(copy);

    const missing = add([missingUrl()], copy);
    expect(missing.code, `foundry add <404 url>:\n${missing.out}`).not.toBe(0);
    expect(snapshot(copy), "after a 404 install").toEqual(before);

    const dirty = add([redboxUrl()], copy);
    expect(dirty.out, `foundry add <redbox url>:\n${dirty.out}`).toMatch(/t0-redbox[^\s:]*:\d+\s+[^\n]*#ff0000/i);
    expect(dirty.code).not.toBe(0);
    expect(snapshot(copy), "after a discipline failure without --patch").toEqual(before);

    // Control: the same copy does change when an add succeeds, so "unchanged" above is not vacuous.
    const ok = add([redboxUrl(), "--patch"], copy);
    expect(ok.code, `foundry add <redbox url> --patch:\n${ok.out}`).toBe(0);
    expect(snapshot(copy)).not.toEqual(before);
  }, NET);

  test("5. reports in one block: installed path, flavor, flagged count, manifest row, sink location", () => {
    const { copy, r } = addFixture();
    expect(r.code, `foundry add ${FIXTURE_ADDRESS}:\n${r.out}`).toBe(0);
    const block = reportBlock(r.stdout);
    expect(block, `no contiguous installed:/flavor:/flagged:/manifest:/sink: block in:\n${r.stdout}`).not.toBeNull();
    // The installed path (or the first of several, comma- or space-separated) exists in the copy.
    const paths = block!.installed.split(/[,\s]+/).filter(Boolean);
    expect(paths.some((p) => existsSync(isAbsolute(p) ? p : join(copy, p))), `installed: ${block!.installed}`).toBe(true);
    expect(block!.flavor.trim().length).toBeGreaterThan(0);
    expect(block!.flagged).toMatch(/\d+/);
    expect(block!.manifest.toLowerCase()).toContain(FIXTURE_NAME);
    expect(block!.sink.trim().length).toBeGreaterThan(0);
  }, NET);

  test("6. with --patch, a value that is not a single colour (color-mix(), a colour inside an inline SVG / data-URI string) exits non-zero, reverts the install and lists each with file and line; a named colour patches; a painted gradient's stops take chart-1… in order (decision 29)", () => {
    // A named colour is a single literal colour: --patch converts it and the item installs.
    const named = copyRepo("named");
    const n = add([namedUrl(), "--patch"], named);
    expect(n.code, `foundry add <named url> --patch:\n${n.out}`).toBe(0);
    const installed = catalogFiles(named, "t0-named").filter((f) => /\.(tsx|jsx|ts|js|css)$/.test(f));
    expect(installed.length, "installed t0-named source under packages/catalog").toBeGreaterThan(0);
    const src = installed.map((f) => readFileSync(f, "utf8")).join("\n");
    expect(src.toLowerCase()).not.toContain("rebeccapurple");
    expect(src).toContain("var(--");

    // A painted gradient (decision 29): its stops map onto chart-1, chart-2, chart-3 in order and the item installs.
    const painted = copyRepo("gradient");
    const g = add([gradientUrl(), "--patch"], painted);
    expect(g.code, `foundry add <gradient url> --patch:\n${g.out}`).toBe(0);
    const gFiles = catalogFiles(painted, "t0-gradient").filter((f) => /\.(tsx|jsx|ts|js|css)$/.test(f));
    expect(gFiles.length, "installed t0-gradient source under packages/catalog").toBeGreaterThan(0);
    const gSrc = gFiles.map((f) => readFileSync(f, "utf8")).join("\n");
    for (const lit of ["#ff0000", "#00ff00", "#0000ff"]) expect(gSrc.toLowerCase(), `the gradient stop ${lit} is patched`).not.toContain(lit);
    expect(gSrc, "the gradient's stops, in order: chart-1, chart-2, chart-3").toMatch(/linear-gradient\([^\n]*var\(--chart-1\)[^\n]*var\(--chart-2\)[^\n]*var\(--chart-3\)/);

    // color-mix() over a literal and a colour inside an inline SVG data URI are not a single colour: the whole add
    // fails and nothing is left, not even the named colour it could have patched. Each is listed with file and line.
    const copy = copyRepo("unpatchable");
    const before = snapshot(copy);
    const r = add([mixedUrl(), "--patch"], copy);
    expect(r.code, `foundry add <mixed url> --patch:\n${r.out}`).not.toBe(0);
    const mix = /t0-mixed[^\s:]*:(\d+)\s+[^\n]*(color-mix|#ff0000)/i.exec(r.out);
    const svg = /t0-mixed[^\s:]*:(\d+)\s+[^\n]*(#0000ff|data:image|<svg)/i.exec(r.out);
    expect(mix, `the unpatched color-mix(), with file and line:\n${r.out}`).not.toBeNull();
    expect(svg, `the unpatched inline-SVG colour, with file and line:\n${r.out}`).not.toBeNull();
    expect(mix![1], "color-mix() and the SVG colour are listed on their own lines").not.toBe(svg![1]);
    console.log(`E9 test 6: unpatched, listed: "${mix![0].trim()}" and "${svg![0].trim()}"`);
    expect(snapshot(copy), "after an --patch run that could not patch everything").toEqual(before);
    expect(catalogFiles(copy, "t0-mixed"), "t0-mixed files under packages/catalog").toEqual([]);
  }, NET);
});
