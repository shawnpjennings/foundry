// foundry-edl — the shape check catches Tailwind's bare `rounded` (CODE PASS).
// Codifies the acceptance criteria of foundry-edl:
//   CODE PASS — discipline --shape flags bare 'rounded' (and rounded-t/-b/-l/-r without a size); the catalog sweep is
//   clean or each kept case listed.
// A bare `rounded` is Tailwind's fixed 0.25rem (4px) corner, whatever the theme's radius: the same class of finding as
// `rounded-[6px]` (foundry-2w6). Side and corner forms without a size (`rounded-t`, `-b`, `-l`, `-r`, `-tl`, …, `-s`,
// `-e`) are the same 4px. What reads the theme stays clean: the radius ladder (`rounded-md`), a variable, zero.
// The sweep: `bun run discipline --shape` over packages/catalog/src exits 0 (the findings it keeps on purpose are
// listed in scripts/discipline.ts SHAPE_KEPT and docs/registries.md § Shape sweep, not printed).
// Written 2026-10-04.
import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..", "..");
const temp = mkdtempSync(join(tmpdir(), "foundry-edl-"));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const shape = (...paths: string[]) => {
  const r = Bun.spawnSync(["bun", "run", "discipline", "--shape", ...paths], { cwd: root, stdout: "pipe", stderr: "pipe", timeout: 120_000 });
  return { code: r.exitCode ?? -1, out: r.stdout.toString() + r.stderr.toString() };
};
const write = (name: string, text: string) => { const f = join(temp, name); writeFileSync(f, text); return f; };
const finding = (out: string, file: string, line: number, value: string) =>
  out.split("\n").some((l) => l.includes(`${file.split("/").pop()}:${line} `) && new RegExp(`(^|\\s)${value.replace(/[-[\]]/g, "\\$&")}(\\s|$)`).test(l.split(`:${line} `)[1] ?? ""));

describe("foundry-edl CODE PASS — bare rounded is a finding", () => {
  test("bare `rounded` is flagged with file and line, in a class list and under a variant", () => {
    const f = write("bare.tsx", [
      'export const A = () => <div className="rounded border p-2" />;',
      'export const B = () => <div className="hover:rounded p-2" />;',
    ].join("\n"));
    const r = shape(f);
    expect(r.code, r.out).toBe(1);
    expect(finding(r.out, f, 1, "rounded"), r.out).toBe(true);
    expect(finding(r.out, f, 2, "hover:rounded"), r.out).toBe(true);
  });

  test("the side and corner forms without a size are flagged: rounded-t, -b, -l, -r (and -tl, -br, -s, -e)", () => {
    const forms = ["rounded-t", "rounded-b", "rounded-l", "rounded-r", "rounded-tl", "rounded-br", "rounded-s", "rounded-e"];
    const f = write("sides.tsx", forms.map((c, i) => `export const S${i} = () => <div className="${c} p-2" />;`).join("\n"));
    const r = shape(f);
    expect(r.code, r.out).toBe(1);
    const missed = forms.filter((c, i) => !finding(r.out, f, i + 1, c));
    expect(missed, r.out).toEqual([]);
  });

  test("control: what reads the theme is still clean (the ladder, a variable, zero, rounded-none, a sized side)", () => {
    const f = write("reads.tsx", 'export const A = () => <div className="rounded-md rounded-t-lg rounded-(--radius) rounded-[calc(var(--radius)*2)] rounded-none rounded-b-none p-2" />;\n');
    const r = shape(f);
    expect(r.code, r.out).toBe(0);
  });

  test("the catalog sweep is clean: bun run discipline --shape on packages/catalog/src reports 0 findings (kept cases are listed, not printed)", () => {
    const r = shape();
    expect(r.code, r.out.slice(-3000)).toBe(0);
    expect(r.out).toMatch(/discipline --shape: 0 findings/);
  }, 150_000);
});
