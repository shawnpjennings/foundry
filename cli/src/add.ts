// foundry add <item | url> [--patch] [--root <dir>] — E9 (foundry-sdm), ACCEPTANCE § E9, CONTRACT § CLI.
//
// Installs one shadcn registry item into a Foundry checkout's packages/catalog with the shadcn CLI, checks it
// against the catalog's token discipline, and records it: a docs/registries.md row, a catalog entry (so the
// registry export, E7, ships it) and a kitchen-sink entry under its source's group — the last two are
// packages/catalog/src/added.json, which @foundry/catalog reads. Nothing is left half-added: every file the run
// touched is put back byte for byte when any step fails.
//
// The steps, in order:
//   1. Resolve the address (`@name/item`, a registry item URL, a local item file; a bare name is `@shadcn/<name>`)
//      and fetch the item before touching anything. A registry that publishes the checkout's style
//      (components.json `style`, base-vega: Base UI) is asked for that flavor first (`…/styles/<style>/<name>.json`,
//      the assistant-ui pattern, or a directory URL with `{style}`); the flavor it got is reported. An item Foundry
//      ships a named port of (decision 28: its upstream is Radix and its registry publishes no Base UI style) is
//      installed from that port instead, packages/catalog/registries/<source>/ports/<name>.json (built from the
//      catalog's ported files by registries/build-ports.ts); the report says so.
//   2. Install with the shadcn CLI from packages/catalog. J12: the `ui` alias points at a side folder for the run,
//      so the item's shadcn-core dependencies (card, button…) never overwrite the catalog's adapted core files;
//      afterwards each lands on the catalog's own core file if there is one, or becomes a new core file. The
//      item's own `registry:ui` files move to its source's folder (components/<folder>/), and so do the primitives
//      of its own source that it depends on (`@coss/button` → components/origin/button.tsx, the catalog's copy when
//      it has one): a source's primitives are never mapped onto shadcn core (foundry-cv8). A source's
//      `registry:block` / `registry:component` file that the CLI puts at the components root moves to the source's
//      folder too (`@coss/p-button-1` → components/origin/particles/). The CLI's CSS changes go to a scratch copy
//      of the stylesheet and are reported, not applied. Any pre-existing file the CLI changed anyway (other than
//      package.json's dependencies) is restored. An item whose files are all in place already (an earlier add
//      installed it, or brought it as another item's dependency) is reported "already installed" and nothing
//      changes (exit 0, foundry-9eg).
//   3. The token-discipline script (scripts/discipline.ts, the one next to this CLI) on the installed files. Every
//      finding is printed `<file>:<line> <value>`. Without --patch, a finding fails the add. With --patch every
//      single literal colour (hex, rgb/rgba, hsl/hsla, oklch, named, a Tailwind palette utility) becomes the
//      nearest role (OKLab distance to the Neutral preset's light roles: surfaces, text, brand, lines, status);
//      the stops of a painted gradient take the chart roles in order, chart-1 … chart-5 and round again, each at its
//      stop's alpha (decision 29, 2026-10-10: what the catalog's hand-adapted elements-image-generation does);
//      the stops of a mask gradient become currentColor at the stop's alpha (a mask reads alpha only, so the look
//      is the same); a palette class naming a shade Tailwind does not have (`text-gray-30`) is dropped, since it
//      paints nothing. A value that is not a single colour (color-mix() over a literal, url()/data-URI, a colour
//      inside an inline SVG string, a colour computed at run time in a template) cannot be patched and fails the
//      add, listed with file, line and why (decision 29, foundry-o3f).
//   4. The catalog entry (added.json), the manifest row, the registry sources (sources.gen.ts, so E7 exports it)
//      and a check that the registry export compiles the new item.
//   5. The report block: installed · flavor · flagged · manifest · sink (five lines, in that order).
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import * as engine from "@foundry/engine";
import { collectSources, currentVendored, render as renderSources } from "../../packages/engine/src/registry/gen-sources.ts";

/** This CLI's own checkout: its shadcn binary, discipline script and Tailwind palette are used for any --root. */
const CLI_REPO = join(import.meta.dir, "..", "..");
const SIDE = "_foundry-add-ui";
const SCRATCH_CSS = "_foundry-add.css";
const DIRECTORY_URL = "https://ui.shadcn.com/r/registries.json";
const SHADCN_TEMPLATE = "https://ui.shadcn.com/r/styles/{style}/{name}.json";

export class AddFailure extends Error {}

/** One entry of packages/catalog/src/added.json (@foundry/catalog's AddedItem). */
interface AddedItemJson {
  name: string;
  family: string;
  source: string;
  license: string;
  path: string;
  item: string;
  group: string;
  groupTitle: string;
  registry: string;
  flavor: string;
  patch: string;
  files: string[];
  date: string;
}

export interface AddOptions {
  item: string;
  patch: boolean;
  /** The Foundry checkout to add into. */
  root: string;
  out: (s?: string) => void;
  err: (s?: string) => void;
}

// ---------------------------------------------------------------------------------------------------------------
// sources and groups
// ---------------------------------------------------------------------------------------------------------------

type Address =
  | { kind: "ns"; raw: string; ns: string; name: string }
  | { kind: "url"; raw: string; url: string; host: string; name: string }
  | { kind: "file"; raw: string; path: string; name: string };

interface Source {
  /** The kitchen sink's group: foundry-reg-<group>. */
  group: string;
  title: string;
  /** docs/registries.md's registry column and the group's source line. */
  registry: string;
  /** Folder under src/components for the item's own ui files. */
  folder: string;
  /** CatalogEntry.source. */
  catalogSource: string;
  license?: string;
}

/** The sources K4 shows, which keep their groups (CONTRACT § Studio → Registries). */
const K4: (Source & { namespaces: string[]; hosts: string[] })[] = [
  { group: "origin", title: "Origin UI", registry: "Origin UI (coss ui, `@coss`)", folder: "origin", catalogSource: "origin", license: "MIT", namespaces: ["@coss", "@origin", "@originui"], hosts: ["coss.com", "originui.com"] },
  { group: "kibo", title: "Kibo UI", registry: "Kibo UI (`@kibo-ui`)", folder: "kibo-ui", catalogSource: "kibo", license: "MIT", namespaces: ["@kibo-ui"], hosts: ["kibo-ui.com"] },
  { group: "tremor", title: "Tremor", registry: "Tremor", folder: "tremor", catalogSource: "tremor", license: "Apache-2.0", namespaces: ["@tremor"], hosts: ["tremor.so"] },
  { group: "assistant", title: "assistant-ui", registry: "assistant-ui (`@assistant-ui`)", folder: "assistant-ui", catalogSource: "assistant-ui", license: "MIT", namespaces: ["@assistant-ui"], hosts: ["assistant-ui.com"] },
];
const K4_GROUPS = new Set(K4.map((k) => k.group));

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function parseAddress(raw: string, cwd = process.cwd()): Address {
  const ns = /^(@[a-z0-9][\w.-]*)\/([\w.-]+)$/i.exec(raw);
  if (ns) return { kind: "ns", raw, ns: ns[1]!.toLowerCase(), name: ns[2]! };
  if (/^https?:\/\//i.test(raw)) {
    let u: URL;
    try {
      u = new URL(raw);
    } catch {
      throw new AddFailure(`"${raw}" is not a URL`);
    }
    return { kind: "url", raw, url: u.href, host: u.hostname.toLowerCase(), name: basename(u.pathname).replace(/\.json$/i, "") };
  }
  const file = isAbsolute(raw) ? raw : resolve(cwd, raw);
  if (/\.json$/i.test(raw) && existsSync(file)) return { kind: "file", raw, path: file, name: basename(file).replace(/\.json$/i, "") };
  if (/^[a-z0-9][\w-]*$/i.test(raw)) return { kind: "ns", raw, ns: "@shadcn", name: raw };
  throw new AddFailure(`"${raw}" is not an item: use @name/item, a registry item URL or a registry item file`);
}

