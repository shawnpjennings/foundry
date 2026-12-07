// Read a page from a bun test in a separate Node process (2026-10-06).
// Playwright inside `bun test` can wedge the whole run: a launch fails "Failed to connect ENOENT", or a later call never
// returns, and no per-test timeout fires after it (foundry-kg8: "move browser-driving
// checks out of bun test … or run them in a child process with a hard external deadline"). A bun
// test that needs a browser calls `readInChild`: Node runs Playwright in a child process that either prints its answer
// or is killed at the deadline (spawnSync's timeout), and the test fails with what it printed. Nothing is shared with
// the test's process but the JSON answer.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const e2e = join(dirname(fileURLToPath(import.meta.url)), "..");
const PLAYWRIGHT = join(e2e, "node_modules", "@playwright", "test", "index.mjs");
const MARK = "@@foundry-child-page@@";

/**
 * Run `fn` (the source text of an `async (page, args) => value` function: it runs in the child, so it may use only
 * `page` and `args`) against a fresh Chromium page (1440×900 unless `viewport` says otherwise) and return its value,
 * which must be JSON. Throws with the child's output when it fails, times out or prints no answer.
 */
export function readInChild<T>(fn: string, args: unknown, opts: { timeoutMs: number; viewport?: { width: number; height: number } }): T {
  const dir = mkdtempSync(join(tmpdir(), "foundry-child-page-"));
  try {
    const script = join(dir, "read.mjs");
    writeFileSync(
      script,
      `import { chromium } from ${JSON.stringify(PLAYWRIGHT)};
const { args, viewport } = JSON.parse(process.env.FOUNDRY_CHILD_PAGE);
const browser = await chromium.launch({ headless: true });
// What the page said, printed with the error if the read fails (so a failure says why, not only where).
const heard = [];
const hear = (line) => { if (heard.length < 60) heard.push(line.slice(0, 300)); };
try {
  const page = await (await browser.newContext({ viewport })).newPage();
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") hear(\`console \${m.type()}: \${m.text()}\`); });
  page.on("pageerror", (e) => hear(\`page error: \${e}\`));
  page.on("requestfailed", (r) => hear(\`request failed: \${r.url()} (\${r.failure()?.errorText ?? "?"})\`));
  page.on("response", (r) => { if (r.status() >= 400) hear(\`HTTP \${r.status()}: \${r.url()}\`); });
  page.on("crash", () => hear("the page crashed"));
  const value = await (${fn})(page, args);
  process.stdout.write(${JSON.stringify(MARK)} + JSON.stringify(value) + "\\n");
} catch (e) {
  process.stderr.write(\`what the page said before the failure:\\n\${heard.join("\\n") || "(nothing)"}\\n\`);
  throw e;
} finally {
  await browser.close();
}
`,
    );
    const r = spawnSync("node", [script], {
      encoding: "utf8",
      timeout: opts.timeoutMs,
      killSignal: "SIGKILL",
      maxBuffer: 64 * 1024 * 1024,
      env: { ...process.env, FOUNDRY_CHILD_PAGE: JSON.stringify({ args, viewport: opts.viewport ?? { width: 1440, height: 900 } }) },
    });
    const out = `${r.stdout ?? ""}${r.stderr ?? ""}`;
    const at = (r.stdout ?? "").lastIndexOf(MARK);
    if (r.error || r.status !== 0 || at < 0) {
      const why = r.error ? String(r.error.message) : r.signal ? `killed (${r.signal}) at the ${opts.timeoutMs} ms deadline` : `exit ${r.status}`;
      throw new Error(`the child browser did not answer: ${why}\n${out.slice(-3000)}`);
    }
    return JSON.parse((r.stdout ?? "").slice(at + MARK.length).split("\n")[0]!) as T;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
