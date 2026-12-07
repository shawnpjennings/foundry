// foundry-o3f — `foundry add` installs the six real registry items decision 23's run could not (CODE PASS).
// Codifies the acceptance criteria of foundry-o3f:
//   CODE PASS — id-named test: foundry add of each named item (bubble, pagination, color-picker, pill, tremor local
//               item, elements-image-generation) in a throwaway copy installs in the Base UI flavor and passes
//               discipline (with --patch where the item needs it)
//   1. discipline reads relative colours (oklch(from var(--x) …)) as readings, not literals.
//   2. --patch turns gradient colour stops and hsl() templates into roles, or reports exactly what it cannot.
//   3. The export transform compiles an element with a props spread and no className.
// Numbered items 1-3 are how the CODE PASS line gets met (bubble needs 1; color-picker, pill, the Tremor item and
// elements-image-generation need 2; pagination needs 3); the CODE PASS line is what is tested, item by item.
//
// 2026-10-06; decision 23 (2026-10-04: every registry item through `foundry add` in a
// throwaway copy; each must install in the Base UI flavor and pass its discipline check). The six are named in the bead
// from an earlier run (2026-10-05, 805 adds):
//   item                                      address                                         removed from the copy first
//   bubble                                    @shadcn/bubble                                  components/ui/bubble.tsx
//   pagination                                @shadcn/pagination                              components/ui/pagination.tsx
//   color-picker                              @kibo-ui/color-picker                           components/kibo-ui/color-picker/
//   pill                                      @kibo-ui/pill                                   components/kibo-ui/pill/
//   the Tremor local item                     packages/catalog/registries/tremor/tremor-charts.json (in the copy)
//                                                                                             components/tremor/, lib/tremor/
//   elements-image-generation                 @assistant-ui/elements-image-generation         components/assistant-ui/elements/image-generation.tsx
// The removal is the catalog's own hand-installed copy of the item (the copy is then a checkout without the item; see
// cli/test/helpers/throwaway.ts): with it in place an add meets the item's files and installs nothing.
//
// Per item, as a person runs it: `foundry add <item> --root <copy>`; when the token discipline check is what failed, the
// same with --patch. Then: exit 0; the report block (E9 AC 5) is printed; its `flavor:` line is Base UI (not Radix);
// every installed file exists, and the discipline script (the one foundry add runs) finds nothing in them.
//
// EXPECTED RED until foundry-o3f is fixed: on HEAD e1da1b6 (2026-10-06) each of the six fails as first found — bubble:
// --patch "not a colour Foundry can map to a role" (relative colours, item 1); pagination: "the registry export (E7)
// cannot compile … <a data-slot="pagination-link"> has no className before a props spread" (item 3); color-picker,
// pill, elements-image-generation: --patch "inside linear-gradient() / radial-gradient()", "not a single colour" (item 2);
// the Tremor item: --patch "a palette colour Foundry cannot read" (dark:text-gray-30, item 2). Note for the fix: Kibo publishes no base-vega style, and color-picker's
// upstream item depends on `radix-ui`, so foundry add reports it Radix whatever --patch does; this test requires the
// Base UI flavor, as the CODE PASS line and decision 23 say.
//
// Network: the shadcn CLI, ui.shadcn.com, www.kibo-ui.com, r.assistant-ui.com, npm (through bun's cache).
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";
import { ADD_TIMEOUT, addAsAPerson, disciplineOf, installedPaths, removeAll, reportBlock, throwawayCopy } from "./helpers/throwaway.ts";

const CAT = "packages/catalog/src";
const ITEMS: { name: string; address: (copy: string) => string; remove: string[] }[] = [
  { name: "bubble", address: () => "@shadcn/bubble", remove: [`${CAT}/components/ui/bubble.tsx`] },
  { name: "pagination", address: () => "@shadcn/pagination", remove: [`${CAT}/components/ui/pagination.tsx`] },
  { name: "color-picker", address: () => "@kibo-ui/color-picker", remove: [`${CAT}/components/kibo-ui/color-picker`] },
  { name: "pill", address: () => "@kibo-ui/pill", remove: [`${CAT}/components/kibo-ui/pill`] },
  {
    name: "the Tremor local item (tremor-charts.json)",
    address: (copy) => join(copy, "packages", "catalog", "registries", "tremor", "tremor-charts.json"),
    remove: [`${CAT}/components/tremor`, `${CAT}/lib/tremor`],
  },
  { name: "elements-image-generation", address: () => "@assistant-ui/elements-image-generation", remove: [`${CAT}/components/assistant-ui/elements/image-generation.tsx`] },
];

const watch = reaper("o3f");
const copies: string[] = [];
let copy = "";

describe("[network] foundry-o3f foundry add at scale: the six items decision 23 could not install", () => {
  beforeAll(() => {
    copy = throwawayCopy("o3f", { remove: ITEMS.flatMap((i) => i.remove), track: watch.track });
    copies.push(copy);
  }, 10 * 60_000);

  afterAll(() => {
    removeAll(copies);
    watch.done();
  }, 2 * 60_000); // removing copies (node_modules included) can take longer than bun's 5 s hook default

  for (const item of ITEMS) {
    test(`CODE PASS: ${item.name} installs in the Base UI flavor and passes discipline (with --patch where it needs it)`, () => {
      const address = item.address(copy);
      const { plain, patched, final } = addAsAPerson(copy, address);
      const runs = `foundry add ${address}: exit ${plain.code}\n${plain.out.slice(-2500)}${patched ? `\n--- with --patch: exit ${patched.code}\n${patched.out.slice(-2500)}` : ""}`;
      console.log(`foundry-o3f: ${item.name}: plain exit ${plain.code}${patched ? `, --patch exit ${patched.code}` : ""}`);
      expect(final.code, `${item.name} installs\n${runs}`).toBe(0);
      const block = reportBlock(final.stdout);
      expect(block, `${item.name}: the report block\n${runs}`).not.toBeNull();
      expect(block!.flavor, `${item.name}: flavor`).toMatch(/^Base UI/);
      expect(block!.flavor, `${item.name}: flavor`).not.toMatch(/Radix/i);
      const files = installedPaths(copy, block!.installed);
      expect(files.length, `${item.name}: installed files`).toBeGreaterThan(0);
      for (const f of files) expect(existsSync(f), `${item.name}: ${f} exists`).toBe(true);
      const d = disciplineOf(copy, files);
      expect(d.findings, `${item.name}: discipline findings in the installed files`).toEqual([]);
      expect(d.code, `${item.name}: discipline exit code`).toBe(0);
    }, 2 * ADD_TIMEOUT + 60_000);
  }
});