/** The group a source's entry goes in: K4's for a source it shows, else its `@name` or its host (dots as dashes). */
export function sourceOf(a: Address): Source {
  const known =
    a.kind === "ns"
      ? K4.find((k) => k.namespaces.includes(a.ns))
      : a.kind === "url"
        ? K4.find((k) => k.hosts.some((h) => a.host === h || a.host.endsWith(`.${h}`)))
        : K4.find((k) => a.path.split(sep).join("/").includes(`/registries/${k.group}/`));
  if (known) return known;
  let group = a.kind === "ns" ? slug(a.ns.slice(1)) : a.kind === "url" ? slug(a.host) : slug(basename(dirname(a.path))) || "local";
  // Never one of K4's four, never the per-item id: a new source always gets a group of its own.
  if (K4_GROUPS.has(group) || group === "item") group = `${group}-src`;
  const title = a.kind === "ns" ? a.ns : a.kind === "url" ? a.host : basename(dirname(a.path));
  const registry = a.kind === "ns" ? `\`${a.ns}\`` : a.kind === "url" ? `\`${new URL(".", a.url).href}\`` : `local item \`${a.raw}\``;
  return { group, title, registry, folder: group, catalogSource: group, license: a.kind === "ns" && a.ns === "@shadcn" ? "MIT" : undefined };
}

/** shadcn core: a bare name, `@shadcn/<name>`, or ui.shadcn.com. Its files are the catalog's core files. */
const isCoreAddress = (a: Address) => (a.kind === "ns" && a.ns === "@shadcn") || (a.kind === "url" && (a.host === "ui.shadcn.com" || a.host.endsWith(".ui.shadcn.com")));

// ---------------------------------------------------------------------------------------------------------------
// named ports (decision 28)
// ---------------------------------------------------------------------------------------------------------------

/** What packages/catalog/registries/build-ports.ts writes into a port item's meta. */
interface PortMeta {
  upstream: string;
  summary: string;
  why: string;
}

/**
 * Foundry's named port of an item, if it ships one: packages/catalog/registries/<group>/ports/<name>.json in the
 * checkout added into (this CLI's own checkout as a fallback).
 */
function findPort(root: string, source: Source, name: string): { file: string; item: RegistryItemJson; meta: PortMeta } | null {
  for (const base of [root, CLI_REPO]) {
    const file = join(base, "packages", "catalog", "registries", source.group, "ports", `${name}.json`);
    if (!existsSync(file)) continue;
    const item = JSON.parse(readFileSync(file, "utf8")) as RegistryItemJson & { meta?: { foundryPort?: PortMeta } };
    const meta = item.meta?.foundryPort;
    if (!meta || typeof item.name !== "string" || !Array.isArray(item.files)) throw new AddFailure(`${file} is not a Foundry port item (no meta.foundryPort): rebuild it with packages/catalog/registries/build-ports.ts`);
    return { file, item, meta };
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// fetching the item (before anything is touched)
// ---------------------------------------------------------------------------------------------------------------

interface RegistryFileJson {
  path: string;
  type?: string;
  target?: string;
  content?: string;
}
interface RegistryItemJson {
  name: string;
  type?: string;
  title?: string;
  license?: string;
  meta?: { license?: string } & Record<string, unknown>;
  dependencies?: string[];
  registryDependencies?: string[];
  files?: RegistryFileJson[];
}

/** `…/<name>.json` → `…/styles/<style>/<name>.json` (the per-style address, e.g. r.assistant-ui.com). */
const styled = (url: string, style: string) => (/\/styles\//.test(url) ? null : url.replace(/\/([^/]+\.json)(\?.*)?$/, `/styles/${style}/$1$2`));

async function fetchItem(url: string): Promise<{ item?: RegistryItemJson; status: string }> {
  try {
    const res = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(30_000) });
    if (!res.ok) return { status: `${res.status} ${res.statusText}`.trim() };
    const item = (await res.json()) as RegistryItemJson;
    if (!item || typeof item.name !== "string" || !Array.isArray(item.files)) return { status: "not a registry item" };
    return { item, status: "200" };
  } catch (e) {
    return { status: (e as Error).message };
  }
}

interface Resolved {
  item: RegistryItemJson;
  /** What the shadcn CLI is asked to add. */
  install: string;
  /** Whether the checkout's style (Base UI) was served. */
  styleServed: boolean;
}

/** The shadcn registry directory, read once per run (the dependency walk asks for it again for every namespace). */
let directory: { name: string; url: string }[] | null = null;

async function resolveItem(a: Address, config: ComponentsJson): Promise<Resolved> {
  const style = config.style ?? "base-vega";
  if (a.kind === "file") {
    let item: RegistryItemJson;
    try {
      item = JSON.parse(readFileSync(a.path, "utf8")) as RegistryItemJson;
    } catch (e) {
      throw new AddFailure(`${a.raw} cannot be installed: not JSON (${(e as Error).message})`);
    }
    if (typeof item?.name !== "string" || !Array.isArray(item.files)) throw new AddFailure(`${a.raw} cannot be installed: not a registry item`);
    return { item, install: a.path, styleServed: false };
  }
  let template: string | undefined;
  if (a.kind === "ns") {
    const own = config.registries?.[a.ns];
    template = typeof own === "string" ? own : own?.url;
    if (!template && a.ns === "@shadcn") template = SHADCN_TEMPLATE;
    if (!template) {
      // The directory is read up to three times (decision 23's run at scale, 2026-10-04: in a burst of adds about one
      // read in five failed, and a failed read was reported as "not in the directory"). A directory that cannot be read
      // says so, with why; only one that was read and does not list the namespace says it is not there.
      let dir = directory;
      let why = "";
      for (let attempt = 0; attempt < 3 && !dir; attempt++) {
        if (attempt) await Bun.sleep(attempt * 1_500);
        try {
          const res = await fetch(DIRECTORY_URL, { signal: AbortSignal.timeout(30_000) });
          if (res.ok) dir = directory = (await res.json()) as { name: string; url: string }[];
          else why = `HTTP ${res.status}`;
        } catch (e) {
          why = (e as Error).message;
        }
      }
      if (!dir) throw new AddFailure(`${a.raw} cannot be installed: the shadcn registry directory (${DIRECTORY_URL}) could not be read (${why}, 3 tries); name the registry in components.json "registries" to install without it`);
      template = dir.find((d) => d.name === a.ns)?.url;
      if (!template) throw new AddFailure(`${a.raw} cannot be installed: ${a.ns} is not in the shadcn registry directory (${DIRECTORY_URL}) or components.json "registries"`);
    }
  }
  const plain = a.kind === "ns" ? template!.replace("{style}", style).replace("{name}", a.name) : a.url;
  const candidates: [string, boolean][] = [];
  if (a.kind === "ns" && template!.includes("{style}")) candidates.push([plain, true]);
  else {
    const s = styled(plain, style);
    if (s) candidates.push([s, true]);
    candidates.push([plain, false]);
  }
  const tried: string[] = [];
  for (const [url, isStyled] of candidates) {
    const r = await fetchItem(url);
    if (r.item) {
      // A namespace the CLI resolves itself is installed by its address unless the styled URL was the one served.
      const install = a.kind === "ns" && !(isStyled && !template!.includes("{style}")) ? a.raw : url;
      return { item: r.item, install, styleServed: isStyled };
    }
    tried.push(`${url} → ${r.status}`);
  }
  throw new AddFailure(`${a.raw} cannot be installed: ${tried.join("; ")}`);
}

/** A file an item (or one of its registry dependencies) brings with no target, and the source it comes from. */
interface FileOrigin {
  /** The registry path (`registry/default/particles/p-button-1.tsx`). */
  path: string;
  type: string;
  source: Source;
  core: boolean;
  /** The item's address, for the report. */
  from: string;
}

/**
 * Every untargeted file of the item and of its registry dependencies outside shadcn core, keyed by file name: what the
 * shadcn CLI writes into the side folder (registry:ui, by file name) or at the components root (a block or component
 * whose path has no `components/` segment). foundry-cv8: coss's `p-button-1` depends on `@coss/button`, whose
 * button.tsx is coss's own primitive, not shadcn core's. Core dependencies (a bare name, `@shadcn/…`) are not
 * fetched: their files are the catalog's core files. A dependency that cannot be read is listed in `unread`
 * (its files then fall back to the core rule) — the install itself is the shadcn CLI's.
 */
async function fileOrigins(item: RegistryItemJson, a: Address, source: Source, config: ComponentsJson): Promise<{ files: Map<string, FileOrigin[]>; unread: string[] }> {
  const files = new Map<string, FileOrigin[]>();
  const unread: string[] = [];
  const own = (it: RegistryItemJson, src: Source, core: boolean, from: string) => {
    for (const f of it.files ?? []) {
      if (f.target) continue;
      const k = basename(f.path);
      files.set(k, [...(files.get(k) ?? []), { path: f.path, type: f.type ?? "registry:ui", source: src, core, from }]);
    }
  };
  own(item, source, isCoreAddress(a), a.raw);
  const seen = new Set<string>();
  const queue = [...(item.registryDependencies ?? [])];
  while (queue.length) {
    const d = queue.shift()!;
    if (seen.has(d) || seen.size > 40) continue;
    seen.add(d);
    let dep: Address;
    try {
      dep = parseAddress(d);
    } catch {
      continue;
    }
    if (dep.kind === "file" || isCoreAddress(dep)) continue;
    try {
      const r = await resolveItem(dep, config);
      own(r.item, sourceOf(dep), false, d);
      queue.push(...(r.item.registryDependencies ?? []));
    } catch (e) {
      unread.push(`${d} (${(e as Error).message.split("\n")[0]})`);
    }
  }
  return { files, unread };
}

/**
 * Where a source's untargeted block or component file goes under its folder: the registry path without its
 * `registry/<style>/` and `components/` lead (coss: `registry/default/particles/p-button-1.tsx` → `particles/`).
 */
function subFolder(path: string, folder: string): string {
  const segs = path.split("/").slice(0, -1);
  if (segs[0] === "registry") segs.splice(0, 2);
  if (segs[0] === "components") segs.shift();
  if (segs[0] === folder) segs.shift();
  return segs.join("/");
}

/** Which primitives the item arrived on (E9 AC 1): Base UI, none, or Radix. */
function flavorOf(r: Resolved, style: string): { line: string; radix: boolean } {
  const text = [...(r.item.dependencies ?? []), ...(r.item.files ?? []).map((f) => f.content ?? "")].join("\n");
  const radix = /(^|["'\s/])(radix-ui|@radix-ui\/)/m.test(text);
  const base = /@base-ui(?:-components)?\/react/.test(text);
  const where = r.styleServed ? `the registry's ${style} style` : `the registry publishes no ${style} style`;
  if (radix) return { line: `Radix (${where}); the catalog is Base UI, so this item needs a Base UI port`, radix };
  if (base) return { line: `Base UI (${where})`, radix };
  const deps = (r.item.registryDependencies ?? []).length ? `; its shadcn dependencies install in ${style} (Base UI)` : "";
  return { line: `Base UI-compatible: no primitive package (${where})${deps}`, radix };
}

// ---------------------------------------------------------------------------------------------------------------
// the checkout: snapshot and revert
// ---------------------------------------------------------------------------------------------------------------

interface ComponentsJson {
  style?: string;
  tailwind?: { css?: string } & Record<string, unknown>;
  aliases?: Record<string, string>;
  registries?: Record<string, string | { url: string }>;
}

function walk(dir: string, skip = new Set(["node_modules", ".git"])): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    if (skip.has(n)) return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p, skip) : [p];
  });
}

