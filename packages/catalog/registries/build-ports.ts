#!/usr/bin/env bun
// Foundry's named ports (decision 28, 2026-10-07; foundry-o3f): an upstream registry item built on Radix, from a
// registry that publishes no Base UI style, is installed by `foundry add` from Foundry's own Base UI port instead, so
// it arrives in the Base UI flavor like every other item ("port its Radix parts to Base UI as a named port, as for
// image zoom; no exemption"). The port is the catalog's ported file(s), packaged as a local shadcn registry item at
// registries/<source>/ports/<upstream name>.json; `foundry add` looks there for the item's source and name
// (cli/src/add.ts, findPort) and reports the port on its flavor line and in docs/registries.md.
//
//   bun packages/catalog/registries/build-ports.ts            (writes every port item from the catalog's files)
//   bun packages/catalog/registries/build-ports.ts --check    (exit 1 when a port item is stale)
//
// Ports (decisions 28, 30, 31): Kibo UI's 13 items that import Radix upstream (banner, choicebox, code-block,
// color-picker, combobox, deck, dialog-stack, image-crop, mini-calendar, rating, reel, relative-time, theme-switcher)
// and the Tremor local item (its 49 files). Rebuild after editing a ported file in packages/catalog/src. Each file keeps its catalog path (`~/src/…` target, as
// Tremor's local item), its content byte for byte (`registry:file`, so the shadcn CLI writes it as it is) and its imports
// of the catalog (`@foundry/catalog/…`): a port installs into a Foundry checkout, where the catalog it reads is. Every
// npm package a port imports must already be a catalog dependency (checked here), so the item lists none and an install
// changes no package.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";

const here = import.meta.dir;
const catalog = join(here, "..");
const src = join(catalog, "src");

interface Port {
  /** The K4 group (`foundry add`'s source of the upstream address): the folder under registries/. */
  group: string;
  /** The upstream item's name: the port's file name and item name. */
  name: string;
  /** The upstream address, as a person types it. */
  upstream: string;
  title: string;
  license: string;
  /** Catalog files (under packages/catalog/src) the port ships. */
  files: () => string[];
  /** What Foundry's port changed, for the manifest row (docs/registries.md). */
  summary: string;
  /** Why upstream is not installed as it is. */
  why: string;
}

