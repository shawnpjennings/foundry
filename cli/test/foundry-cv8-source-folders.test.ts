// foundry-cv8 — `foundry add` keeps a source's items, and the source's own primitives, in the source's folder (CODE PASS).
// Codifies the acceptance criteria of foundry-cv8:
//   CODE PASS — id-named test: foundry add @coss/p-button-1 in a throwaway copy writes under components/origin and
//               imports coss's own button, not core's
//   1. Same rule for assistant-ui components (components/assistant-ui) and Kibo.
// The bead (2026-10-05): coss particles and assistant-ui elements (registry:component) landed at
// components/<name>.tsx; coss particles' own @coss/button etc. were mapped onto the catalog's core ui files, so they
// import shadcn core's button, and coss-only primitives were written into components/ui as new "core" files. The
// hand-installed catalog keeps them under components/origin (particles in components/origin/particles, importing
// @foundry/catalog/components/origin/button).
//
// 2026-10-06. One throwaway copy of the checkout (cli/test/helpers/throwaway.ts; the owner decision
// 23's setting) with the catalog's own copy of each item removed, so each add installs:
//   coss         @coss/p-button-1                     removed: components/origin/particles/p-button-1.tsx
//   assistant-ui @assistant-ui/tooltip-icon-button    removed: components/assistant-ui/elements/tooltip-icon-button.tsx
//   Kibo         @kibo-ui/announcement                removed: components/kibo-ui/announcement/
// For each: the add exits 0 (with --patch only if the token discipline check is what failed); every component file it
// writes (new under packages/catalog/src/components) is under the source's folder (components/origin,
// components/assistant-ui, components/kibo-ui) — so nothing new lands at the components root or in components/ui. For
// coss (the CODE PASS line): the particle's `Button` import resolves to coss's own button,
// packages/catalog/src/components/origin/button, not to anything under components/ui. assistant-ui's and Kibo's items
// depend on shadcn core (tooltip, button, badge), whose catalog files they reuse; their imports are not judged here.
//
// EXPECTED RED (coss) until foundry-cv8 is fixed: on HEAD e1da1b6 at this batch the add exits 0 but writes the particle at
// components/p-button-1.tsx and reports "uses the catalog's core button.tsx (not the registry's copy; J12)". The
// assistant-ui and Kibo cases (item 1) pass: their files land under components/assistant-ui and components/kibo-ui.
// Network: the shadcn CLI, coss.com, r.assistant-ui.com, www.kibo-ui.com, npm (through bun's cache).
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";
import { ADD_TIMEOUT, addAsAPerson, catalogFiles, importsOf, newFiles, removeAll, resolveSpecifier, throwawayCopy } from "./helpers/throwaway.ts";

const COMPONENTS = "packages/catalog/src/components/";
const CASES = [
  { source: "coss", item: "@coss/p-button-1", folder: "origin", remove: `${COMPONENTS}origin/particles/p-button-1.tsx` },
  { source: "assistant-ui", item: "@assistant-ui/tooltip-icon-button", folder: "assistant-ui", remove: `${COMPONENTS}assistant-ui/elements/tooltip-icon-button.tsx` },
  { source: "Kibo", item: "@kibo-ui/announcement", folder: "kibo-ui", remove: `${COMPONENTS}kibo-ui/announcement` },
] as const;

const watch = reaper("cv8");
const copies: string[] = [];
let copy = "";

/** Add one item into the shared copy; returns the run and the component files it wrote. */
function addOne(item: string) {
  const before = catalogFiles(copy);
  const { plain, patched, final } = addAsAPerson(copy, item);
  const runs = `foundry add ${item}: exit ${plain.code}\n${plain.out.slice(-2500)}${patched ? `\n--- with --patch: exit ${patched.code}\n${patched.out.slice(-2500)}` : ""}`;
  const written = newFiles(copy, before).filter((f) => f.startsWith(COMPONENTS));
  console.log(`foundry-cv8: ${item}: exit ${final.code}; component files written: ${written.join(", ") || "none"}`);
  return { final, runs, written };
}

describe("[network] foundry-cv8 foundry add writes a source's items under its own folder", () => {
  beforeAll(() => {
    copy = throwawayCopy("cv8", { remove: CASES.map((c) => c.remove), track: watch.track });
    copies.push(copy);
  }, 10 * 60_000);

  afterAll(() => {
    removeAll(copies);
    watch.done();
  }, 2 * 60_000); // removing copies (node_modules included) can take longer than bun's 5 s hook default

  test("CODE PASS: @coss/p-button-1 writes under components/origin and imports coss's own button, not core's", () => {
    const { final, runs, written } = addOne("@coss/p-button-1");
    expect(final.code, runs).toBe(0);
    expect(written.length, `component files written\n${runs}`).toBeGreaterThan(0);
    expect(written.filter((f) => !f.startsWith(`${COMPONENTS}origin/`)), `component files written outside components/origin\n${runs}`).toEqual([]);
    const particle = written.find((f) => /\/p-button-1\.tsx$/.test(f));
    expect(particle, `p-button-1.tsx among the files written: ${written.join(", ")}`).toBeDefined();
    const imports = importsOf(join(copy, particle!)).map((i) => ({ ...i, to: resolveSpecifier(copy, particle!, i.spec) }));
    const button = imports.find((i) => i.names.includes("Button"));
    expect(button, `${particle} imports Button: ${JSON.stringify(imports)}`).toBeDefined();
    expect(button!.to, `${particle}: Button from "${button!.spec}"`).toBe(`${COMPONENTS}origin/button`);
    expect(imports.filter((i) => i.to?.startsWith(`${COMPONENTS}ui/`)).map((i) => i.spec), `${particle}: imports from core's components/ui`).toEqual([]);
  }, 2 * ADD_TIMEOUT + 60_000);

  for (const c of CASES.filter((x) => x.source !== "coss")) {
    test(`item 1: ${c.item} writes its components under components/${c.folder}`, () => {
      const { final, runs, written } = addOne(c.item);
      expect(final.code, runs).toBe(0);
      expect(written.length, `component files written\n${runs}`).toBeGreaterThan(0);
      expect(written.filter((f) => !f.startsWith(`${COMPONENTS}${c.folder}/`)), `component files written outside components/${c.folder}\n${runs}`).toEqual([]);
    }, 2 * ADD_TIMEOUT + 60_000);
  }
});