function dirs(dir: string, skip = new Set(["node_modules", ".git"])): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (skip.has(n) || !statSync(p).isDirectory()) return [];
    return [p, ...dirs(p, skip)];
  });
}

/** Every file a run may touch, byte for byte, and the catalog's directories, so a failed run leaves no trace. */
class Snapshot {
  private files = new Map<string, Buffer>();
  private dirSet: Set<string>;
  constructor(private root: string, private catalog: string) {
    for (const f of this.tracked()) this.files.set(f, readFileSync(f));
    this.dirSet = new Set(dirs(catalog));
  }
  private tracked(): string[] {
    const extra = ["docs/registries.md", "package.json", "bun.lock", "packages/engine/src/registry/sources.gen.ts"].map((p) => join(this.root, p));
    return [...walk(this.catalog), ...extra.filter((f) => existsSync(f))];
  }
  has(file: string) {
    return this.files.has(file);
  }
  original(file: string) {
    return this.files.get(file);
  }
  /** Catalog files that are new since the snapshot. */
  added(): string[] {
    return walk(this.catalog).filter((f) => !this.files.has(f));
  }
  /** Pre-existing files whose bytes changed. */
  changed(): string[] {
    return [...this.files.keys()].filter((f) => existsSync(f) && !readFileSync(f).equals(this.files.get(f)!));
  }
  restore(file: string) {
    const b = this.files.get(file);
    if (b) writeFileSync(file, b);
  }
  revert() {
    for (const f of walk(this.catalog)) if (!this.files.has(f)) rmSync(f, { force: true });
    for (const [f, b] of this.files) {
      if (!existsSync(f) || !readFileSync(f).equals(b)) {
        mkdirSync(dirname(f), { recursive: true });
        writeFileSync(f, b);
      }
    }
    // Directories the run created, deepest first.
    for (const d of dirs(this.catalog).sort((x, y) => y.length - x.length))
      if (!this.dirSet.has(d)) {
        try {
          rmdirSync(d);
        } catch {
          /* not empty: a file the snapshot had put back */
        }
      }
  }
}

// ---------------------------------------------------------------------------------------------------------------
// discipline and --patch
// ---------------------------------------------------------------------------------------------------------------

interface Finding {
  /** As printed: root-relative. */
  file: string;
  line: number;
  value: string;
}

const SCANNED = new Set([".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs", ".css"]);

function discipline(root: string, files: string[]): { findings: Finding[]; raw: string } {
  const script = join(CLI_REPO, "scripts", "discipline.ts");
  const targets = files.filter((f) => SCANNED.has(extname(f).toLowerCase()) && !f.endsWith(".d.ts"));
  if (!targets.length) return { findings: [], raw: "" };
  const r = Bun.spawnSync(["bun", script, ...targets], { cwd: root, stdout: "pipe", stderr: "pipe" });
  const stdout = r.stdout.toString();
  if (r.exitCode !== 0 && r.exitCode !== 1) throw new AddFailure(`the discipline check could not run (exit ${r.exitCode}): ${r.stderr.toString().trim()}`);
  const findings: Finding[] = [];
  for (const l of stdout.split("\n")) {
    const m = /^(.+?):(\d+) (.+)$/.exec(l.trim());
    if (m) findings.push({ file: m[1]!, line: Number(m[2]), value: m[3]! });
  }
  return { findings, raw: stdout };
}

/** Index just past the ")" closing the "(" at `open`. */
function closeParen(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === "(") depth++;
    else if (s[i] === ")" && --depth === 0) return i + 1;
  }
  return s.length;
}

