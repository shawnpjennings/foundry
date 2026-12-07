// Builder's regression tests for foundry-8fm (found 2026-09-30), beside the code: the E10 proof
// page (design/registry/foundry-proof.json) drew only K1, so W-export's "every component from the kitchen sink is
// on it" could not hold once K2 landed. These pin, without network, that the page imports and draws every catalog
// entry but those added with `foundry add` (whose props the export cannot know; the page lists them by name), keeps
// the contract's proof ids, and carries nothing of Foundry's attributes. The locked oracle that renders it is
// cli/test/foundry-3ni-export-proof.test.ts (network).
import { describe, expect, test } from "bun:test";
import { CATALOG } from "./catalog-list.ts";
import { presets } from "./presets/index.ts";
import { exportRegistry } from "./registry/index.ts";
import { proofDependencies, proofModule, proofSource, proofUncovered } from "./registry/proof.ts";

const PRESETS = ["neutral", "rawblock", "voicebox"] as const;
const K_SOURCES = ["core", "origin", "kibo", "tremor", "assistant-ui"];
/** The contract's proof ids (e2e/helpers/CONTRACT.md § E10). */
const CONTRACT_IDS = [
  "proof-h1", "proof-body", "proof-button-primary", "proof-button-secondary", "proof-button-ghost", "proof-button-destructive",
  "proof-button-disabled", "proof-input", "proof-input-disabled", "proof-checkbox", "proof-radio", "proof-chip-filter",
  "proof-list-item", "proof-card", "proof-card-elevated", "proof-dialog-trigger", "proof-dialog", "proof-icon",
];

describe("foundry-8fm — the proof page draws every catalog entry (builder)", () => {
  test("every K1, K2 and K4 entry is imported from where its registry item installs it; only foundry-add items are not", () => {
    expect(proofUncovered().filter((c) => K_SOURCES.includes(c.source)).map((c) => c.name)).toEqual([]);
    for (const n of ["tabs", "table", "dialog", "dropdown-menu", "chart", "avatar", "progress", "blockquote", "item"])
      expect(CATALOG.some((c) => c.name === n)).toBe(true);
    // a hand-installed entry the page does not know would show up here
    expect(proofUncovered([...CATALOG, { name: "made-up", family: "x", source: "core", license: "MIT" }]).map((c) => c.name)).toEqual(["made-up"]);
  });

  test("each imported catalog module is drawn: some binding of its import line appears as a JSX element", () => {
    for (const p of PRESETS) {
      const src = proofSource(presets[p]);
      for (const c of CATALOG.filter((x) => K_SOURCES.includes(x.source))) {
        const line = new RegExp(`^import \\{([^}]*)\\} from "${proofModule(c).replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}"$`, "m").exec(src);
        expect({ p, entry: c.name, imported: !!line }).toEqual({ p, entry: c.name, imported: true });
        const bindings = line![1]!.split(",").map((s) => s.trim()).filter((s) => s && !s.startsWith("type "));
        // drawn as an element, or handed to one as a component (`components={{ Text: MarkdownText }}`)
        const drawn = bindings.filter((n) => new RegExp(`<${n}[\\s/>]|\\w:\\s*${n}\\b`).test(src));
        expect({ p, entry: c.name, drawn: drawn.length > 0 }).toEqual({ p, entry: c.name, drawn: true });
      }
    }
  });

  test("the K2 specimens carry their states and ids; the contract's ids are all there; the catalog's own dialog is the proof dialog", () => {
    const src = proofSource(presets.rawblock);
    for (const id of CONTRACT_IDS) expect(src).toContain(`id="${id}"`);
    for (const id of ["proof-tabs", "proof-tabs-line", "proof-list", "proof-table", "proof-chart", "proof-avatar", "proof-progress", "proof-blockquote", "proof-dropdown-menu-trigger", "proof-separator", "proof-separator-vertical", "proof-slider"])
      expect(src).toContain(`id="${id}"`);
    expect(src).toContain('<DialogContent id="proof-dialog">');
    expect(src).not.toContain("@base-ui/react/dialog");
    for (const state of ['<TabsList variant="line">', '<TabsTrigger value="both" disabled>', 'data-state={r.selected ? "selected" : undefined}', "<DropdownMenuCheckboxItem defaultChecked>", "<AvatarBadge />", "<Progress value={100}>", 'orientation="vertical"'])
      expect(src).toContain(state);
    expect(src).toContain('className="text-h1"');
  });

  test("the proof item: its own npm dependencies with the catalog's ranges, no Foundry attribute, no inline <style> from the chart", () => {
    expect(proofDependencies()).toEqual(["@assistant-ui/react@^0.15.22", "@iconify/react@^6.0.2", "recharts@^2.15.4"]);
    for (const p of PRESETS) {
      const item = JSON.parse(exportRegistry(presets[p])["design/registry/foundry-proof.json"]!);
      expect(item.dependencies).toEqual(proofDependencies());
      const code = String(item.files[0].content).replace(/^\s*\/\/.*$/gm, "");
      expect(code).not.toMatch(/data-foundry|data-force-state|data-family|data-mode=/);
      // ChartContainer writes a <style> only for a config entry with a colour (E10 test 4 allows the project's sheets only)
      const config = /const FORMATS = \{([\s\S]*?)\} satisfies ChartConfig/.exec(code)?.[1] ?? "";
      expect(config.length).toBeGreaterThan(0);
      expect(config).not.toMatch(/\b(color|theme)\s*:/);
    }
  });
});
