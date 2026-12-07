// The clean scratch project for the export proof (E10 / W-export, and E7 AC 2). T0, foundry-c7u, the locked tag.
// See ./CONTRACT.md § "E10 / W-export / V2". Node-compatible (Playwright) and bun-compatible (bun test).
//
// Nothing of Foundry is in the project's dependencies. The only Foundry input is the exported
// design/ folder, produced by the CLI, and installed through the shadcn CLI from design/registry/.
import type { Page } from "@playwright/test";
import { execFileSync, spawn, type ChildProcess } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SHADCN = "shadcn@4.21.0";

export interface Scratch { dir: string; url: string; stop: () => void; bundleFile: string; log: string[]; pid?: number }

/**
 * What a run has made so far, for cleanup from outside the test process (foundry-svb): a folder as soon
 * as it exists, and the dev server's process group as soon as it is spawned. See `reaper`.
 */
export type Track = (made: { dir?: string; pid?: number }) => void;

const run = (cmd: string, args: string[], cwd: string, log: string[], timeout = 600_000) => {
  log.push(`$ ${cmd} ${args.join(" ")}  (cwd ${cwd})`);
  try {
    const out = execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout, env: { ...process.env, CI: "1" } });
    log.push(out.slice(-4000));
    return out;
  } catch (e: any) {
    const msg = `${cmd} ${args.join(" ")} failed (exit ${e.status}):\n${String(e.stdout ?? "").slice(-3000)}\n${String(e.stderr ?? "").slice(-3000)}`;
    log.push(msg);
    throw new Error(msg);
  }
};

/** `foundry <args>` through bun, from the repo. */
export const foundry = (args: string[], cwd: string, log: string[]) => run("bun", [join(repoRoot, "cli/src/index.ts"), ...args], cwd, log);

/** Write a preset's bundle as JSON (loads the engine in a bun subprocess). */
export function writePresetFile(preset: string, dir: string, log: string[] = []): string {
  const src = join(repoRoot, "packages/engine/src/index.ts");
  const out = run("bun", ["-e", `const m = await import(${JSON.stringify(src)}); const b = m.presets?.[${JSON.stringify(preset)}]; if (!b) { console.error('not built: @foundry/engine export "presets"'); process.exit(1) } process.stdout.write(JSON.stringify(b))`], repoRoot, log);
  const file = join(dir, `${preset}.foundry.json`);
  writeFileSync(file, out);
  return file;
}

const freePort = () => new Promise<number>((res, rej) => {
  const s = createServer();
  s.listen(0, () => { const a = s.address(); s.close(() => (typeof a === "object" && a ? res(a.port) : rej(new Error("no port")))); });
});

const files: Record<string, string> = {
  "package.json": JSON.stringify({
    name: "foundry-scratch", private: true, type: "module",
    scripts: { dev: "vite" },
    dependencies: { react: "^19.1.0", "react-dom": "^19.1.0" },
    devDependencies: {
      "@types/react": "^19.1.0", "@types/react-dom": "^19.1.0", "@vitejs/plugin-react": "^5.0.0",
      "@tailwindcss/vite": "^4.1.0", tailwindcss: "^4.1.0", typescript: "^5.9.0", vite: "^7.1.0",
    },
  }, null, 2),
  "tsconfig.json": JSON.stringify({
    compilerOptions: {
      target: "ES2022", module: "ESNext", moduleResolution: "bundler", jsx: "react-jsx", strict: false,
      skipLibCheck: true, noEmit: true, baseUrl: ".", paths: { "@/*": ["./src/*"] },
    },
    include: ["src"],
  }, null, 2),
  "vite.config.ts": `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
});
`,
  "components.json": JSON.stringify({
    $schema: "https://ui.shadcn.com/schema.json",
    style: "base-nova", rsc: false, tsx: true,
    tailwind: { config: "", css: "src/index.css", baseColor: "neutral", cssVariables: true, prefix: "" },
    aliases: { components: "@/components", utils: "@/lib/utils", ui: "@/components/ui", lib: "@/lib", hooks: "@/hooks" },
  }, null, 2),
  "index.html": `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>scratch</title></head>
<body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
`,
  // Import order from HANDOFF.md (E4 AC 4): fonts, theme, tailwind. fonts.css comes before
  // @import "tailwindcss" (foundry-9jr): its Google Fonts @imports only load when
  // they precede every other rule of the final stylesheet.
  "src/index.css": `@import "../design/fonts.css";
@import "tailwindcss";
@import "../design/theme.css";
@import "../design/tailwind.css";
`,
  "src/lib/utils.ts": `export function cn(...c: Array<string | false | null | undefined>) { return c.filter(Boolean).join(" "); }
`,
  // The page mounts the exported proof block (foundry-proof.json); nothing else.
  "src/main.tsx": `import { createRoot } from "react-dom/client";
import "./index.css";
const found = import.meta.glob("./**/foundry-proof.tsx", { eager: true }) as Record<string, { default: () => JSX.Element }>;
const Proof = Object.values(found)[0]?.default;
createRoot(document.getElementById("root")!).render(Proof ? <Proof /> : <p id="proof-missing">foundry-proof.tsx was not installed</p>);
`,
};

