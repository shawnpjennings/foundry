// foundry-p8c — a cold studio server answers its first page within the owner's budget (CODE PASS).
// Codifies the acceptance criteria of foundry-p8c:
//   CODE PASS — cold server first answer measured and reported per registry slice; lowlight/Shiki load only the
//               languages the sink shows
//   1. A budget for the cold server answer, set by the owner.
// decision 25 (2026-10-05): 6 s with the dependency cache, 10 s without (the Registries
// gallery's ~65 s to data-sink="complete" stays unbudgeted: it is idle time).
//
// 2026-10-06. What is measured, as first measured (2026-10-05):
// "cold server first answer" = from starting apps/studio's dev server to its first 200 for GET / (the studio holds every
// page until "/"'s static module graph is transformed, apps/studio/vite.config.ts `studioRoutes`, so that answer is when a
// person opening a fresh studio first gets a page). The server is the studio's own config (apps/studio/vite.config.ts,
// loaded by Vite's createServer from the studio's node_modules) on a free port with a deps cache of its own, so the
// dev server on 5190 and its cache are never touched:
//   - without the dependency cache: the cache folder is empty, so Vite pre-bundles every dependency before it answers;
//   - with it: the cache that run just wrote (Vite reads it and skips the pre-bundle: "Hash is consistent").
// The cache folder sits beside the studio's own (apps/studio/node_modules/.vite-foundry-p8c-<pid>): Vite records each
// pre-bundled dependency's source path relative to the cache folder, so a cache copied to another depth resolves none
// of them and the page loads raw node_modules instead (measured while writing this test: 1012 modules warmed instead of
// 296). It is removed after the run, and registered with the watchdog (e2e/helpers/scratch.ts `reaper`) with the
// server's process group, so a killed run leaves neither behind.
// Three pairs, interleaved so both conditions see the same load: empty cache → answer → stop; same cache → answer →
// stop. The budget holds for the median of each condition's three runs; every run is reported with the load average
// and the module count the studio logs ("/" warm, N modules). Measured while writing this test (HEAD e1da1b6, the 5190
// dev server up): at load 2.3-2.5, with the cache 3.98-4.85 s, without 8.12-8.42 s; this test's run at load 1.2-2.0,
// with the cache 3.65-3.80 s (median 3.77), without 6.78-7.50 s (median 6.83), 296 modules warmed each time.
// Not tested here, and why:
//   - "per registry slice": the slices are all in (shadcn, Kibo, Tremor, assistant-ui, coss); the bead's
//     notes hold the per-slice numbers. This test measures the catalog as it is, every slice included.
//   - "lowlight/Shiki load only the languages the sink shows": a question for the owner, not a test
//     yet. Seen at this batch: Shiki is no longer pre-bundled and the Registries gallery fetches three grammars (tsx,
//     typescript, css), the languages of its three Shiki blocks; lowlight registers its `common` set (37 grammars) for
//     the Kibo editor, which shows one TypeScript block, and the pre-bundled lowlight chunk (1.37 MB) still carries every
//     highlight.js grammar, because lowlight's entry exports `all`. Whether "load only the languages the sink shows" means
//     registered or downloaded, and whether `common` meets it, is the owner's to say.
import { afterAll, describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync, closeSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";

const root = join(import.meta.dir, "..", "..");
const STUDIO = join(root, "apps", "studio");
const VITE = join(STUDIO, "node_modules", "vite", "dist", "node", "index.js");
const CACHE = join(STUDIO, "node_modules", `.vite-foundry-p8c-${process.pid}`);
const BUDGET = { withCache: 6_000, withoutCache: 10_000 }; // decision 25
const PAIRS = 3;

const work = mkdtempSync(join(tmpdir(), "foundry-p8c-"));
const watch = reaper("p8c");
/** The watchdog holds the folders always, and a server's process group only while that server runs. */
const trackFolders = () => { watch.done(); watch.track({ dir: work }); watch.track({ dir: CACHE }); };
trackFolders();

/** The studio's dev server with its own cache folder, on its own port (Vite's API, the studio's config). */
const SERVE = join(work, "serve.mjs");
writeFileSync(
  SERVE,
  `const { createServer } = await import(process.env.P8C_VITE);
const server = await createServer({
  configFile: process.env.P8C_CONFIG, root: process.env.P8C_ROOT, cacheDir: process.env.P8C_CACHE,
  server: { port: Number(process.env.P8C_PORT), strictPort: true },
});
await server.listen();
`,
);

const freePort = () => new Promise<number>((res, rej) => {
  const s = createServer();
  s.listen(0, () => { const a = s.address(); s.close(() => (typeof a === "object" && a ? res(a.port) : rej(new Error("no port")))); });
});
const answers = (url: string) => fetch(url).then((r) => r.ok, () => false);
const load = () => readFileSync("/proc/loadavg", "utf8").split(" ")[0];

/** Start the studio cold, time its first 200 for GET /, stop it (its whole process group). */
async function cold(label: string): Promise<{ ms: number; modules: string }> {
  const port = await freePort();
  const url = `http://localhost:${port}/`;
  const logFile = join(work, `${label}.log`);
  const fd = openSync(logFile, "w");
  const t0 = performance.now();
  const proc = spawn("node", [SERVE], {
    detached: true,
    stdio: ["ignore", fd, fd],
    env: { ...process.env, P8C_VITE: VITE, P8C_CONFIG: join(STUDIO, "vite.config.ts"), P8C_ROOT: STUDIO, P8C_CACHE: CACHE, P8C_PORT: String(port) },
  });
  closeSync(fd);
  watch.track({ pid: proc.pid });
  let ms = Infinity;
  try {
    while (performance.now() - t0 < 60_000) {
      if (proc.exitCode !== null) throw new Error(`the studio server exited (${proc.exitCode}) before answering:\n${readFileSync(logFile, "utf8").slice(-2000)}`);
      if (await answers(url)) { ms = performance.now() - t0; break; }
      await Bun.sleep(50);
    }
  } finally {
    try { process.kill(-proc.pid!, "SIGKILL"); } catch { /* already gone */ }
    for (let i = 0; i < 40 && (await answers(url)); i++) await Bun.sleep(250);
    trackFolders();
  }
  const modules = /"\/" warm, (\d+) modules in (\d+)ms/.exec(readFileSync(logFile, "utf8"));
  return { ms, modules: modules ? `${modules[1]} modules warmed in ${modules[2]} ms` : "no warm line logged" };
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
const runs = { withCache: [] as number[], withoutCache: [] as number[] };

afterAll(() => {
  rmSync(CACHE, { recursive: true, force: true });
  rmSync(work, { recursive: true, force: true });
  watch.done();
}, 2 * 60_000); // removing the dependency cache (~2,500 files) can take longer than bun's 5 s hook default

describe("foundry-p8c CODE PASS — cold server first answer (decision 25)", () => {
  test(`${PAIRS} cold pairs: without the dependency cache, then with the cache that run wrote; each first answer reported`, async () => {
    expect(existsSync(VITE), `Vite in apps/studio/node_modules (${VITE})`).toBe(true);
    for (let i = 1; i <= PAIRS; i++) {
      rmSync(CACHE, { recursive: true, force: true });
      const loadBefore = load();
      const without = await cold(`without-${i}`);
      expect(existsSync(join(CACHE, "deps", "_metadata.json")), `pair ${i}: the cold run wrote a dependency cache`).toBe(true);
      const withCache = await cold(`with-${i}`);
      runs.withoutCache.push(without.ms);
      runs.withCache.push(withCache.ms);
      console.log(`foundry-p8c: pair ${i}/${PAIRS} (load ${loadBefore} → ${load()}): without the cache ${Math.round(without.ms)} ms (${without.modules}); with it ${Math.round(withCache.ms)} ms (${withCache.modules})`);
    }
    expect(runs.withCache.length).toBe(PAIRS);
  }, 10 * 60_000);

  test(`with the dependency cache: median first answer < ${BUDGET.withCache / 1000} s`, () => {
    expect(runs.withCache.length, "the pairs ran").toBe(PAIRS);
    const m = median(runs.withCache);
    console.log(`foundry-p8c: with the cache: median ${Math.round(m)} ms (budget ${BUDGET.withCache} ms); runs ${runs.withCache.map(Math.round).join(", ")} ms`);
    expect(m, `median of ${runs.withCache.map(Math.round).join(", ")} ms`).toBeLessThan(BUDGET.withCache);
  });

  test(`without the dependency cache: median first answer < ${BUDGET.withoutCache / 1000} s`, () => {
    expect(runs.withoutCache.length, "the pairs ran").toBe(PAIRS);
    const m = median(runs.withoutCache);
    console.log(`foundry-p8c: without the cache: median ${Math.round(m)} ms (budget ${BUDGET.withoutCache} ms); runs ${runs.withoutCache.map(Math.round).join(", ")} ms`);
    expect(m, `median of ${runs.withoutCache.map(Math.round).join(", ")} ms`).toBeLessThan(BUDGET.withoutCache);
  });
});
