// LICENSES.md (E4 AC 1b, #16): every exported component with its source and license, plus the registry each
// source came from, the runtime packages the items pull in, the fonts and the icon sets. Registry facts are
// docs/registries.md's (K4, 2026-09-29); the per-component license is the catalog's own record.
import { CATALOG, type CatalogSource } from "../catalog-list.ts";
import { firstFontFamily } from "../values.ts";
import { googleFont } from "../google-fonts.ts";
import type { Bundle } from "../schema.ts";

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** Where each catalog source came from (docs/registries.md). */
export const SOURCE_NOTES: Readonly<Record<CatalogSource, string>> = {
  core: "shadcn/ui components, installed with the shadcn CLI (`shadcn@4.21.0`, style `base-vega`, Base UI) and adapted by Foundry to read only the theme's variables. MIT.",
  origin: "Origin UI, from coss ui's registry (`@coss`, https://coss.com/ui/r/{name}.json), Base UI. The coss repository defaults to AGPL-3.0, but `apps/ui`, the registry these items come from, is MIT per its LICENSING.md.",
  kibo: "Kibo UI (`@kibo-ui`, https://www.kibo-ui.com/r/{name}.json; the project now lives at shadcnblocks/kibo), items with no Radix dependency, patched by Foundry (docs/registries.md). MIT.",
  tremor: "Tremor Raw (github.com/tremorlabs/tremor at commit ca4d588), packaged by Foundry as a local registry item and ported to Base UI (Radix HoverCard → Base UI PreviewCard). Apache-2.0: keep the license and state the changes when redistributing.",
  "assistant-ui": "assistant-ui, style `base-vega` (https://r.assistant-ui.com/styles/base-vega/{name}.json). MIT. Its runtime package `@assistant-ui/react` depends on Radix internally; no catalog source imports Radix.",
};

const ICON_SETS: Readonly<Record<string, string>> = {
  lucide: "Lucide (`lucide`): ISC",
  tabler: "Tabler Icons (`tabler`): MIT",
  ph: "Phosphor (`ph`): MIT",
};

export function licensesMd(b: Bundle): string {
  const L: string[] = [`# Licenses — ${str(b.name)}`, ""];
  L.push(
    "Every component in `design/registry/`, with its source and license. The theme's own values (colours, sizes, fonts chosen, rules) are the bundle's.",
    "",
    "| Component | Family | Source | License |",
    "|---|---|---|---|",
    ...CATALOG.map((c) => `| \`${c.name}\` | ${c.family} | ${c.source} | ${c.license} |`),
    "",
    "## Sources",
    "",
  );
  const sources = [...new Set(CATALOG.map((c) => c.source))];
  for (const s of sources) L.push(`- **${s}** — ${SOURCE_NOTES[s] ?? "see docs/registries.md in the Foundry repository."}`);
  L.push(
    "",
    "## Runtime packages the items depend on",
    "",
    "- `@base-ui/react` (Base UI): MIT.",
    "- `@iconify/react` (icons): MIT.",
    "- `recharts` (the Tremor charts): MIT.",
    "- `@assistant-ui/react` and `@assistant-ui/react-markdown` (the assistant-ui items): MIT.",
    "",
    "## Fonts",
    "",
  );
  const fams = [...new Set(["font-heading", "font-body", "font-mono"].map((k) => firstFontFamily(str(b.tokens?.[k]))).filter(Boolean))];
  for (const f of fams) {
    const g = googleFont(f);
    L.push(g ? `- ${g.family}: served by Google Fonts under its own open font license (see its page on fonts.google.com).` : `- ${f}: not from Google Fonts; check its own license before shipping it.`);
  }
  const lib = str(b.icons?.library);
  L.push("", "## Icons", "", lib === "none" ? "- Icon setting `none`: functional icons only, from Lucide (`lucide`): ISC." : `- ${ICON_SETS[lib] ?? `\`${lib}\``}.`);
  return `${L.join("\n")}\n`;
}