/**
 * Build and serve the scratch project for one preset. Network: npm registry, shadcn CLI.
 * Throws with the command log on any failure (a red E10 reads like the step that failed).
 */
/** Write the empty project skeleton into `dir` (no Foundry input yet). */
export function scaffold(dir: string) {
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
}

/** Install the exported design/registry/ items with the shadcn CLI, add @iconify/react, serve with vite. */
export async function installAndServe(dir: string, log: string[], track?: Track): Promise<{ url: string; stop: () => void; pid?: number }> {
  const reg = join(dir, "design", "registry");
  if (!existsSync(reg)) throw new Error(`export wrote no design/registry/ (log:\n${log.join("\n")})`);
  run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], dir, log);
  const items = readdirSync(reg).filter((f) => f.endsWith(".json") && f !== "registry.json").map((f) => `./design/registry/${f}`);
  run("npx", ["-y", SHADCN, "add", "--yes", "--overwrite", ...items], dir, log);
  run("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error", "@iconify/react"], dir, log);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const leaked = Object.keys(deps).filter((d) => d.startsWith("@foundry/") || d === "foundry");
  if (leaked.length) throw new Error(`scratch project depends on Foundry packages: ${leaked.join(", ")}`);

  const port = await freePort();
  const { proc, stop } = spawnVite(dir, port);
  track?.({ pid: proc.pid });
  const url = `http://localhost:${port}`;
  const t0 = Date.now();
  for (;;) {
    try { if ((await fetch(url)).ok) break; } catch { /* not up yet */ }
    if (proc.exitCode !== null || Date.now() - t0 > 60_000) { stop(); throw new Error(`scratch vite did not answer on ${url}`); }
    await new Promise((r) => setTimeout(r, 250));
  }
  await warm(url, stop);
  return { url, stop, pid: proc.pid };
}

/**
 * Load the page once before a test opens it (foundry-9t4, 2026-10-14): Vite pre-bundles the project's dependencies on
 * the first page load, about 24 s on a quiet host for ~500 exported components (3.6 s once warm), against a test's
 * 30 s goto. A reload Vite asks for after a late-found dependency is part of the same load. Throws with the time when
 * the page does not load within WARM_MS.
 */
const WARM_MS = 240_000;
async function warm(url: string, stop: () => void): Promise<void> {
  const { withPage } = await import("./browser.ts");
  const t0 = Date.now();
  try {
    await withPage(async (page) => {
      await page.goto(url, { timeout: WARM_MS });
      await page.goto(url, { timeout: WARM_MS });
    });
  } catch (e) {
    stop();
    throw new Error(`scratch page did not load within ${WARM_MS / 1000} s of warming (${((Date.now() - t0) / 1000).toFixed(0)} s): ${String(e).split("\n")[0]}`);
  }
}

/**
 * `npx vite --port <port> --strictPort` in `dir`, in its own process group (
 * foundry-5uk): killing the npx wrapper alone orphaned vite and its esbuild service, so stop()
 * signals the whole group. Idempotent.
 */
export function spawnVite(dir: string, port: number): { proc: ChildProcess; stop: () => void } {
  const proc: ChildProcess = spawn("npx", ["vite", "--port", String(port), "--strictPort"], { cwd: dir, stdio: "ignore", detached: true });
  const stop = () => {
    if (proc.pid === undefined) return;
    try { process.kill(-proc.pid, "SIGKILL"); } catch { /* group already gone */ }
  };
  return { proc, stop };
}

/**
 * Build and serve the scratch project for one preset. Network: npm registry, shadcn CLI.
 * Throws with the command log on any failure (a red E10 reads like the step that failed).
 */
export async function buildScratch(preset: string, opts: { log?: string[]; track?: Track } = {}): Promise<Scratch> {
  const log = opts.log ?? [];
  const dir = mkdtempSync(join(tmpdir(), `foundry-scratch-${preset}-`));
  opts.track?.({ dir });
  // On any failure the temp dir goes (foundry-5uk); on success the caller owns it.
  let ok = false;
  try {
    scaffold(dir);
    const bundleFile = writePresetFile(preset, dir, log);
    foundry(["export", bundleFile, "--out", dir], dir, log);
    const { url, stop, pid } = await installAndServe(dir, log, opts.track);
    ok = true;
    return { dir, url, bundleFile, log, stop, pid };
  } finally {
    if (!ok) rmSync(dir, { recursive: true, force: true });
  }
}

/**
 * Base UI's own state attributes (foundry-hh3). They are part of the
 * component, not of the theme (CONTRACT.md § E10), so the "no Foundry attribute" check (#1) exempts
 * these names: Base UI sets `data-disabled` on a disabled Button/Input, the same name as toCssVars'
 * disabled-style variant attribute. Base UI sets them valueless (""); a Foundry leak carries the
 * variant's value, which `variantAttributeLeaks` still catches.
 */
