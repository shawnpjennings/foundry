// Throwaway copies of the checkout for `foundry add` at real scale (2026-10-06; the owner decision
// 23: "run `foundry add` for every registry item in a throwaway copy of the repo; each must install in the Base UI flavor
// and pass its discipline check"). Used by the id-named tests of the beads that run found: foundry-o3f, -9eg, -cv8.
//
// A copy is what was used for decision 23 (2026-10-05): the checkout's files (`git ls-files -co --exclude-standard`, so
// the working tree as it is), committed in a fresh git repo so it is a checkout like the real one, its dependencies
// installed (`bun install`, from bun's cache), and the catalog's own installed copy of the items under test removed (and
// that state committed): the catalog already holds every item, hand-installed and adapted, so without the removal an add
// meets the item's files in place and never installs anything. `foundry add <item> --root <copy>` then adds into the
// copy (CONTRACT.md § CLI); the real repo is never touched. Each copy is registered with the watchdog
// (e2e/helpers/scratch.ts `reaper`) as soon as it exists, so a killed run leaves no folder behind; the tests remove their
// copies in afterAll.
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { Track } from "../../../e2e/helpers/scratch.ts";
import { foundry, root, sh, type RunResult } from "./cli.ts";

const GIT = ["git", "-c", "core.hooksPath=/dev/null", "-c", "user.name=foundry-test", "-c", "user.email=foundry-test-throwaway"];
/** One add of a real registry item: the shadcn CLI over the network (about 6-20 s each, 2026-10-05). */
export const ADD_TIMEOUT = 600_000;

const git = (dir: string, ...args: string[]) => sh([...GIT, ...args], { cwd: dir });

/**
 * A throwaway copy of the checkout: the working tree's tracked and untracked-not-ignored files, committed in a fresh git
 * repo; `bun install` run in it; then each path in `remove` (repo-relative) deleted and that state committed.
 */
export function throwawayCopy(label: string, opts: { remove?: string[]; install?: boolean; track?: Track } = {}): string {
  const dest = mkdtempSync(join(tmpdir(), `foundry-${label}-`));
  opts.track?.({ dir: dest });
  const ls = Bun.spawnSync(["git", "ls-files", "-co", "--exclude-standard", "-z"], { cwd: root, stdout: "pipe" });
  for (const f of ls.stdout.toString().split("\0").filter(Boolean)) {
    const src = join(root, f);
    if (!existsSync(src) || !statSync(src).isFile()) continue;
    mkdirSync(dirname(join(dest, f)), { recursive: true });
    copyFileSync(src, join(dest, f));
  }
  git(dest, "init", "-q");
  git(dest, "add", "-A");
  git(dest, "commit", "-q", "-m", "throwaway copy of the checkout");
  if (opts.install !== false) {
    const r = sh(["bun", "install"], { cwd: dest, timeoutMs: 600_000 });
    if (r.code !== 0) throw new Error(`bun install in the throwaway copy failed:\n${r.out.slice(-3000)}`);
  }
  if (opts.remove?.length) {
    for (const p of opts.remove) {
      if (!existsSync(join(dest, p))) throw new Error(`throwawayCopy: ${p} is not in the checkout (the item's installed copy moved?)`);
      rmSync(join(dest, p), { recursive: true, force: true });
    }
    git(dest, "add", "-A");
    git(dest, "commit", "-q", "-m", `removed the catalog's copy: ${opts.remove.join(", ")}`);
  }
  return dest;
}

/** `foundry add <args> --root <copy>`, run from this checkout's CLI. */
export const addInto = (copy: string, args: string[]): RunResult => foundry(["add", ...args, "--root", copy], { timeoutMs: ADD_TIMEOUT });

/** The report block: the five `installed:` … `sink:` lines, contiguous (E9 AC 5). Returns key → value, or null. */
export function reportBlock(out: string): Record<"installed" | "flavor" | "flagged" | "manifest" | "sink", string> | null {
  const keys = ["installed", "flavor", "flagged", "manifest", "sink"] as const;
  const lines = out.split("\n").map((l) => l.trim());
  for (let i = 0; i + keys.length <= lines.length; i++) {
    const found: Record<string, string> = {};
    for (const l of lines.slice(i, i + keys.length)) {
      const m = /^(installed|flavor|flagged|manifest|sink):\s*(.*)$/.exec(l);
      if (m) found[m[1]!] = m[2]!;
    }
    if (keys.every((k) => k in found)) return found as Record<(typeof keys)[number], string>;
  }
  return null;
}

/** The installed paths on a report's `installed:` line, absolute. */
export const installedPaths = (copy: string, installed: string) =>
  installed.split(/,\s*/).map((p) => p.trim()).filter(Boolean).map((p) => (isAbsolute(p) ? p : join(copy, p)));

function walk(dir: string, skip = new Set(["node_modules", ".git"])): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((n) => {
    if (skip.has(n)) return [];
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p, skip) : [p];
  });
}