/** Tremor's local item, file by file: its targets (`~/src/components/tremor/x.tsx`, `~/src/lib/tremor/x.ts`). */
const tremorFiles = () => {
  const item = JSON.parse(readFileSync(join(here, "tremor", "tremor-charts.json"), "utf8")) as { files: { target: string }[] };
  return item.files.map((f) => f.target.replace(/^~\/src\//, ""));
};

/** Every file of a catalog folder (packages/catalog/src-relative), sorted. */
const folder = (dir: string) => () => {
  const walk = (d: string): string[] => readdirSync(join(src, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  return walk(dir).sort();
};

const UCS = "useControllableState from @radix-ui/react-use-controllable-state";

/**
 * A Kibo UI item the catalog ported from Radix (docs/registries.md § Kibo UI: 13 items depend on Radix upstream; the owner
 * decision 31, 2026-10-10: every one gets a named port). Its files are the catalog's folder for it.
 */
const kibo = (name: string, imports: string, summary: string): Port => ({
  group: "kibo",
  name,
  upstream: `@kibo-ui/${name}`,
  title: `${name} (Kibo UI), Foundry's Base UI port`,
  license: "MIT",
  files: folder(`components/kibo-ui/${name}`),
  summary,
  why: `Kibo UI publishes no base-vega style and its ${name} imports ${imports} upstream`,
});

const PORTS: Port[] = [
  kibo("banner", UCS, "Radix `useControllableState` → the catalog's `hooks/use-controllable-state`; Button → the catalog's core; the bar an on-primary scope; icon tile `rounded-full` → `rounded-4xl`, `shadow-sm` → `--shadow-sm`; close → the catalog's Icon"),
  kibo("choicebox", "RadioGroup from Kibo's own shadcn radio group (`@repo/shadcn-ui`, Radix; the item depends on radix-ui)", "Kibo's radio group (Radix RadioGroup) → the catalog's core Base UI RadioGroup (family `radio`); Field → the catalog's core; the item's `id` reaches the radio"),
  kibo("code-block", UCS, "Radix `useControllableState` → the catalog's hook; Shiki on a CSS-variables theme set to the code roles; highlighted / diff / word lines → `info` / `success` / `destructive` on their `-muted` surfaces; Button, Select → the catalog's core; copy / check → the catalog's Icon; `server.tsx` (the RSC variant) included"),
  kibo("combobox", UCS, "Radix `useControllableState` → the catalog's hook; Button, Command, Popover → the catalog's core (the list opens in its pane); icons → the catalog's Icon"),
  kibo("deck", UCS, "Radix `useControllableState` → the catalog's hook; cards' `shadow-lg` → `--shadow-lg`"),
  kibo("dialog-stack", `${UCS} and Portal from radix-ui`, "Radix Portal and the hand-rolled open state → Base UI Dialog (focus trap, Escape, outside press), portaled into the pane; `asChild` → Base UI useRender; backdrop → `foreground` at 10 %; cards on Surface Lift with `--shadow-lg`; trigger and steps the catalog's Button"),
  kibo("image-crop", "Slot from radix-ui", "Radix Slot (`asChild`) → Base UI useRender; Button → the catalog's core; react-image-crop's stylesheet (literal colours) not imported, its rules drawn on the roles in the catalog's families.css; crop / reset → the catalog's Icon"),
  kibo("mini-calendar", `${UCS} and Slot from radix-ui`, "Radix `useControllableState` → the catalog's hook; Radix Slot → Base UI useRender; Button → the catalog's core (picked day primary, today on `accent`); chevrons → the catalog's Icon"),
  kibo("rating", UCS, "Radix `useControllableState` → the catalog's hook; star → the catalog's Icon; button `rounded-full` → `rounded-4xl`; stars are radios with aria-checked"),
  kibo("reel", UCS, "Radix `useControllableState` → the catalog's hook; the stage an inverted scope on `foreground` / `background`; progress on the catalog's core Base UI Progress; icons → the catalog's Icon; `reel-controlled.tsx` (the item's example) on primary / secondary / muted"),
  kibo("relative-time", UCS, "Radix `useControllableState` → the catalog's hook"),
  kibo("theme-switcher", UCS, "Radix `useControllableState` → the catalog's hook; the marker's layoutId per switcher; icons → the catalog's Icon; `rounded-full` → `rounded-4xl`; buttons are radios with aria-checked"),
  {
    group: "kibo",
    name: "color-picker",
    upstream: "@kibo-ui/color-picker",
    title: "Color Picker (Kibo UI), Foundry's Base UI port",
    license: "MIT",
    files: () => ["components/kibo-ui/color-picker/index.tsx"],
    summary:
      "Radix Slider → Base UI Slider (hue and alpha; thumbs take the radio family's focus cells); the picker's colours (field, hue rainbow, alpha ramp) computed at run time with `color` into `--kibo-picker-*` custom properties (upstream: rgba() / hsl() template strings, a #FF0000… rainbow, `border-white`, `to-black/50`); pills → `rounded-4xl`, shadows → `--shadow-sm`; Button, Input, Select → the catalog's core; the eyedropper glyph → the catalog's Icon",
    why: "Kibo UI publishes no base-vega style and its color picker imports Slider from radix-ui",
  },
  {
    group: "tremor",
    name: "tremor-charts",
    upstream: "packages/catalog/registries/tremor/tremor-charts.json (Tremor Raw @ ca4d588)",
    title: "Tremor Raw, the whole set (39 components), Foundry's Base UI port",
    license: "Apache-2.0",
    files: tremorFiles,
    summary:
      "the catalog's Tremor port, file by file (each file's header lists its patch): Radix primitives → Base UI (accordion, checkbox, dialog, drawer, dropdown menu, label, popover, radio groups, select, slider, switch, tabs, toast, tooltip, tracker's hover card → preview card), Radix Slot → Base UI useRender; tailwind-variants → class-variance-authority; Remix icons → the catalog's Icon; Tailwind palette hues → the chart, surface and status roles; `cx` → the catalog's `cn`",
    why: "Tremor publishes no registry; Foundry's local item carries Tremor Raw's own source, which imports @radix-ui/react-*, @remixicon/react and tailwind-variants",
  },
];

/** npm packages the catalog depends on (its package.json, then the workspace root's). */
function catalogPackages(): Set<string> {
  const pkgs = new Set<string>();
  for (const f of [join(catalog, "package.json"), join(catalog, "..", "..", "package.json")]) {
    const pkg = JSON.parse(readFileSync(f, "utf8")) as Record<string, Record<string, string> | undefined>;
    for (const k of ["dependencies", "devDependencies", "peerDependencies"]) for (const n of Object.keys(pkg[k] ?? {})) pkgs.add(n);
  }
  return pkgs;
}

const IMPORTS = /(?:^|\n)\s*(?:import|export)\s+(?:type\s+)?(?:[^;"'`]*?\sfrom\s*)?["']([^"']+)["']/g;

/** The bare npm packages a file imports (React and node built-ins aside). */
function packagesOf(text: string): string[] {
  const out = new Set<string>();
  for (const m of text.matchAll(IMPORTS)) {
    const spec = m[1]!;
    if (spec.startsWith(".") || spec.startsWith("@foundry/") || spec.startsWith("node:")) continue;
    const name = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]!;
    if (name !== "react" && name !== "react-dom") out.add(name);
  }
  return [...out];
}

function build(port: Port, known: Set<string>): string {
  const files = port.files();
  for (const f of files) if (!existsSync(join(src, f))) throw new Error(`build-ports: ${port.group}/${port.name}: packages/catalog/src/${f} does not exist`);
  const contents = files.map((f) => readFileSync(join(src, f), "utf8"));
  const radix = files.filter((_, i) => /from\s+["'](?:radix-ui|@radix-ui\/[^"']+)["']/.test(contents[i]!));
  if (radix.length) throw new Error(`build-ports: ${port.group}/${port.name}: ${radix.join(", ")} still import Radix; a port is Base UI`);
  const packages = [...new Set(contents.flatMap(packagesOf))].sort();
  const missing = packages.filter((p) => !known.has(p));
  if (missing.length) throw new Error(`build-ports: ${port.group}/${port.name} imports ${missing.join(", ")}, which the catalog does not depend on`);
  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: port.name,
    type: "registry:ui",
    title: port.title,
    description: `Foundry's named port of ${port.upstream} (decision 28): the catalog's Base UI files, installed by \`foundry add\` in the upstream's place. Generated by packages/catalog/registries/build-ports.ts; do not edit.`,
    dependencies: [],
    registryDependencies: [],
    files: files.map((f, i) => ({
      path: `registry/${port.group}/ports/${f}`,
      type: "registry:file",
      target: `~/src/${f}`,
      content: contents[i]!,
    })),
    meta: {
      license: port.license,
      packages,
      foundryPort: { upstream: port.upstream, summary: port.summary, why: port.why },
    },
  };
  return `${JSON.stringify(item, null, 2)}\n`;
}

const outOf = (p: Port) => join(here, p.group, "ports", `${p.name}.json`);

if (import.meta.main) {
  const check = process.argv.includes("--check");
  const known = catalogPackages();
  let stale = 0;
  for (const port of PORTS) {
    const out = outOf(port);
    const next = build(port, known);
    const current = existsSync(out) ? readFileSync(out, "utf8") : "";
    const shown = relative(process.cwd(), out);
    if (current === next) {
      console.log(`${shown}: current (${port.files().length} file${port.files().length === 1 ? "" : "s"})`);
      continue;
    }
    if (check) {
      console.error(`${shown} is stale: run \`bun packages/catalog/registries/build-ports.ts\``);
      stale++;
      continue;
    }
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, next);
    console.log(`wrote ${shown} (${port.files().length} file${port.files().length === 1 ? "" : "s"})`);
  }
  // A port folder holds only the ports above.
  for (const g of new Set(PORTS.map((p) => p.group))) {
    const dir = join(here, g, "ports");
    for (const f of existsSync(dir) ? readdirSync(dir) : []) if (!PORTS.some((p) => p.group === g && `${p.name}.json` === f)) console.error(`registries/${g}/ports/${f} is no port this script builds: remove it`), stale++;
  }
  process.exit(stale ? 1 : 0);
}
