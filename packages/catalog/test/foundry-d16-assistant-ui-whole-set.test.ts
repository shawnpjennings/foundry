// foundry-d16 — assistant-ui, the owner's 149 elements, checked name by name (CODE PASS).
// Codifies the acceptance criteria of foundry-d16:
//   CODE PASS — id-named test: every element in the owner's list (149) is
//   installed, compared name by name against that list; a count alone does not pass.
//   4. Each added item is in the registry export (E10 re-run is the export proof's own test).
// The list is the repo's dated copy, packages/catalog/registries/assistant-ui/chosen-elements-2026-10-02.txt
// (`<slug>\t<title>`). What each element installs is the install's map, chosen-elements-map.md (one row per slug: the
// registry item(s) its page installs and their catalog names; 29 elements are modes or compositions of an item:
// elements-composer, elements-voice, generative-ui). Every slug must have a row naming at least one item, and every
// catalog name in it must be an assistant-ui catalog entry with its file and its item in each preset's export.
// The BROWSER half is e2e/specs/foundry-d16-assistant-ui-whole-set.spec.ts. Written
// 2026-10-04.
import { describe, expect, test } from "bun:test";
import { auiElements, names } from "../../../e2e/helpers/snapshots.ts";
import { wholeSetFailures } from "./helpers/whole-set.ts";

const els = auiElements();
const bySlug = new Map(els.map((e) => [e.slug, e]));

describe("foundry-d16 CODE PASS — the owner's assistant-ui elements, name by name", () => {
  test("the list is read from its file: 149 elements, each slug and title once", () => {
    expect(els.length).toBe(149);
    expect(new Set(els.map((e) => e.slug)).size).toBe(149);
    expect(new Set(els.map((e) => e.title)).size).toBe(149);
  });

  test("every element has a row in chosen-elements-map.md naming the registry item(s) it installs", () => {
    const unmapped = els.filter((e) => !e.items.length).map((e) => e.slug);
    expect(unmapped, "elements with no item in the map").toEqual([]);
  });

  test("every catalog name an element installs is an assistant-ui entry with its file and its item in each preset's export", () => {
    const bad = wholeSetFailures("assistant-ui", els.map((e) => e.slug), { catalogNames: (s) => bySlug.get(s)?.catalogNames ?? [] });
    expect(bad, `offered ${els.length}; missing: ${names([...new Set(bad.map((b) => b.split(":")[0]!))])}`).toEqual([]);
  });
});
