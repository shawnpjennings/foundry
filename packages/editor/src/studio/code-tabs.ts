// The Get Code drawer's tabs (U4, foundry-19l; PRD R16): what each tab shows, as pure functions of the bundle.
// Every file tab is the engine's own emitter (the same text `foundry export` writes); Install is the install
// list (E4 AC 5) and Registry an overview of design/registry/ (E7), or one of its files. The drawer shows and
// copies exactly this text; Download bundle zips exportFiles + exportRegistry.
import {
  REGISTRY_DIR, SHADCN_CLI, exportDesignMd, exportFiles, exportRegistry, handoffMd, installList, registryUrl, tailwindCss,
  themeCss, tokensJson, type Bundle,
} from "@foundry/engine";

export interface CodeTab {
  id: "designmd" | "css" | "tailwind" | "tokens" | "handoff" | "install" | "registry";
  label: string;
  /** Where the text lives in the export (the meta line's left side). */
  path: string;
  /** What the format is (the meta line's right side). */
  kind: string;
}

/** Order and labels from the G1 chrome render (packages/editor/src/chrome/ChromeRender.tsx). */
export const CODE_TABS: readonly CodeTab[] = [
  { id: "designmd", label: "DESIGN.md", path: "design/DESIGN.md", kind: "Google DESIGN.md · alpha" },
  { id: "css", label: "theme.css", path: "design/theme.css", kind: "CSS variables" },
  { id: "tailwind", label: "Tailwind", path: "design/tailwind.css", kind: "Tailwind v4 · @theme" },
  { id: "tokens", label: "tokens.json", path: "design/tokens.json", kind: "DTCG 2025.10" },
  { id: "handoff", label: "HANDOFF.md", path: "design/HANDOFF.md", kind: "For the agent" },
  { id: "install", label: "Install", path: "run at the project root", kind: "shadcn CLI · Iconify" },
  { id: "registry", label: "Registry", path: REGISTRY_DIR, kind: "shadcn registry" },
];
export type CodeTabId = CodeTab["id"];

/** The Registry tab's default view: the overview, not one file. */
export const REGISTRY_OVERVIEW = "";

/** The note every tab shows while dark is unset (U4 AC 6, #9). */
export const UNSET_NOTE = "dark is unset and not exported; use --include-unset";
export const darkUnset = (b: Bundle) => !!b.modes?.dark?.unset;

/** Computes a value once, on first use. The registry export is the slow one (~50 ms), so it waits to be asked. */
export function once<T>(fn: () => T): () => T {
  let done = false;
  let value: T;
  return () => {
    if (!done) {
      value = fn();
      done = true;
    }
    return value;
  };
}

interface IndexItem {
  name: string;
  type: string;
  files?: unknown[];
  dependencies?: string[];
  meta?: { source?: string; license?: string };
}

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** The Registry tab's overview: how to install, then one row per item (every catalog component, the theme, the proof page). */
export function registryOverview(b: Bundle, registry: Record<string, string>): string {
  const index = JSON.parse(registry[`${REGISTRY_DIR}registry.json`] ?? "{}") as { items?: IndexItem[] };
  const items = index.items ?? [];
  const ui = items.filter((i) => i.type === "registry:ui");
  const url = registryUrl(b);
  const rows = items.map((i) => [
    i.name,
    i.type === "registry:ui" ? str(i.meta?.source) || "-" : i.type.replace(/^registry:/, ""),
    str(i.meta?.license) || "-",
    i.type === "registry:theme" ? "(tokens only)" : (i.dependencies ?? []).join(", ") || "-",
  ]);
  const head = ["item", "source", "license", "dependencies"];
  const width = head.map((h, c) => Math.max(h.length, ...rows.map((r) => r[c]!.length)));
  const line = (r: string[]) => r.map((cell, c) => (c === r.length - 1 ? cell : cell.padEnd(width[c]! + 2))).join("").trimEnd();
  return [
    `# ${REGISTRY_DIR} for "${str(b.name)}": ${items.length} shadcn registry items,`,
    `# ${ui.length} components (Base UI, self-contained, compiled for this`,
    "# theme's behaviors: no data-* attribute needed), the theme, the proof page.",
    "#",
    "# Install one from the folder:",
    `npx ${SHADCN_CLI} add ./${REGISTRY_DIR}button.json`,
    "# or from the studio while it runs:",
    `npx ${SHADCN_CLI} add ${url}button.json`,
    "# Every component's line is on the Install tab; pick an item above to read its JSON.",
    "",
    line(head),
    ...rows.map(line),
    "",
  ].join("\n");
}

/** Files the Registry tab can show on its own: registry.json first, then the items in export order. */
export function registryFiles(registry: Record<string, string>): string[] {
  const index = `${REGISTRY_DIR}registry.json`;
  return [index, ...Object.keys(registry).filter((p) => p !== index)];
}

/** A tab's text for a bundle. `registry` is exportRegistry(bundle), computed on demand; `item` picks a registry file. */
export function tabText(tab: CodeTabId, b: Bundle, registry: () => Record<string, string>, item: string = REGISTRY_OVERVIEW): string {
  switch (tab) {
    case "designmd":
      return exportDesignMd(b);
    case "css":
      return themeCss(b);
    case "tailwind":
      return tailwindCss(b);
    case "tokens":
      return tokensJson(b);
    case "handoff":
      return handoffMd(b);
    case "install":
      return installList(b);
    case "registry": {
      const files = registry();
      return item && files[item] !== undefined ? files[item]! : registryOverview(b, files);
    }
  }
}

/** Everything Download bundle zips (U4 AC 4): the export set plus design/registry/**, as `foundry export` writes it. */
export function bundleFiles(b: Bundle): Record<string, string> {
  return { ...exportFiles(b), ...exportRegistry(b) };
}
