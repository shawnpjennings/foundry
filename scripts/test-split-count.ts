/**
 * bun test's own counts for one test file (foundry-hjc). Its summary is the last "N pass" block on stderr, ending at
 * "Ran N tests". Whatever a test prints itself (a nested `bun test` run's summary, as foundry-l0v's gate fixture does)
 * comes earlier and is not counted. A line bun omits (it prints "N skip" only when there are skips) counts as 0.
 */
export function counts(stdout: string, stderr: string): { pass: number; fail: number; skip: number } {
  const src = /^\s*\d+ pass$/m.test(stderr) ? stderr : stdout + stderr;
  const starts = [...src.matchAll(/^\s*\d+ pass$/gm)];
  const block = starts.length ? src.slice(starts.at(-1)!.index).split(/^Ran \d+ tests?\b/m)[0]! : "";
  const n = (k: string) => Number(new RegExp(`^\\s*(\\d+) ${k}$`, "m").exec(block)?.[1] ?? 0);
  return { pass: n("pass"), fail: n("fail"), skip: n("skip") };
}
