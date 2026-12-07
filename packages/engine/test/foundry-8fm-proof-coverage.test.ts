// foundry-8fm — the E10 proof page draws every catalog component (CODE PASS).
// Codifies the acceptance criteria of foundry-8fm:
//   CODE PASS — the proof page renders every catalog entry (K1 + K2 + registry items) with its proof ids;
//   cli/test/foundry-3ni-export-proof.test.ts stays green; W-export walk step passes for all presets.
//   1. E10's audit still 0 off-token / 0 state mismatches per preset (cli/test/foundry-3ni-export-proof.test.ts).
// Promoted from the builder's packages/engine/src/foundry-8fm-proof-coverage-extras.test.ts, and
// written against the public API only (exportRegistry, the catalog list): for every catalog entry, the module its
// registry item installs (the item's first file's target: `@ui/x.tsx` → `@/components/ui/x`, `@components/p.tsx` →
// `@/components/p`) is imported by the proof page and drawn there. The page is rendered in a clean project, with
// every proof id, by the W-export walk (e2e/specs/foundry-3ni-walk.spec.ts, which checks the K2 ids too) and by E10
// (cli/test/foundry-3ni-export-proof.test.ts); both need the network, so this file holds the static half.
// Written 2026-10-02.
import { describe, expect, test } from "bun:test";
import { catalogPkg, engine, PRESETS } from "./helpers/engine.ts";

/** The contract's proof ids (e2e/helpers/CONTRACT.md § E10) and the K2 specimens' (foundry-8fm). */
const CONTRACT_IDS = [
  "proof-h1", "proof-body", "proof-button-primary", "proof-button-secondary", "proof-button-ghost", "proof-button-destructive",
  "proof-button-disabled", "proof-input", "proof-input-disabled", "proof-checkbox", "proof-radio", "proof-chip-filter",
  "proof-list-item", "proof-card", "proof-card-elevated", "proof-dialog-trigger", "proof-dialog", "proof-icon",
];
const K2_IDS = ["proof-tabs", "proof-list", "proof-table", "proof-chart", "proof-avatar", "proof-progress", "proof-blockquote", "proof-dropdown-menu-trigger"];

const catalog = catalogPkg.catalog as { name: string; family: string; source: string }[];
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");

/** The module path the proof page imports an installed item from. */
function moduleOf(target: string): string {
  const t = target.replace(/\.(tsx|ts)$/, "");
  if (t.startsWith("@ui/")) return `@/components/ui/${t.slice(4)}`;
  if (t.startsWith("@components/")) return `@/components/${t.slice(12)}`;
  throw new Error(`unexpected registry target ${target}`);
}

function proofOf(preset: string) {
  const files = engine.exportRegistry(engine.presets[preset]) as Record<string, string>;
  const item = JSON.parse(files["design/registry/foundry-proof.json"]!);
  return { files, item, code: String(item.files[0].content) };
}

describe("foundry-8fm CODE PASS — every catalog entry is on the proof page", () => {
  test("the catalog has its K1, K2 and registry entries (the list the page must cover)", () => {
    expect(catalog.length).toBeGreaterThanOrEqual(40);
    expect([...new Set(catalog.map((c) => c.source))].sort()).toEqual(["assistant-ui", "core", "kibo", "origin", "tremor"]);
    for (const k2 of ["tabs", "table", "dialog", "dropdown-menu", "chart", "avatar", "progress", "blockquote", "item"]) expect(catalog.some((c) => c.name === k2), k2).toBe(true);
  });

  for (const preset of PRESETS) {
    test(`${preset}: each catalog entry's installed module is imported by the proof page and drawn on it`, () => {
      const { files, code } = proofOf(preset);
      const missing: string[] = [];
      for (const c of catalog) {
        const item = files[`design/registry/${c.name}.json`];
        if (!item) { missing.push(`${c.name}: no registry item`); continue; }
        const target = JSON.parse(item).files[0].target as string;
        const mod = moduleOf(target);
        const line = new RegExp(`^import \\{([^}]*)\\} from "${escape(mod)}"$`, "m").exec(code);
        if (!line) { missing.push(`${c.name}: not imported (${mod})`); continue; }
        const bindings = line[1]!.split(",").map((s) => s.trim()).filter((s) => s && !s.startsWith("type "));
        const drawn = bindings.some((n) => new RegExp(`<${n}[\\s/>]|\\w:\\s*${n}\\b`).test(code));
        if (!drawn) missing.push(`${c.name}: imported from ${mod} but never drawn`);
      }
      expect(missing).toEqual([]);
    });

    test(`${preset}: the contract's proof ids and the K2 specimens' ids are on the page`, () => {
      const { code } = proofOf(preset);
      for (const id of [...CONTRACT_IDS, ...K2_IDS]) expect(code, id).toContain(`id="${id}"`);
    });

    test(`${preset}: the proof page carries nothing of Foundry (no data-foundry*, data-force-state or data-mode)`, () => {
      const { code } = proofOf(preset);
      expect(code.replace(/^\s*\/\/.*$/gm, "")).not.toMatch(/data-foundry|data-force-state|data-mode=/);
    });
  }
});
