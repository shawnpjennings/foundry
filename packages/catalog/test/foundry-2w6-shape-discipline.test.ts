// foundry-2w6 — a hard-coded corner, case or font in a catalog or registry component is caught (CODE PASS).
// Codifies the acceptance criteria of foundry-2w6:
//   CODE PASS — discipline check extended (or a unit test) flags a hardcoded rounded-full / fixed radius in catalog
//   and registry items; bun test passes.
//   1. The approval card's actions are the catalog's buttons (primary and ghost), or read the same tokens and variants.
//   2. A sweep of every installed registry item for hardcoded radius, case and font; findings listed in
//      docs/registries.md.
// The check is `bun run discipline --shape [paths…]` (scripts/discipline.ts): `<file>:<line> <value>` per finding,
// exit 1 on any, 0 on none; with no paths it reads packages/catalog/src and passes over the findings the sweep keeps
// on purpose. These tests feed it components that pin a shape and ones that read the theme, run it on the catalog,
// and read the approval card and the sweep's record.
// Written 2026-10-02.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..", "..");
const temp = mkdtempSync(join(tmpdir(), "foundry-2w6-"));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const shape = (...paths: string[]) => {
  const r = Bun.spawnSync(["bun", "run", "discipline", "--shape", ...paths], { cwd: root, stdout: "pipe", stderr: "pipe", timeout: 60_000 });
  return { code: r.exitCode ?? -1, out: r.stdout.toString() + r.stderr.toString() };
};
const write = (name: string, text: string) => { const f = join(temp, name); writeFileSync(f, text); return f; };
const finding = (out: string, file: string, line: number, value: string) =>
  out.split("\n").some((l) => l.includes(`${file.split("/").pop()}:${line} `) && l.toLowerCase().includes(value.toLowerCase()));

describe("foundry-2w6 CODE PASS — the shape check", () => {
  test("a pill (rounded-full) in a component is a finding, with its file and line", () => {
    const f = write("pill.tsx", [
      'export function Pill() {',
      '  return <button className="inline-flex rounded-full px-3">Allow once</button>;',
      '}',
    ].join("\n"));
    const r = shape(f);
    expect(r.code, r.out).toBe(1);
    expect(finding(r.out, f, 2, "rounded-full"), r.out).toBe(true);
  });

  test("a fixed radius is a finding: rounded-[<length>], and border-radius in CSS or a style object", () => {
    const tsx = write("fixed.tsx", [
      'export const A = () => <div className="rounded-[6px]" />;',
      'export const B = () => <div style={{ borderRadius: "12px" }} />;',
    ].join("\n"));
    const css = write("fixed.css", [".chip {", "  border-radius: 999px;", "}"].join("\n"));
    const r = shape(tsx, css);
    expect(r.code, r.out).toBe(1);
    expect(finding(r.out, tsx, 1, "rounded-[6px]"), r.out).toBe(true);
    expect(finding(r.out, tsx, 2, "12px"), r.out).toBe(true);
    expect(finding(r.out, css, 2, "999px"), r.out).toBe(true);
  });

  test("a pinned label case or font is a finding (uppercase, font-serif, a named family)", () => {
    const f = write("type.tsx", [
      'export const A = () => <span className="uppercase">Deny</span>;',
      'export const B = () => <span className="font-serif">Deny</span>;',
      'export const C = () => <span className="font-[Inter]">Deny</span>;',
    ].join("\n"));
    const r = shape(f);
    expect(r.code, r.out).toBe(1);
    for (const [line, v] of [[1, "uppercase"], [2, "font-serif"], [3, "font-[Inter]"]] as const) expect(finding(r.out, f, line, v), r.out).toBe(true);
  });

  test("what reads the theme is not a finding: the radius ladder, a variable, zero, the bundle's font utilities", () => {
    const f = write("reads.tsx", [
      'export const A = () => <button className="rounded-md rounded-(--radius) rounded-none font-sans font-heading font-semibold">Ok</button>;',
      'export const B = () => <div style={{ borderRadius: "var(--radius)" }} />;',
    ].join("\n"));
    const r = shape(f);
    expect(r.code, r.out).toBe(0);
  });

  test("the catalog and its installed registry items pass (the findings kept on purpose are recorded, not printed)", () => {
    const r = shape();
    expect(r.code, r.out).toBe(0);
    expect(r.out).toMatch(/discipline --shape: 0 findings/);
  });

  test("AC 1: the approval card's actions are the catalog's Button (ghost Deny, primary Allow once), with no pinned shape", () => {
    const card = join(root, "packages/catalog/src/components/assistant-ui/elements/approval-card.tsx");
    const src = readFileSync(card, "utf8");
    expect(src).toMatch(/import \{ Button \} from "@foundry\/catalog\/components\/ui\/button"/);
    expect(src).toMatch(/<Button[^>]*variant="ghost"[^>]*onClick=\{onDeny\}/);
    expect(src).toMatch(/<Button(?![^>]*variant=)[^>]*onClick=\{onAllowOnce\}/);
    const r = shape(card);
    expect(r.code, r.out).toBe(0);
  });

  test("AC 2: docs/registries.md records the shape sweep and what was done with each finding", () => {
    const doc = readFileSync(join(root, "docs/registries.md"), "utf8");
    const sweep = doc.split(/^## Shape sweep/m)[1] ?? "";
    expect(sweep.length, "a Shape sweep section").toBeGreaterThan(0);
    expect(sweep).toContain("approval-card.tsx");
    expect(sweep).toMatch(/\*\*fixed\*\*/);
    expect(sweep).toMatch(/discipline --shape/);
  });
});