/** Every file under the copy's packages/catalog/src, copy-relative, "/"-separated. */
export const catalogFiles = (copy: string) => new Set(walk(join(copy, "packages", "catalog", "src")).map((f) => relative(copy, f).split(sep).join("/")));

/** Files present now that were not in `before` (copy-relative). */
export const newFiles = (copy: string, before: Set<string>) => [...catalogFiles(copy)].filter((f) => !before.has(f)).sort();

/** The discipline script of this checkout (the one `foundry add` runs) on files of the copy: exit code and findings. */
export function disciplineOf(copy: string, files: string[]): { code: number; findings: string[] } {
  const targets = files.filter((f) => /\.(tsx?|jsx?|mts|cts|mjs|cjs|css)$/.test(f) && !f.endsWith(".d.ts"));
  if (!targets.length) return { code: 0, findings: [] };
  const r = sh(["bun", join(root, "scripts", "discipline.ts"), ...targets], { cwd: copy });
  return { code: r.code, findings: r.stdout.split("\n").map((l) => l.trim()).filter((l) => /^.+?:\d+ .+$/.test(l)) };
}

/**
 * An item's add as a person runs it: plain first; when the token discipline check is what failed, again with --patch
 * (the add reverts a failed run byte for byte, so the copy is as it was). Returns both runs.
 */
export function addAsAPerson(copy: string, item: string): { plain: RunResult; patched?: RunResult; final: RunResult } {
  const plain = addInto(copy, [item]);
  if (plain.code === 0 || !/fails the token discipline check/.test(plain.out)) return { plain, final: plain };
  const patched = addInto(copy, [item, "--patch"]);
  return { plain, patched, final: patched };
}

/**
 * Resolve a module specifier found in an installed file to a path in the copy: the catalog's alias
 * (`@foundry/catalog/<components|lib|hooks>/…`, components.json) or a relative path. Returns copy-relative without an
 * extension, or null for a package import.
 */
export function resolveSpecifier(copy: string, fromFile: string, spec: string): string | null {
  const catalogSrc = join(copy, "packages", "catalog", "src");
  let abs: string | null = null;
  const alias = /^@foundry\/catalog\/(components|lib|hooks)\/(.+)$/.exec(spec);
  if (alias) abs = join(catalogSrc, alias[1]!, alias[2]!);
  else if (spec.startsWith("@/")) abs = join(catalogSrc, spec.slice(2));
  else if (spec.startsWith(".")) abs = resolve(dirname(isAbsolute(fromFile) ? fromFile : join(copy, fromFile)), spec);
  if (!abs) return null;
  return relative(copy, abs).split(sep).join("/").replace(/\.(tsx?|jsx?)$/, "").replace(/\/index$/, "");
}

/** Every `import … from "<spec>"` in a file: the names imported and the specifier. */
export function importsOf(file: string): { names: string[]; spec: string }[] {
  const text = readFileSync(file, "utf8");
  return [...text.matchAll(/import\s+(?:type\s+)?([^;]*?)\s+from\s+["']([^"']+)["']/g)].map((m) => ({
    names: m[1]!.replace(/[{}]/g, " ").split(/[,\s]+/).filter((n) => n && n !== "as" && n !== "type" && n !== "*"),
    spec: m[2]!,
  }));
}

/** Serves registry items at the given paths from a child process (the CLI runs through spawnSync, which blocks this
 * process's event loop, so an in-process server could never answer it; as E9's test does). Prints its port first. */
export async function serveItems(items: Record<string, unknown>): Promise<{ port: number; stop: () => void }> {
  const SERVE = `const items = JSON.parse(process.env.T087_ITEMS);
const s = Bun.serve({ port: 0, fetch(req) {
  const p = new URL(req.url).pathname;
  return p in items ? Response.json(items[p]) : new Response("not found", { status: 404 });
} });
console.log(s.port);`;
  const child = Bun.spawn(["bun", "-e", SERVE], { env: { ...process.env, T087_ITEMS: JSON.stringify(items) }, stdout: "pipe", stderr: "inherit" });
  const reader = child.stdout.getReader();
  let first = "";
  while (!first.includes("\n")) {
    const { value, done } = await reader.read();
    if (done) throw new Error(`item server exited before printing its port: ${first}`);
    first += new TextDecoder().decode(value);
  }
  reader.releaseLock();
  return { port: Number(first.trim()), stop: () => child.kill() };
}

/** Map a registry namespace to a URL template in the copy's packages/catalog/components.json, and commit it there. */
export function mapNamespace(copy: string, ns: string, template: string) {
  const file = join(copy, "packages", "catalog", "components.json");
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.registries = { ...(config.registries ?? {}), [ns]: template };
  writeFileSync(file, `${JSON.stringify(config, null, 2)}\n`);
  git(copy, "commit", "-qam", `${ns} → ${template}`);
}

/** Remove copies (afterAll). */
export const removeAll = (dirs: string[]) => { for (const d of dirs) rmSync(d, { recursive: true, force: true }); };
