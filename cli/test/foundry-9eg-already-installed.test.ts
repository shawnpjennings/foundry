// foundry-9eg — `foundry add` of an item whose files are already present says so and succeeds (CODE PASS).
// Codifies the acceptance criteria of foundry-9eg:
//   CODE PASS — id-named test: foundry add of an item whose files are already present reports 'already installed' and
//               exits 0
// The bead (2026-10-05): 15 assistant-ui items (agent-status, thread-list, elements-reasoning, reasoning,
// conversation-map, context-display, attachment, follow-up-suggestions, tool-fallback, tool-group, image, file,
// directive-text, markdown-text, tooltip-icon-button) were already in place as another item's dependency, and foundry add
// failed them with "the shadcn CLI installed no file".
//
// 2026-10-06. Two cases, each in a throwaway copy of the checkout
// (cli/test/helpers/throwaway.ts; decision 23's setting):
// 1. The bead's mechanism, with local fixture items (fixtures/registry/foundry-9eg-*.json, in no install set; shaped like
//    assistant-ui's elements: registry:component under components/assistant-ui/elements). The copy's
//    packages/catalog/components.json maps the `@assistant-ui` namespace to this test's item server (the shadcn CLI's own
//    `registries` mechanism, as E9's test does for `@kibo-ui`). `foundry add @assistant-ui/foundry-9eg-uses-base`
//    installs it and, as its dependency, foundry-9eg-base; then `foundry add @assistant-ui/foundry-9eg-base`, whose
//    files are now present, must exit 0 and print "already installed".
// 2. One of the bead's 15, from the real registry: markdown-text brings tooltip-icon-button as its dependency; then
//    `foundry add @assistant-ui/tooltip-icon-button` must exit 0 and print "already installed". The catalog's own copies
//    of both (and of the hook markdown-text brings) are removed from the copy first, so the first add installs them.
// Each add runs as a person runs it (plain; again with --patch only when the token discipline check is what failed). A
// precondition in each case checks the dependency's file really is in place after the first add, so a red result is the
// second add's, not the setup's.
//
// EXPECTED RED until foundry-9eg is fixed: the second add fails "the shadcn CLI installed no file" (observed at this batch).
// Network: the shadcn CLI and npm; case 2 also r.assistant-ui.com.
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { reaper } from "../../e2e/helpers/scratch.ts";
import { ADD_TIMEOUT, addAsAPerson, catalogFiles, mapNamespace, removeAll, serveItems, throwawayCopy } from "./helpers/throwaway.ts";

const root = join(import.meta.dir, "..", "..");
const fixture = (name: string) => JSON.parse(readFileSync(join(root, "fixtures", "registry", `${name}.json`), "utf8")) as { name: string; files: { path: string }[] };
const BASE = fixture("foundry-9eg-base");
const USES = fixture("foundry-9eg-uses-base");
const EL = "packages/catalog/src/components/assistant-ui/elements";

const watch = reaper("9eg");
const copies: string[] = [];
let server: { port: number; stop: () => void } | undefined;

describe("[network] foundry-9eg foundry add of an item already in place", () => {
  beforeAll(async () => {
    const items: Record<string, unknown> = {};
    for (const it of [BASE, USES]) {
      items[`/r/${it.name}.json`] = it;
      items[`/r/styles/base-vega/${it.name}.json`] = it;
    }
    server = await serveItems(items);
  }, 90_000);

  afterAll(() => {
    server?.stop();
    removeAll(copies);
    watch.done();
  }, 2 * 60_000); // removing copies (node_modules included) can take longer than bun's 5 s hook default

  test("CODE PASS: an item installed earlier as another item's dependency (fixture items): 'already installed', exit 0", () => {
    const copy = throwawayCopy("9eg-fixture", { track: watch.track });
    copies.push(copy);
    mapNamespace(copy, "@assistant-ui", `http://localhost:${server!.port}/r/{name}.json`);

    const first = addAsAPerson(copy, `@assistant-ui/${USES.name}`).final;
    expect(first.code, `setup: foundry add @assistant-ui/${USES.name}\n${first.out.slice(-3000)}`).toBe(0);
    const baseFile = [...catalogFiles(copy)].find((f) => f.endsWith(`/${BASE.name}.tsx`));
    expect(baseFile, `setup: ${BASE.name}.tsx is in place after the first add (as its dependency); catalog files named 9eg: ${[...catalogFiles(copy)].filter((f) => f.includes("9eg")).join(", ")}`).toBeDefined();

    const again = addAsAPerson(copy, `@assistant-ui/${BASE.name}`).final;
    console.log(`foundry-9eg: fixture: second add exit ${again.code}`);
    expect(again.out, `foundry add @assistant-ui/${BASE.name} (files present):\n${again.out.slice(-3000)}`).toMatch(/already installed/i);
    expect(again.code, `foundry add @assistant-ui/${BASE.name} (files present):\n${again.out.slice(-3000)}`).toBe(0);
    expect(existsSync(join(copy, baseFile!)), `${baseFile} still in place`).toBe(true);
  }, 2 * ADD_TIMEOUT + 10 * 60_000);

  test("CODE PASS: one of the bead's 15 — tooltip-icon-button after markdown-text brought it (real registry): 'already installed', exit 0", () => {
    const copy = throwawayCopy("9eg-real", {
      remove: [`${EL}/markdown-text.tsx`, `${EL}/tooltip-icon-button.tsx`, "packages/catalog/src/hooks/use-copy-to-clipboard.ts"],
      track: watch.track,
    });
    copies.push(copy);

    const first = addAsAPerson(copy, "@assistant-ui/markdown-text").final;
    expect(first.code, `setup: foundry add @assistant-ui/markdown-text\n${first.out.slice(-3000)}`).toBe(0);
    expect(existsSync(join(copy, EL, "tooltip-icon-button.tsx")), "setup: tooltip-icon-button.tsx is in place after markdown-text's add (as its dependency)").toBe(true);

    const again = addAsAPerson(copy, "@assistant-ui/tooltip-icon-button").final;
    console.log(`foundry-9eg: real: second add exit ${again.code}`);
    expect(again.out, `foundry add @assistant-ui/tooltip-icon-button (files present):\n${again.out.slice(-3000)}`).toMatch(/already installed/i);
    expect(again.code, `foundry add @assistant-ui/tooltip-icon-button (files present):\n${again.out.slice(-3000)}`).toBe(0);
  }, 2 * ADD_TIMEOUT + 10 * 60_000);
});
