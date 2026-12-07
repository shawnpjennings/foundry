// foundry-ut7 — the studio's driven states match the tables: `foundry check --states` finds no mismatch (CODE PASS).
// Codifies the acceptance criteria of foundry-ut7:
//   CODE PASS — id-named test: foundry check --states on the studio reports 0 state mismatches for all three presets
//   1. Root cause named (which component, which commit); the fix keeps the theme's focus border.
// Item 1 is a record in the bead's notes (d0dd221: the K3 Forms "Handle" input, aria-invalid; the invalid border
// came after the focus cells at equal specificity), not a behavior; "keeps the theme's focus border" is what the check
// below compares (VoiceBox's input focus cell: border colour = foreground).
//
// 2026-10-06. The bead found the mismatches with `foundry check --url <studio>?bundle=voicebox
// --bundle <preset> --scope [data-foundry-theme] --states` (8, on the Forms "Handle" input, one per pane). "The studio"
// is both of its views since decision 20 (2026-10-04): the kitchen sink (`/?bundle=<preset>`) and the Registries
// gallery (`&view=registries`), where the registry items moved. Each preset × view is audited with --states --json
// (the audit waits for data-sink="complete" itself, foundry-6as); the `states` list (mismatches only, CONTRACT § CLI)
// must be empty. Off-token values are not this bead's and are only logged.
// Time measured on this host (2026-10-05, load 3-11): the sink 54-100 s per preset, the gallery 398-633 s per
// preset; each check gets about 3× its worst case. The studio is apps/studio on 5190 (started if not up, stopped after).
// Run on HEAD e1da1b6 at this batch: all six read 0 state mismatches (and 0 off-token values): the sink in 48-55 s, the
// gallery in 357-390 s. One attempt at RawBlock's gallery failed before reading anything: "no element matches the scope
// [data-foundry-theme]" (the page had not drawn its panes within the audit's 30 s wait; the unrendered-page class of
// foundry-i9n / foundry-1ju), and read 0 mismatches when run again.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { ensureStudio, foundry, tmp, writePreset } from "./helpers/cli.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const VIEWS = [
  { name: "kitchen sink", query: "", timeoutMs: 5 * 60_000 },
  { name: "Registries gallery", query: "&view=registries", timeoutMs: 30 * 60_000 },
] as const;
const SCOPE = "[data-foundry-theme]";

let studio: { url: string; stop: () => void };
const dir = tmp("ut7");
const presetFile: Record<string, string> = {};

beforeAll(async () => {
  studio = await ensureStudio(90_000);
  for (const p of PRESETS) presetFile[p] = writePreset(p, dir);
}, 120_000);

afterAll(() => {
  studio?.stop();
  rmSync(dir, { recursive: true, force: true });
});

describe("foundry-ut7 CODE PASS — foundry check --states on the studio", () => {
  for (const view of VIEWS) {
    for (const p of PRESETS) {
      test(`${p}, ${view.name}: 0 state mismatches`, () => {
        const url = `${studio.url}/?bundle=${p}${view.query}`;
        const t0 = Date.now();
        const r = foundry(["check", "--url", url, "--bundle", presetFile[p]!, "--scope", SCOPE, "--states", "--json"], { timeoutMs: view.timeoutMs });
        let json: { states: { family: string; state: string; property: string; expected: string; actual: string; selector?: string }[]; offToken: unknown[] };
        try {
          json = JSON.parse(r.stdout);
        } catch {
          throw new Error(`foundry check --json did not print JSON (exit ${r.code}) for ${url}:\n${r.out.slice(-3000)}`);
        }
        console.log(`foundry-ut7: ${p} ${view.name}: ${json.states.length} state mismatches, ${json.offToken.length} off-token values, ${Math.round((Date.now() - t0) / 1000)} s`);
        expect(json.states.map((s) => `${s.family} ${s.state} ${s.property}${s.selector ? ` (${s.selector})` : ""}: expected ${s.expected}, got ${s.actual}`), `${url}: state mismatches`).toEqual([]);
      }, view.timeoutMs + 60_000);
    }
  }
});
