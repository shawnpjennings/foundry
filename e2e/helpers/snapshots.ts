// The approved install sets, name by name (decisions 15 and 16, 2026-10-03; the rule "whole set,
// checked by name"). Each first-class source's set is a dated snapshot of its live index in
// packages/catalog/registries/ (README-snapshots.md); these readers give the tests the names in those FILES, so a test
// compares item by item and a count alone never passes. Plain Node (no browser): used by the catalog's unit tests
// (bun) and by the Playwright specs that read the Registries gallery.
//
// How a person reads each name on screen, and how the catalog names it (both as built):
// - shadcn core (foundry-77j): the kitchen sink, a sub-heading with the component's name; catalog name = the item.
//   `form` is the owner's one approved exclusion (decision 16, "empty upstream"): 62 of 63.
// - Origin UI / coss ui (foundry-qwt): the gallery caption `@coss/<name>`; catalog name `<name>` or `origin-<name>`
//   where shadcn core has the name.
// - Kibo UI (foundry-mnp): `@kibo-ui/<name>`; catalog `<name>` or `kibo-<name>`.
// - Tremor (foundry-eh9): the snapshot is the repo tree's PascalCase directories; the caption is `tremor/<kebab>`;
//   catalog `<kebab>` or `tremor-<kebab>`.
// - assistant-ui (foundry-d16): the owner's 149 elements `<slug>\t<title>`; the caption's name is the owner's title, its code the
//   registry item(s) the element's page installs (chosen-elements-map.md); catalog names are the map's bracketed names.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const SNAPSHOTS = join(repoRoot, "packages", "catalog", "registries");

/** The non-empty lines of a snapshot file, trimmed, in order. Throws when the file is missing. */
export function snapshotLines(rel: string): string[] {
  return readFileSync(join(SNAPSHOTS, rel), "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
}

/** owner-approved named exclusions, with the reason (decision 16). Never implied by a number. */
export const EXCLUSIONS: Record<string, Record<string, string>> = {
  shadcn: { form: "empty upstream: the base-vega item has no files and no dependencies (decision 16, 2026-10-03)" },
};

/** PascalCase → kebab-case ("SelectNative" → "select-native"). */
export const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

export type Source = "shadcn" | "coss-ui" | "coss-particles" | "kibo" | "tremor" | "assistant-ui";

/** The dated file each set is read from. */
export const SNAPSHOT_FILE: Record<Source, string> = {
  shadcn: "shadcn/items-2026-10-02.txt",
  "coss-ui": "coss/ui-2026-10-02.txt",
  "coss-particles": "coss/particles-2026-10-02.txt",
  kibo: "kibo/items-2026-10-02.txt",
  tremor: "tremor/components-ca4d588.txt",
  "assistant-ui": "assistant-ui/chosen-elements-2026-10-02.txt",
};

/** Every name in the snapshot (assistant-ui: the slug), exclusions not removed. */
export function snapshotNames(source: Source): string[] {
  const lines = snapshotLines(SNAPSHOT_FILE[source]);
  if (source === "assistant-ui") return lines.map((l) => l.split("\t")[0]!.trim());
  if (source === "tremor") return lines.map(kebab);
  return lines;
}

/** The approved set: the snapshot's names minus the named exclusions. */
export function approvedNames(source: Source): string[] {
  const ex = EXCLUSIONS[source] ?? {};
  return snapshotNames(source).filter((n) => !(n in ex));
}

/** The label a person reads in the Registries gallery under the item's caption (its `code`). */
export function galleryLabel(source: Exclude<Source, "shadcn" | "assistant-ui">, name: string): string {
  if (source === "kibo") return `@kibo-ui/${name}`;
  if (source === "tremor") return `tremor/${name}`;
  return `@coss/${name}`;
}

/** The catalog's prefix for a name shadcn core already has ("an item's name is its file in design/registry/"). */
export const CATALOG_PREFIX: Record<Exclude<Source, "shadcn" | "assistant-ui">, string> = {
  "coss-ui": "origin",
  "coss-particles": "origin",
  kibo: "kibo",
  tremor: "tremor",
};

export interface AuiElement {
  slug: string;
  /** the owner's title: the caption's name in the gallery. */
  title: string;
  /** The registry item(s) its page installs: what the caption's code names. */
  items: string[];
  /** Their catalog names (the file in design/registry/). */
  catalogNames: string[];
}

/**
 * the owner's 149 assistant-ui elements (the oracle, chosen-elements-2026-10-02.txt) joined with the map the install wrote
 * (chosen-elements-map.md): each slug's row names `<item>` → `<file>` (`<catalog name>`) for every item it installs.
 * A slug with no row in the map comes back with no items (the test reports it as missing).
 */
export function auiElements(): AuiElement[] {
  const map = readFileSync(join(SNAPSHOTS, "assistant-ui", "chosen-elements-map.md"), "utf8");
  const rows = new Map<string, { items: string[]; catalogNames: string[] }>();
  for (const line of map.split("\n")) {
    const m = /^\|\s*`([^`]+)`\s*\|/.exec(line);
    if (!m) continue;
    const cells = line.split("|").map((c) => c.trim());
    const install = cells[4] ?? "";
    const items: string[] = [];
    const catalogNames: string[] = [];
    for (const x of install.matchAll(/`([^`]+)`\s*→\s*`[^`]+`\s*\(`([^`]+)`\)/g)) {
      items.push(x[1]!);
      catalogNames.push(x[2]!);
    }
    rows.set(m[1]!, { items, catalogNames });
  }
  return snapshotLines(SNAPSHOT_FILE["assistant-ui"]).map((l) => {
    const [slug, title] = l.split("\t").map((s) => s.trim()) as [string, string];
    const row = rows.get(slug) ?? { items: [], catalogNames: [] };
    return { slug, title, ...row };
  });
}

/** "a, b and c" for a failure message, every name spelled out. */
export const names = (xs: readonly string[]) => (xs.length ? xs.join(", ") : "none");