/** The function calls enclosing offset `at` (innermost first): name, and the call's text span. */
function enclosingCalls(text: string, at: number): { name: string; start: number; end: number }[] {
  const out: { name: string; start: number; end: number }[] = [];
  let depth = 0;
  for (let i = at - 1; i >= Math.max(0, at - 4000); i--) {
    const c = text[i];
    if (c === ")") depth++;
    else if (c === "(") {
      if (depth > 0) {
        depth--;
        continue;
      }
      const name = /[\w-]*$/.exec(text.slice(Math.max(0, i - 48), i))![0];
      out.push({ name, start: i - name.length, end: closeParen(text, i) });
    }
  }
  return out;
}

/** Calls whose colours are not a single colour: a gradient, a mix, an image. */
const NOT_SINGLE = /^(?:-webkit-)?(?:repeating-)?(?:linear|radial|conic)-gradient$|^color-mix$|^url$|^image-set$|^cross-fade$|^element$/i;

type Rgb = [number, number, number];

function oklabOf(rgba: engine.Rgba): Rgb {
  return engine.linearSrgbToOklab(engine.srgbToLinear(rgba[0]), engine.srgbToLinear(rgba[1]), engine.srgbToLinear(rgba[2]));
}

interface Palette {
  roles: { key: string; lab: Rgb }[];
  tailwind: Map<string, string>;
  /** Roles the checkout's stylesheet exposes as Tailwind colours (`bg-<role>`). */
  utilities: Set<string>;
  /** Every `--color-<name>` the checkout's stylesheet defines (a palette-looking class it may give a meaning to). */
  defined: Set<string>;
}

function paletteFor(catalogDir: string): Palette {
  const light = (engine.presets.neutral.modes.light.roles ?? {}) as Record<string, string>;
  const groups = new Set(["surface", "text", "brand", "line", "status"]);
  const roles: { key: string; lab: Rgb }[] = [];
  for (const r of engine.ROLES) {
    if (!groups.has(r.group)) continue;
    const rgba = engine.toRgba(light[r.key]);
    if (rgba) roles.push({ key: r.key, lab: oklabOf(rgba) });
  }
  const tailwind = new Map<string, string>([["black", "#000000"], ["white", "#ffffff"]]);
  const themeCss = [join(CLI_REPO, "packages", "catalog", "node_modules", "tailwindcss", "theme.css"), join(CLI_REPO, "node_modules", "tailwindcss", "theme.css")].find(existsSync);
  if (themeCss) for (const m of readFileSync(themeCss, "utf8").matchAll(/--color-([a-z]+-\d{2,3}):\s*([^;]+);/g)) tailwind.set(m[1]!, m[2]!.trim());
  const utilities = new Set<string>();
  const defined = new Set<string>();
  const cfgCss = join(catalogDir, "src", "styles", "catalog.css");
  if (existsSync(cfgCss)) {
    const css = readFileSync(cfgCss, "utf8");
    for (const m of css.matchAll(/--color-([a-z0-9-]+):\s*var\(--([a-z0-9-]+)\)/g)) if (m[1] === m[2]) utilities.add(m[1]!);
    for (const m of css.matchAll(/--color-([a-z0-9-]+)\s*:/g)) defined.add(m[1]!);
  }
  return { roles, tailwind, utilities, defined };
}

/**
 * A palette class naming a shade Tailwind's palette does not have (Tremor's `dark:text-gray-30`, an upstream typo):
 * Tailwind generates no CSS for it, so it paints nothing. Only when Tailwind's palette was read and has that hue.
 */
function notATailwindShade(name: string, shade: string | undefined, p: Palette): boolean {
  if (!shade || p.tailwind.size < 3) return false;
  const key = `${name}-${shade}`;
  return !p.tailwind.has(key) && !p.defined.has(key) && [...p.tailwind.keys()].some((k) => k.startsWith(`${name}-`));
}

/** A mask's colour stop as currentColor at the stop's alpha: a mask reads alpha only (I-31's "single colour" holds). */
function maskStop(literal: string, u = " "): string | null {
  const rgba = engine.toRgba(literal);
  if (!rgba) return null;
  return rgba[3] >= 0.999 ? "currentColor" : `color-mix(in${u}oklab,${u}currentColor${u}${pct(rgba[3])},${u}transparent)`;
}

