// Shared helpers for the locked CLI tests (T0, foundry-c7u). See e2e/helpers/CONTRACT.md.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const root = join(import.meta.dir, "..", "..", "..");
const bin = join(root, "cli", "src", "index.ts");

export interface RunResult { code: number; stdout: string; stderr: string; out: string }

/** Run `foundry <args>` (bun cli/src/index.ts) and capture everything. */
export function foundry(args: string[], opts: { cwd?: string; env?: Record<string, string>; timeoutMs?: number } = {}): RunResult {
  const r = Bun.spawnSync(["bun", bin, ...args], {
    cwd: opts.cwd ?? root,
    env: { ...process.env, ...opts.env },
    stdout: "pipe",
    stderr: "pipe",
    timeout: opts.timeoutMs ?? 120_000,
  });
  const stdout = r.stdout.toString();
  const stderr = r.stderr.toString();
  return { code: r.exitCode ?? -1, stdout, stderr, out: stdout + stderr };
}

/** Run any command; same capture shape. */
export function sh(cmd: string[], opts: { cwd?: string; timeoutMs?: number } = {}): RunResult {
  const r = Bun.spawnSync(cmd, { cwd: opts.cwd ?? root, stdout: "pipe", stderr: "pipe", timeout: opts.timeoutMs ?? 300_000 });
  const stdout = r.stdout.toString();
  const stderr = r.stderr.toString();
  return { code: r.exitCode ?? -1, stdout, stderr, out: stdout + stderr };
}

export const tmp = (label: string) => mkdtempSync(join(tmpdir(), `foundry-${label}-`));

/**
 * Write a preset as `<dir>/<name>.foundry.json` (JSON.stringify(bundle), per CONTRACT.md).
 * Loads the engine in a subprocess so a missing engine fails here with its own message.
 */
export function writePreset(name: string, dir: string): string {
  const r = sh(["bun", "-e", `const m = await import(${JSON.stringify(join(root, "packages/engine/src/index.ts"))}); if (!m.presets?.[${JSON.stringify(name)}]) { console.error("not built: @foundry/engine export \\"presets\\""); process.exit(1) } process.stdout.write(JSON.stringify(m.presets[${JSON.stringify(name)}]))`]);
  if (r.code !== 0) throw new Error(`writePreset(${name}) failed: ${r.out.trim()}`);
  const file = join(dir, `${name}.foundry.json`);
  writeFileSync(file, r.stdout);
  return file;
}

/**
 * Make sure the studio answers on 5190 (the Playwright webServer's port). If it is not already
 * running, boot `bun run --cwd apps/studio dev` and return a stop function that kills it.
 */
export async function ensureStudio(timeoutMs = 60_000): Promise<{ url: string; stop: () => void }> {
  const url = "http://localhost:5190";
  const up = async () => { try { return (await fetch(url)).ok; } catch { return false; } };
  if (await up()) return { url, stop: () => {} };
  const proc = Bun.spawn(["bun", "run", "--cwd", join(root, "apps/studio"), "dev"], { stdout: "ignore", stderr: "ignore" });
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    if (await up()) return { url, stop: () => proc.kill() };
    await Bun.sleep(250);
  }
  proc.kill();
  throw new Error(`studio did not answer on ${url} within ${timeoutMs} ms`);
}
