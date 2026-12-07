// foundry-wg8 — the token discipline reads a colour inside a url() data URI (CODE PASS).
// Codifies the acceptance criteria of foundry-wg8:
//   CODE PASS — id-named test: `bun run discipline` on a component whose style value is a url() data URI holding a
//               literal colour (`url("data:image/svg+xml;utf8,<svg …><rect fill='#0000ff'/></svg>")`) prints
//               `<file>:<line> #0000ff` and exits non-zero; `foundry add --patch` of an item carrying it exits
//               non-zero, reverts, and lists it with file and line (E9 AC 6); a url(#id) reference is not a finding
// 2026-10-11. The discipline script is run the way `bun run discipline` runs it
// (`bun scripts/discipline.ts <paths>`) on files this test writes; the add is a local registry item file (no registry
// server needed) into a throwaway copy of the checkout (cli/test/helpers/throwaway.ts), with --patch. "Reverts": the
// copy's git status after the failed add equals its status before.
// Network: `foundry add` runs the shadcn CLI (npx) and the copy's `bun install` (bun's cache).
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";
import { root, sh, tmp } from "./helpers/cli.ts";
import { ADD_TIMEOUT, addInto, removeAll, throwawayCopy } from "./helpers/throwaway.ts";

const DATA_URI = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='8'><rect fill='#0000ff' width='8' height='8'/></svg>")`;
/** A component whose only colour is inside a data URI (line 3), beside a url(#id) paint reference (line 6). */
const COMPONENT = [
  `export function DataUriSwatch({ children }: { children?: unknown }) {`,
  `  return (`,
  `    <div style={{ backgroundImage: ${JSON.stringify(DATA_URI)} }}>`,
  `      <svg width="8" height="8">`,
  `        <defs><linearGradient id="wg8-grad"><stop offset="0" stopColor="currentColor" /></linearGradient></defs>`,
  `        <rect width="8" height="8" style={{ fill: "url(#wg8-grad)" }} />`,
  `      </svg>`,
  `      {children as any}`,
  `    </div>`,
  `  );`,
  `}`,
  ``,
].join("\n");
/** Only a url(#id) reference: no finding. */
const REFERENCE_ONLY = [
  `export function Ref() {`,
  `  return <svg width="8" height="8"><rect width="8" height="8" style={{ fill: "url(#wg8-grad)", stroke: "url(#wg8-grad)" }} /></svg>;`,
  `}`,
  ``,
].join("\n");

const dir = tmp("wg8");
const watch = reaper("wg8");
const copies: string[] = [];
const discipline = (...files: string[]) => sh(["bun", join(root, "scripts", "discipline.ts"), ...files], { cwd: root, timeoutMs: 120_000 });

afterAll(() => {
  removeAll(copies);
  rmSync(dir, { recursive: true, force: true });
  watch.done();
}, 2 * 60_000);

describe("foundry-wg8: a colour inside a url() data URI", () => {
  test("discipline prints <file>:<line> #0000ff for the data-URI colour and exits non-zero", () => {
    const file = join(dir, "data-uri-swatch.tsx");
    writeFileSync(file, COMPONENT);
    const r = discipline(file);
    console.log(`foundry-wg8: discipline: exit ${r.code}\n${r.out.trim()}`);
    expect(r.code, `discipline exit code\n${r.out}`).not.toBe(0);
    expect(r.stdout, "the finding, as <file>:<line> #0000ff (line 3)").toContain(`${file}:3 #0000ff`);
    expect(r.stdout, "the url(#id) reference on line 6 is not a finding").not.toMatch(new RegExp(`${file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:6 `));
  });

  test("a url(#id) reference alone is not a finding (exit 0)", () => {
    const file = join(dir, "reference-only.tsx");
    writeFileSync(file, REFERENCE_ONLY);
    const r = discipline(file);
    expect(r.code, `discipline on url(#id) only\n${r.out}`).toBe(0);
    expect(r.stdout, "no findings").not.toMatch(/reference-only\.tsx:\d+/);
  });

  test("[network] foundry add --patch of an item carrying it exits non-zero, reverts, and lists it with file and line", () => {
    const item = {
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      name: "wg8-data-uri-swatch",
      type: "registry:ui",
      title: "WG8 Data URI Swatch",
      description: "foundry-wg8: a colour inside a data URI background.",
      dependencies: [],
      registryDependencies: [],
      files: [{ path: "registry/ui/wg8-data-uri-swatch.tsx", type: "registry:ui", content: COMPONENT }],
    };
    const itemFile = join(dir, "wg8-data-uri-swatch.json");
    mkdirSync(dir, { recursive: true });
    writeFileSync(itemFile, `${JSON.stringify(item, null, 2)}\n`);
    const copy = throwawayCopy("wg8", { track: watch.track });
    copies.push(copy);
    const status = () => sh(["git", "status", "--porcelain"], { cwd: copy }).stdout;
    const before = status();
    const r = addInto(copy, [itemFile, "--patch"]);
    console.log(`foundry-wg8: foundry add --patch: exit ${r.code}\n${r.out.slice(-1500)}`);
    expect(r.code, `foundry add <item> --patch\n${r.out}`).not.toBe(0);
    expect(r.out, "listed with file and line").toMatch(/wg8-data-uri-swatch\.tsx:3\s+[^\n]*(#0000ff|data:image)/);
    expect(status(), "the copy is as it was (nothing half-added)").toBe(before);
  }, ADD_TIMEOUT + 10 * 60_000);
});