/** Is offset `at` inside a mask's value: CSS `mask-image:` / `mask:`, or a style object's `maskImage:` string? */
function inMask(text: string, at: number): boolean {
  const before = text.slice(Math.max(0, at - 600), at);
  return /(?:^|[\s{;"'`[])(?:-webkit-)?mask(?:-image)?\s*:\s*[^;{}"'`\]]*$/i.test(before) || /\b(?:WebkitMaskImage|maskImage|mask)\s*:\s*["'`][^"'`]*$/.test(before);
}

function nearestRole(value: string, p: Palette): { role: string; alpha: number } | null {
  const rgba = engine.toRgba(value);
  if (!rgba) return null;
  const lab = oklabOf(rgba);
  let best: { key: string; d: number } | undefined;
  for (const r of p.roles) {
    const d = Math.hypot(lab[0] - r.lab[0], lab[1] - r.lab[1], lab[2] - r.lab[2]);
    if (!best || d < best.d - 1e-9) best = { key: r.key, d };
  }
  return best ? { role: best.key, alpha: rgba[3] } : null;
}

const pct = (a: number) => `${Math.round(a * 1000) / 10}%`;
/** A role as a CSS value, keeping the literal's alpha. `u` joins words (Tailwind arbitrary values use "_"). */
const roleValue = (role: string, alpha: number, u = " ") =>
  alpha >= 0.999 ? `var(--${role})` : `color-mix(in${u}oklab,${u}var(--${role})${u}${pct(alpha)},${u}transparent)`;

const PALETTE_NAMES = "black|white|slate|gray|zinc|neutral|stone|taupe|mauve|mist|olive|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const PALETTE_TOKEN = new RegExp(`^((?:[^\\s:]*:)*!?-?(?:bg|text|border(?:-[xytrblse])?|ring(?:-offset)?|outline|fill|stroke|from|via|to|decoration|divide|accent|caret|shadow|inset-shadow|inset-ring|drop-shadow|text-shadow|placeholder)-)(${PALETTE_NAMES})(?:-(\\d{2,3}))?((?:\\/[\\w.%()\\[\\]-]+)?!?)$`);
const COLOUR_LITERAL = new RegExp(
  `#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\\w-])|\\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\\([^()]*\\)|(?<![\\w-])(?:${[...engine.NAMED_COLOR_HEX.keys()].sort((a, b) => b.length - a.length).join("|")})(?![\\w-])`,
  "gi",
);

type Plan =
  | { ok: true; finding: Finding; start: number; end: number; replacement: string; role: string }
  | { ok: false; finding: Finding; shown: string; why: string };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Where `value` occurs on a line (boundaries so `red` never matches inside `bordered` or `text-red-500`). */
function occurrences(line: string, value: string): number[] {
  const re = new RegExp(`(?<![\\w#-])${escapeRe(value)}(?![\\w-])`, "gi");
  return [...line.matchAll(re)].map((m) => m.index!);
}

/** The quoted string (on its line) that holds offset `at`, if any. */
function enclosingString(line: string, at: number): string | null {
  for (const q of ['"', "'", "`"]) {
    const open = line.lastIndexOf(q, at - 1);
    if (open < 0) continue;
    const close = line.indexOf(q, at);
    if (close > open) return line.slice(open + 1, close);
  }
  return null;
}

/** The chart roles a painted gradient's stops take, in order (decision 29). */
const CHART_ROLES = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"];

/**
 * Where the comma-separated list of gradient layers holding the gradient at `callStart` begins (one value's layers share
 * one run of chart roles: elements-image-generation's three radial gradients and its linear one).
 */
function layerListStart(text: string, callStart: number): number {
  let s = callStart;
  for (;;) {
    let i = s - 1;
    while (i >= 0 && /\s/.test(text[i]!)) i--;
    if (text[i] !== ",") return s;
    i--;
    while (i >= 0 && /\s/.test(text[i]!)) i--;
    if (text[i] !== ")") return s;
    let depth = 0;
    let j = i;
    for (; j >= 0; j--) {
      if (text[j] === ")") depth++;
      else if (text[j] === "(" && --depth === 0) break;
    }
    if (j < 0) return s;
    const name = /[\w-]*$/.exec(text.slice(Math.max(0, j - 48), j))![0];
    if (!/gradient$/i.test(name)) return s;
    s = j - name.length;
  }
}

function planFile(text: string, findings: Finding[], p: Palette): Plan[] {
  const lines = text.split("\n");
  // Painted gradients' stops, by the value they belong to: given their chart roles in order once all are found.
  const stops = new Map<number, { plan: Extract<Plan, { ok: true }>; alpha: number }[]>();
  const starts: number[] = [];
  let off = 0;
  for (const l of lines) {
    starts.push(off);
    off += l.length + 1;
  }
  const claimed = new Set<number>();
  const plans: Plan[] = [];
  for (const f of findings) {
    const line = lines[f.line - 1] ?? "";
    const at = occurrences(line, f.value).find((i) => !claimed.has(starts[f.line - 1]! + i));
    if (at === undefined) {
      plans.push({ ok: false, finding: f, shown: f.value, why: "not found on its line" });
      continue;
    }
    const abs = starts[f.line - 1]! + at;
    claimed.add(abs);
    const end = abs + f.value.length;
    // A colour computed at run time: a colour function whose arguments are a template's ${…} (Kibo's color picker,
    // `hsl(${hue}, 100%, 50%)`), which discipline reads as an unclosed `hsl(`. No role can stand for it.
    const fn = /^([a-z]+)\($/i.exec(f.value) ?? (/^[a-z]+\(/i.test(f.value) && f.value.includes("${") ? [f.value] : null);
    if (fn) {
      const open = abs + f.value.indexOf("(");
      plans.push({ ok: false, finding: f, shown: text.slice(abs, closeParen(text, open)).replace(/\s+/g, " "), why: "a colour computed at run time (a template), which no role can stand for" });
      continue;
    }
    // Inside a gradient / mix / image call. A mask's gradient reads alpha only, so its stops become currentColor at
    // their alpha (the look is the same: Kibo's pill and avatar stack, foundry-o3f). Any other gradient paints several
    // colours and is not a single colour (E9 AC 6): listed, not patched.
    const call = enclosingCalls(text, abs).find((c) => NOT_SINGLE.test(c.name));
    if (call) {
      const gradient = /gradient$/i.test(call.name);
      const shown = text.slice(call.start, call.end).replace(/\s+/g, " ");
      if (gradient && inMask(text, call.start)) {
        const stop = maskStop(f.value);
        if (stop) plans.push({ ok: true, finding: f, start: abs, end, replacement: stop, role: "currentColor (a mask stop)" });
        else plans.push({ ok: false, finding: f, shown, why: "a mask stop Foundry cannot read" });
      } else if (gradient) {
        // A painted gradient (decision 29): its stops take the chart roles in order, chart-1 … chart-5 and round
        // again, each at its stop's alpha; the roles are given below, once every stop of the value is known.
        const rgba = engine.toRgba(f.value);
        if (!rgba) {
          plans.push({ ok: false, finding: f, shown, why: "a gradient stop Foundry cannot read" });
          continue;
        }
        const plan: Extract<Plan, { ok: true }> = { ok: true, finding: f, start: abs, end, replacement: "", role: "" };
        const key = layerListStart(text, call.start);
        stops.set(key, [...(stops.get(key) ?? []), { plan, alpha: rgba[3] }]);
        plans.push(plan);
      } else plans.push({ ok: false, finding: f, shown, why: `inside ${call.name}(), not a single colour` });
      continue;
    }
    const str = enclosingString(line, at);
    if (str && /<svg|data:/i.test(str)) {
      plans.push({ ok: false, finding: f, shown: f.value, why: "a colour inside an inline SVG or data-URI string" });
      continue;
    }
    // A Tailwind palette utility (bg-red-500/50): the role utility in its place.
    const pal = PALETTE_TOKEN.exec(f.value);
    if (pal) {
      const [, prefix, name, shade, rest] = pal;
      if (notATailwindShade(name!, shade, p)) {
        // Tailwind generates nothing for it, so dropping it changes nothing on screen; the patch line names it.
        const s = text[abs - 1] === " " ? abs - 1 : abs;
        const e = s === abs && text[end] === " " ? end + 1 : end;
        plans.push({ ok: true, finding: f, start: s, end: e, replacement: "", role: `nothing: dropped, Tailwind has no ${name}-${shade} (it painted nothing)` });
        continue;
      }
      const colour = p.tailwind.get(shade ? `${name}-${shade}` : name!);
      const near = colour ? nearestRole(colour, p) : null;
      if (!near) {
        plans.push({ ok: false, finding: f, shown: f.value, why: "a palette colour Foundry cannot read" });
        continue;
      }
      const util = p.utilities.has(near.role) ? `${prefix}${near.role}${rest}` : `${prefix}[color:var(--${near.role})]${rest}`;
      plans.push({ ok: true, finding: f, start: abs, end, replacement: util, role: near.role });
      continue;
    }
    // A Tailwind arbitrary value (bg-[#ff0000], shadow-[0_0_0_1px_rgba(0,0,0,.1)]): the literal(s) inside the brackets.
    if (f.value.includes("[")) {
      let failed = "";
      let role = "";
      const patched = f.value.replace(/\[([^\]]*)\]/g, (whole, inner: string) => {
        const spaced = inner.replace(/_/g, " ");
        // An arbitrary mask (`[mask-image:radial-gradient(…,transparent_99%,white_100%)]`): alpha only, as above.
        if (/^\s*(?:-webkit-)?mask(?:-image)?\s*:/i.test(spaced) || /(?:^|:)mask-$/.test(f.value.slice(0, f.value.indexOf(whole)))) {
          const next = spaced.replace(COLOUR_LITERAL, (lit) => {
            const stop = maskStop(lit, "_");
            if (!stop) failed ||= "a mask stop Foundry cannot read";
            else role = "currentColor (a mask stop)";
            return stop ?? lit;
          });
          return `[${next.replace(/ /g, "_")}]`;
        }
        if (/(?:gradient|color-mix|url)\(/i.test(spaced) && COLOUR_LITERAL.test(spaced)) {
          COLOUR_LITERAL.lastIndex = 0;
          // A literal inside color-mix() / url() is not a single colour; one directly inside a painted gradient takes
          // the chart roles in order (decision 29), as above.
          let k = 0;
          const next = spaced.replace(COLOUR_LITERAL, (lit, at: number) => {
            const inner = enclosingCalls(spaced, at).find((c) => NOT_SINGLE.test(c.name));
            const rgba = engine.toRgba(lit);
            if (!inner || !/gradient$/i.test(inner.name) || !rgba) {
              failed ||= inner && !/gradient$/i.test(inner.name) ? `inside ${inner.name}(), not a single colour` : "a gradient stop Foundry cannot read";
              return lit;
            }
            role = `${CHART_ROLES[k % CHART_ROLES.length]} (a gradient stop)`;
            return roleValue(CHART_ROLES[k++ % CHART_ROLES.length]!, rgba[3], "_");
          });
          return `[${next.replace(/ /g, "_")}]`;
        }
        COLOUR_LITERAL.lastIndex = 0;
        const only = spaced.trim().match(COLOUR_LITERAL)?.[0] === spaced.trim();
        const next = spaced.replace(COLOUR_LITERAL, (lit) => {
          const near = nearestRole(lit, p);
          if (!near) {
            failed ||= "a value Foundry cannot map to a role";
            return lit;
          }
          role = near.role;
          return roleValue(near.role, near.alpha, "_");
        });
        return `[${only ? `color:${next.trim()}` : next.replace(/ /g, "_")}]`;
      });
      if (failed || patched === f.value) plans.push({ ok: false, finding: f, shown: f.value, why: failed || "a value Foundry cannot map to a role" });
      else plans.push({ ok: true, finding: f, start: abs, end, replacement: patched, role });
      continue;
    }
    // A literal colour in CSS, a style object or an SVG attribute.
    const near = nearestRole(f.value, p);
    if (!near) {
      plans.push({ ok: false, finding: f, shown: f.value, why: "not a colour Foundry can map to a role" });
      continue;
    }
    plans.push({ ok: true, finding: f, start: abs, end, replacement: roleValue(near.role, near.alpha), role: near.role });
  }
  for (const run of stops.values())
    run.sort((a, b) => a.plan.start - b.plan.start).forEach(({ plan, alpha }, i) => {
      const role = CHART_ROLES[i % CHART_ROLES.length]!;
      plan.replacement = roleValue(role, alpha);
      plan.role = `${role} (a gradient stop)`;
    });
  return plans;
}

// ---------------------------------------------------------------------------------------------------------------
// docs/registries.md
// ---------------------------------------------------------------------------------------------------------------

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();

/** Append a row to the first table whose header starts `| item | registry | flavor |`. */
function appendRow(md: string, row: string): string {
  const lines = md.split("\n");
  const head = lines.findIndex((l) => /^\|\s*item\s*\|\s*registry\s*\|\s*flavor\s*\|/i.test(l.trim()));
  if (head < 0) throw new AddFailure("docs/registries.md has no `| item | registry | flavor | … |` table to append to");
  let last = head;
  while (last + 1 < lines.length && lines[last + 1]!.trim().startsWith("|")) last++;
  lines.splice(last + 1, 0, row);
  return lines.join("\n");
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// ---------------------------------------------------------------------------------------------------------------
// the command
// ---------------------------------------------------------------------------------------------------------------

function shadcnBin(): string[] {
  const local = [join(CLI_REPO, "packages", "catalog", "node_modules", ".bin", "shadcn"), join(CLI_REPO, "node_modules", ".bin", "shadcn")].find(existsSync);
  return local ? [local] : ["bunx", "shadcn@4.21.0"];
}

/** The Foundry checkout containing `dir` (it has packages/catalog/components.json). */
export function findRoot(dir: string): string | null {
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (existsSync(join(d, "packages", "catalog", "components.json"))) return d;
    if (dirname(d) === d) return null;
  }
}

export async function runAdd(o: AddOptions): Promise<number> {
  const root = resolve(o.root);
  const catalogDir = join(root, "packages", "catalog");
  const configFile = join(catalogDir, "components.json");
  const manifestFile = join(root, "docs", "registries.md");
  const addedFile = join(catalogDir, "src", "added.json");
  const rel = (f: string) => relative(root, f).split(sep).join("/");
  if (!existsSync(configFile)) throw new AddFailure(`${root} is not a Foundry checkout (no packages/catalog/components.json)`);
  if (!existsSync(manifestFile)) throw new AddFailure(`${root} has no docs/registries.md`);
  const configText = readFileSync(configFile, "utf8");
  const config = JSON.parse(configText) as ComponentsJson;
  const style = config.style ?? "base-vega";

  // 1. What, from where — before anything is touched.
  const address = parseAddress(o.item);
  const source = sourceOf(address);
  o.out(`foundry add ${o.item}${o.patch ? " --patch" : ""} → ${rel(catalogDir)}`);
  const upstream = await resolveItem(address, config);
  const notes: string[] = [];
  // Foundry's named port of the item (decision 28), when it ships one: installed in the upstream's place.
  const port = findPort(root, source, upstream.item.name);
  let resolved = upstream;
  let flavor = flavorOf(upstream, style);
  if (port) {
    resolved = { item: port.item, install: port.file, styleServed: false };
    const own = flavorOf(resolved, style);
    if (own.radix) throw new AddFailure(`Foundry's port of ${o.item} (${rel(port.file)}) imports Radix: rebuild it from the catalog's port (packages/catalog/registries/build-ports.ts)`);
    flavor = { line: `Base UI (Foundry's named port of ${port.meta.upstream}, ${rel(port.file)})`, radix: false };
    notes.push(`named port: ${port.meta.upstream} ${flavorOf(upstream, style).radix ? "is built on Radix upstream" : "is not Base UI upstream"} (${port.meta.why}); Foundry's Base UI port was installed in its place (decision 28)`);
  }
  const item = resolved.item;
  const added = (existsSync(addedFile) ? JSON.parse(readFileSync(addedFile, "utf8")) : []) as AddedItemJson[];
  const catalogText = readFileSync(join(catalogDir, "src", "catalog.ts"), "utf8");
  const taken = new Set([...added.map((a) => a.name), ...[...catalogText.matchAll(/^\s*\w+\(\s*"([a-z0-9][\w-]*)"/gm)].map((m) => m[1]!)]);
  const prior = added.find((a) => a.item === o.item || (a.group === source.group && a.name === item.name));
  if (prior) {
    // An earlier add installed it (foundry-9eg): say so and change nothing, as long as its files are still there.
    const missing = prior.files.filter((f) => !existsSync(join(root, f)));
    if (missing.length) throw new AddFailure(`${o.item} is in the catalog (packages/catalog/src/added.json, as ${prior.name}) but ${missing.join(", ")} ${missing.length === 1 ? "is" : "are"} missing: remove its entry there to install it again`);
    o.out(`already installed: ${o.item} is in the catalog as ${prior.name} (added ${prior.date}; packages/catalog/src/added.json): ${prior.files.join(", ")}. Nothing changed.`);
    return 0;
  }
  const name = taken.has(item.name) ? `${source.group}-${item.name}` : item.name;
  o.out(`  resolved ${port ? `${upstream.install} → Foundry's named port ${rel(port.file)}` : resolved.install}`);

  // Where each untargeted file comes from: the item's own source, or the source of the dependency that brings it
  // (foundry-cv8). Fetched before anything is touched, like the item.
  const origins = await fileOrigins(item, port ? parseAddress(port.file) : address, source, config);
  for (const u of origins.unread) notes.push(`could not read the dependency ${u}; its files are placed by the core rule`);

  // 2. Install with the shadcn CLI (J12: the ui alias on a side folder for the run).
  const snap = new Snapshot(root, catalogDir);
  const patches: string[] = [];
  try {
    const cssRel = config.tailwind?.css ?? "src/styles/catalog.css";
    const cssText = existsSync(join(catalogDir, cssRel)) ? readFileSync(join(catalogDir, cssRel), "utf8") : "";
    const scratchCss = join(catalogDir, SCRATCH_CSS);
    const uiAlias = config.aliases?.ui ?? "@foundry/catalog/components/ui";
    const componentsAlias = config.aliases?.components ?? "@foundry/catalog/components";
    const sideAlias = `${componentsAlias}/${SIDE}`;
    const sideDir = join(catalogDir, "src", "components", SIDE);
    writeFileSync(scratchCss, cssText);
    writeFileSync(
      configFile,
      `${JSON.stringify({ ...config, tailwind: { ...config.tailwind, css: SCRATCH_CSS }, aliases: { ...config.aliases, ui: sideAlias } }, null, 2)}\n`,
    );
    let cli: ReturnType<typeof Bun.spawnSync>;
    try {
      // --overwrite: an item whose dependency file the catalog already has (assistant-ui's shared `surfaces.tsx`, a hook)
      // made the CLI ask "already exists. Overwrite?" with no one to answer, and it then wrote nothing at all, so the
      // second item of a set never installed (decision 23's run at scale). The CLI may now overwrite; every pre-existing
      // file it changed is put back byte for byte below, so an install still never changes a catalog file.
      cli = Bun.spawnSync([...shadcnBin(), "add", resolved.install, "-y", "--overwrite"], { cwd: catalogDir, stdin: "ignore", stdout: "pipe", stderr: "pipe", timeout: 480_000 });
    } finally {
      writeFileSync(configFile, configText);
    }
    const cliOut = `${cli.stdout?.toString() ?? ""}${cli.stderr?.toString() ?? ""}`.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "");
    const cssAfter = existsSync(scratchCss) ? readFileSync(scratchCss, "utf8") : cssText;
    rmSync(scratchCss, { force: true });
    if (cli.exitCode !== 0) {
      throw new AddFailure(`the shadcn CLI could not install ${resolved.install} (exit ${cli.exitCode ?? cli.signalCode}):\n${cliOut.trim().split("\n").slice(-15).map((l) => `    ${l}`).join("\n")}`);
    }
    for (const m of cliOut.matchAll(/The file (\S+) already exists/g)) notes.push(`kept the catalog's ${m[1]} (the CLI asked to overwrite it; J12)`);
    if (cssAfter !== cssText) {
      const before = new Set(cssText.split("\n"));
      const extra = cssAfter.split("\n").filter((l) => l.trim() && !before.has(l));
      notes.push(`not applied: ${extra.length} line${extra.length === 1 ? "" : "s"} of CSS the item asked for (the theme's variables are the catalog's)`);
      patches.push("its CSS not applied");
    }

    // Pre-existing catalog files the CLI wrote to, changed or not: the files of an item already in place (foundry-9eg).
    const srcDir = join(catalogDir, "src");
    const present = new Set<string>();
    // The CLI prints its Created / Updated / Skipped headings on stderr and their `  - <path>` lists on stdout, so the
    // lists are read from stdout alone: a listed file that existed before the run was written to or skipped as
    // identical (the foundry-9eg fixture: its file was already there, byte for byte).
    for (const l of (cli.stdout?.toString() ?? "").replace(/\x1b\[[0-9;?]*[A-Za-z]/g, "").split("\n")) {
      const p = /^\s+- (.+?)\s*$/.exec(l)?.[1];
      const f = p ? resolve(catalogDir, p) : "";
      if (f && snap.has(f)) present.add(f);
    }
    // Pre-existing files the CLI changed: package.json keeps its new dependencies; anything else is put back.
    for (const f of snap.changed()) {
      if (f === join(catalogDir, "package.json") || f === join(root, "bun.lock") || f === join(root, "package.json")) continue;
      snap.restore(f);
      present.add(f);
      notes.push(`kept ${rel(f)} as it was (an install never overwrites a catalog file; J12)`);
    }

    // The side folder: the item's own ui files to its source's folder; a primitive of another (non-core) source that it
    // depends on to that source's folder (foundry-cv8: `@coss/button` is coss's, never shadcn core's button); its
    // shadcn-core dependencies onto the catalog's core files. A file already there is the catalog's, kept.
    const own = new Set((item.files ?? []).filter((f) => !f.target && (f.type ?? "registry:ui") === "registry:ui").map((f) => basename(f.path)));
    const moves = new Map<string, string>();
    const keepOrPlace = (f: string, dest: string, kept: string, placed: string) => {
      if (existsSync(dest)) {
        rmSync(f);
        present.add(dest);
        notes.push(kept);
      } else {
        mkdirSync(dirname(dest), { recursive: true });
        renameSync(f, dest);
        if (placed) notes.push(placed);
      }
    };
    for (const f of walk(sideDir)) {
      const r = relative(sideDir, f).split(sep).join("/");
      const stem = r.replace(/\.(tsx|ts|jsx|js)$/, "");
      const theirs = own.has(basename(f)) ? undefined : (origins.files.get(basename(f)) ?? []).find((x) => !x.core && x.type === "registry:ui");
      if (own.has(basename(f))) {
        const dest = join(srcDir, "components", source.folder, r);
        keepOrPlace(f, dest, `kept the catalog's ${rel(dest)} (already in place)`, "");
        moves.set(stem, `${componentsAlias}/${source.folder}/${stem}`);
      } else if (theirs) {
        const folder = theirs.source.folder;
        const dest = join(srcDir, "components", folder, r);
        keepOrPlace(f, dest, `uses ${theirs.source.title}'s own ${r} (components/${folder}, the catalog's copy; not shadcn core's, foundry-cv8)`, `brought ${theirs.source.title}'s own ${r} (${theirs.from}) into components/${folder}`);
        moves.set(stem, `${componentsAlias}/${folder}/${stem}`);
      } else {
        const core = join(srcDir, "components", "ui", r);
        if (existsSync(core)) {
          rmSync(f);
          notes.push(`uses the catalog's core ${r} (not the registry's copy; J12)`);
        } else {
          mkdirSync(dirname(core), { recursive: true });
          renameSync(f, core);
          notes.push(`brought shadcn core ${r} (${style}) into components/ui`);
        }
        moves.set(stem, `${uiAlias}/${stem}`);
      }
    }
    rmSync(sideDir, { recursive: true, force: true });

    // A source's block or component file the CLI put at the components root (its registry path has no components/
    // segment: coss's `registry/default/particles/p-button-1.tsx` → components/p-button-1.tsx) goes to its source's
    // folder, under the path's own sub-folder (components/origin/particles/p-button-1.tsx), as the catalog keeps it.
    const componentsDir = join(srcDir, "components");
    const rootMoves: { from: string[]; to: string }[] = [];
    if (!isCoreAddress(address)) {
      for (const f of snap.added()) {
        if (dirname(f) !== componentsDir || !/\.(tsx|ts|jsx|js)$/.test(f)) continue;
        const known = (origins.files.get(basename(f)) ?? []).find((x) => x.type !== "registry:ui");
        if (known?.core) continue;
        const folder = (known?.source ?? source).folder;
        const sub = known ? subFolder(known.path, folder) : "";
        const dest = join(componentsDir, folder, sub, basename(f));
        const stem = basename(f).replace(/\.(tsx|ts|jsx|js)$/, "");
        keepOrPlace(f, dest, `kept the catalog's ${rel(dest)} (already in place)`, `placed ${basename(f)} in its source's folder, ${rel(dirname(dest))} (foundry-cv8)`);
        rootMoves.push({ from: [`${componentsAlias}/${stem}`, ...(sub ? [`${componentsAlias}/${sub}/${stem}`] : [])], to: `${componentsAlias}/${folder}/${sub ? `${sub}/` : ""}${stem}` });
      }
    }

    const installed = snap.added().filter((f) => !f.endsWith(`${sep}${SCRATCH_CSS}`));
    if (!installed.length) {
      // Every file the item brings was in place already (an earlier add installed it, or brought it as another item's
      // dependency, foundry-9eg): nothing to add. Anything the run touched is put back.
      const inPlace = [...present].filter((f) => f.startsWith(`${srcDir}${sep}`) && existsSync(f) && !f.endsWith(SCRATCH_CSS)).map(rel).sort();
      if (inPlace.length) {
        snap.revert();
        for (const n of notes) o.out(`  ${n}`);
        o.out(`already installed: ${o.item}: its files are in place (${inPlace.join(", ")}). Nothing changed.`);
        return 0;
      }
      throw new AddFailure(`the shadcn CLI installed no file for ${resolved.install}`);
    }
    // Imports: the side alias back to where the files went; Kibo's monorepo alias (@repo/shadcn-ui) to the catalog's.
    for (const f of installed) {
      if (!/\.(tsx?|jsx?|mts|cts)$/.test(f)) continue;
      const text = readFileSync(f, "utf8");
      let next = text.replace(new RegExp(`${escapeRe(sideAlias)}/([\\w./-]+)`, "g"), (_, stem: string) => moves.get(stem) ?? `${uiAlias}/${stem}`);
      for (const m of rootMoves) for (const spec of m.from) next = next.replace(new RegExp(`(["'])${escapeRe(spec)}(["'])`, "g"), `$1${m.to}$2`);
      const fixed = next;
      next = next
        .replace(/@repo\/shadcn-ui\/components\/ui\//g, `${uiAlias}/`)
        .replace(/@repo\/shadcn-ui\/lib\//g, `${config.aliases?.lib ?? "@foundry/catalog/lib"}/`)
        .replace(/@repo\/shadcn-ui\/hooks\//g, `${config.aliases?.hooks ?? "@foundry/catalog/hooks"}/`);
      if (next !== fixed) patches.push(`\`@repo/shadcn-ui\` imports → the catalog's (${basename(f)})`);
      if (next !== text) writeFileSync(f, next);
    }

    // 3. Token discipline, and --patch.
    let { findings } = discipline(root, installed);
    const flaggedCount = findings.length;
    let patchedCount = 0;
    if (findings.length && !o.patch) {
      o.out(`Token discipline: ${findings.length} hard-coded colour${findings.length === 1 ? "" : "s"} in ${o.item}:`);
      for (const f of findings) o.out(`${f.file}:${f.line} ${f.value}`);
      throw new AddFailure(`${o.item} fails the token discipline check; rerun with --patch to convert single literal colours to roles`);
    }
    if (findings.length) {
      const palette = paletteFor(catalogDir);
      const byFile = new Map<string, Finding[]>();
      for (const f of findings) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f]);
      const plans: { file: string; plans: Plan[] }[] = [];
      for (const [file, fs] of byFile) {
        const abs = isAbsolute(file) ? file : join(root, file);
        plans.push({ file: abs, plans: planFile(readFileSync(abs, "utf8"), fs, palette) });
      }
      const bad = plans.flatMap((p) => p.plans.filter((x): x is Extract<Plan, { ok: false }> => !x.ok));
      if (bad.length) {
        o.out(`--patch: ${bad.length} value${bad.length === 1 ? "" : "s"} cannot be patched:`);
        const seen = new Set<string>();
        for (const b of bad) {
          const line = `${b.finding.file}:${b.finding.line} ${b.shown}`;
          if (!seen.has(line)) o.out(`${line}  (${b.why})`);
          seen.add(line);
        }
        throw new AddFailure(`${o.item} has values --patch cannot convert to a role (${[...new Set(bad.map((b) => b.why))].join("; ")})`);
      }
      const summary = new Map<string, number>();
      for (const { file, plans: ps } of plans) {
        let text = readFileSync(file, "utf8");
        const good = ps.filter((x): x is Extract<Plan, { ok: true }> => x.ok).sort((a, b) => b.start - a.start);
        for (const g of good) {
          text = `${text.slice(0, g.start)}${g.replacement}${text.slice(g.end)}`;
          o.out(`  patched ${g.finding.file}:${g.finding.line} ${g.finding.value} → ${g.replacement || `dropped (${g.role})`}`);
          const k = `${g.finding.value} → ${g.role}`;
          summary.set(k, (summary.get(k) ?? 0) + 1);
          patchedCount++;
        }
        writeFileSync(file, text);
      }
      patches.unshift(`--patch: ${[...summary].map(([k, n]) => (n > 1 ? `${k} (${n}×)` : k)).join(", ")}`);
      findings = discipline(root, installed).findings;
      if (findings.length) {
        o.out(`--patch left ${findings.length} value${findings.length === 1 ? "" : "s"} it could not convert:`);
        for (const f of findings) o.out(`${f.file}:${f.line} ${f.value}`);
        throw new AddFailure(`${o.item} still fails the token discipline check after --patch`);
      }
    }

    // 4. Catalog entry, manifest row, registry sources — and the registry export must compile it.
    const ownOrder = (item.files ?? []).map((f) => basename(f.target ?? f.path));
    const underComponents = installed.filter((f) => f.startsWith(`${componentsDir}${sep}`) && /\.(tsx|ts)$/.test(f));
    const main =
      underComponents.find((f) => ownOrder.includes(basename(f)) && !f.startsWith(join(componentsDir, "ui") + sep)) ??
      underComponents.find((f) => ownOrder.includes(basename(f))) ??
      underComponents[0];
    if (!main) throw new AddFailure(`${o.item} installed no component under packages/catalog/src/components (${installed.map(rel).join(", ")})`);
    const license = source.license ?? item.meta?.license ?? item.license ?? "not stated by the registry";
    if (port) patches.unshift(`Foundry's named port (${rel(port.file)}): ${port.meta.summary}`);
    const manifestFlavor = flavor.radix
      ? "Radix (needs a Base UI port)"
      : port
        ? "patched (Foundry's named port, Base UI)"
        : patches.some((p) => !p.startsWith("its CSS")) ? "patched" : "Base UI";
    const patchSummary = patches.length ? patches.join("; ") : "none";
    const date = today();
    const path = relative(componentsDir, main).split(sep).join("/");
    const entry: AddedItemJson = {
      name, family: item.name, source: source.catalogSource, license, path,
      item: o.item, group: source.group, groupTitle: source.title, registry: source.registry,
      flavor: manifestFlavor, patch: patchSummary, files: installed.map(rel).sort(), date,
    };
    writeFileSync(addedFile, `${JSON.stringify([...added, entry], null, 2)}\n`);
    const row = `| \`${cell(o.item)}\` → \`components/${cell(path)}\` | ${cell(source.registry)} | ${cell(manifestFlavor)} | ${cell(license)} | ${cell(patchSummary)} | ${date} |`;
    writeFileSync(manifestFile, appendRow(readFileSync(manifestFile, "utf8"), row));

    const genFile = join(root, "packages", "engine", "src", "registry", "sources.gen.ts");
    const fallback = await currentVendored(genFile);
    const sources = collectSources({ catalogRoot: catalogDir, fallback });
    if (existsSync(genFile)) writeFileSync(genFile, renderSources({ catalogRoot: catalogDir, fallback }));
    try {
      const asEntry: Parameters<typeof engine.catalogItem>[1] = { name, family: entry.family, source: entry.source, license, path };
      engine.catalogItem(engine.presets.neutral, asEntry, sources);
    } catch (e) {
      throw new AddFailure(`the registry export (E7) cannot compile ${o.item}: ${(e as Error).message}`);
    }

    // 5. The report.
    for (const n of notes) o.out(`  ${n}`);
    o.out("");
    o.out(`installed: ${installed.map(rel).sort().join(", ")}`);
    o.out(`flavor: ${flavor.line}`);
    o.out(`flagged: ${flaggedCount}${flaggedCount ? ` (${patchedCount} patched to roles)` : ""}`);
    o.out(`manifest: docs/registries.md ${row}`);
    o.out(`sink: Registries › ${source.title} (foundry-reg-${source.group}) › foundry-reg-item ${name} (packages/catalog/src/added.json)`);
    if (flavor.radix) o.err(`foundry add: ${o.item} is Radix; the catalog is Base UI (AGENTS.md). It is installed and flagged in docs/registries.md; port it before shipping.`);
    return 0;
  } catch (e) {
    snap.revert();
    throw e instanceof AddFailure ? new AddFailure(`${e.message}\nNothing was added: ${rel(catalogDir)} and docs/registries.md are as they were.`) : e;
  }
}