export const BASE_UI_STATE_ATTRIBUTES = [
  "data-disabled", "data-readonly", "data-required", "data-invalid", "data-valid", "data-dirty", "data-touched",
  "data-filled", "data-focused", "data-checked", "data-unchecked", "data-indeterminate", "data-pressed",
  "data-selected", "data-highlighted", "data-open", "data-closed", "data-popup-open", "data-expanded",
  "data-orientation", "data-side", "data-align", "data-starting-style", "data-ending-style",
  "data-instant", "data-nested", "data-nested-dialog-open", "data-placeholder", "data-swipe-direction",
  "data-swiping",
] as const;

/** forbiddenAttributes(preset) without Base UI's own state attribute names. */
export const withoutBaseUiState = (names: string[]) => names.filter((n) => !(BASE_UI_STATE_ATTRIBUTES as readonly string[]).includes(n));

/**
 * The exempted names that toCssVars also sets, found on the page with the variant's own value
 * (e.g. data-disabled="opacity"): a Foundry leak under a Base UI name. Returns "tag#id attr=value".
 */
export async function variantAttributeLeaks(page: Page, preset: string): Promise<string[]> {
  const shared = Object.entries(variantAttributes(preset)).filter(([n]) => (BASE_UI_STATE_ATTRIBUTES as readonly string[]).includes(n));
  return page.evaluate((pairs) => {
    const hits: string[] = [];
    for (const el of Array.from(document.querySelectorAll("*"))) {
      for (const [n, v] of pairs) if (el.getAttribute(n) === v) hits.push(`${el.tagName.toLowerCase()}#${el.id} ${n}=${v}`);
    }
    return hits;
  }, shared);
}

/**
 * Attribute names the proof page must not carry (#1): Foundry's own and every variant attribute
 * `toCssVars` would set. Read from the engine in a subprocess.
 */
export function forbiddenAttributes(preset: string): string[] {
  return Object.keys(variantAttributes(preset)).concat("data-force-state", "data-mode", "data-foundry-theme").filter((n, i, a) => a.indexOf(n) === i);
}

/** toCssVars(preset, "light").attrs: variant attribute name → value. Read from the engine in a subprocess. */
export function variantAttributes(preset: string): Record<string, string> {
  const src = join(repoRoot, "packages/engine/src/index.ts");
  const out = run("bun", ["-e", `const m = await import(${JSON.stringify(src)}); const b = m.presets[${JSON.stringify(preset)}]; process.stdout.write(JSON.stringify(m.toCssVars(b, "light").attrs))`], repoRoot, []);
  return JSON.parse(out);
}

/**
 * A watchdog for a test process that builds scratch projects (foundry-svb). Under `bun test` a signal
 * handler does not run when the run is killed (a SIGTERM from a timeout ends bun at once; measured), and a
 * killed run left its scratch servers and folders behind. So the test registers what it makes in a file, and a
 * detached watchdog process polls the test's pid every 2 s: when the test process is gone, it kills every registered
 * process group and removes every registered folder, then the file. A run that cleans up itself empties the file first.
 * Returns `track` (register) and `done` (the test's own cleanup has run: clear the file).
 */
export function reaper(label: string): { track: Track; done: () => void; file: string } {
  const file = join(tmpdir(), `foundry-reaper-${label}-${process.pid}.json`);
  const made: { dirs: string[]; pids: number[] } = { dirs: [], pids: [] };
  const save = () => writeFileSync(file, JSON.stringify(made));
  save();
  const script = `
    const { existsSync, readFileSync, rmSync } = require("node:fs");
    const [ppid, file] = [Number(process.argv[1]), process.argv[2]]; // bun -e and node -e: argv[1] is the first argument
    const alive = () => { try { process.kill(ppid, 0); return true; } catch { return false; } };
    const sweep = () => {
      if (!existsSync(file)) return;
      let m = { dirs: [], pids: [] };
      try { m = JSON.parse(readFileSync(file, "utf8")); } catch {}
      for (const pid of m.pids) { try { process.kill(-pid, "SIGKILL"); } catch {} }
      for (const d of m.dirs) { try { rmSync(d, { recursive: true, force: true }); } catch {} }
      rmSync(file, { force: true });
    };
    const t = setInterval(() => { if (!alive()) { clearInterval(t); sweep(); process.exit(0); } }, 2000);
  `;
  const child = spawn(process.execPath, ["-e", script, String(process.pid), file], { detached: true, stdio: "ignore" });
  child.unref();
  return {
    file,
    track: ({ dir, pid }) => {
      if (dir) made.dirs.push(dir);
      if (pid) made.pids.push(pid);
      save();
    },
    done: () => {
      made.dirs = [];
      made.pids = [];
      save();
    },
  };
}
