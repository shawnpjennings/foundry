#!/usr/bin/env bun
// Tremor has no shadcn registry (C2 registry probe, 2026-09-29), so the catalog installs Tremor Raw from this local
// registry item with the same CLI as every other registry:
//
//   bun registries/tremor/build-item.ts                           (writes tremor-charts.json)
//   npx shadcn@4.21.0 add ./registries/tremor/tremor-charts.json  (from packages/catalog)
//
// The item carries Tremor Raw's own source (github.com/tremorlabs/tremor, Apache-2.0) at the pinned commit below,
// unchanged except that relative imports become registry imports (`@/lib/tremor/…`, `@/components/tremor/…`) so the
// CLI can resolve them to this catalog's aliases. Foundry's patch is applied to the installed files afterwards and
// listed in docs/registries.md (`shadcn add … --diff` shows it): Tailwind palette hues → the chart and surface roles,
// Radix → Base UI, Remix icons → the catalog's Icon (Lucide by default), `cx` (clsx + tailwind-merge) → the catalog's
// `cn`, tailwind-variants → class-variance-authority. The item's `dependencies` are the port's, so the CLI never
// installs the upstream Radix, Remix, clsx, tailwind-merge or tailwind-variants packages.
//
// K4 (foundry-mwz, 2026-09-29) packaged four components (BarChart, DonutChart, BarList, Tracker). foundry-eh9
// (2026-10-03) packages the whole set: every directory of src/components at the commit
// (./components-ca4d588.txt, 39 names) and the helpers they import.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const COMMIT = "ca4d588f47820ff3d514d37fa4ee08a4222dec11";
const RAW = `https://raw.githubusercontent.com/tremorlabs/tremor/${COMMIT}/src/`;

/** `AreaChart` → `area-chart`. */
const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The 39 component directories at the commit (the snapshot is the oracle). */
const COMPONENTS = readFileSync(join(import.meta.dir, "components-ca4d588.txt"), "utf8").split("\n").map((s) => s.trim()).filter(Boolean);

/** upstream path → installed path under src/ (components/tremor for the components, lib/tremor for their helpers) */
const FILES: Record<string, string> = Object.fromEntries([
  ...COMPONENTS.map((c) => [`components/${c}/${c}.tsx`, `components/tremor/${kebab(c)}.tsx`]),
  // Toast is two files upstream: the toast and its toaster
  ["components/Toast/Toaster.tsx", "components/tremor/toaster.tsx"],
  ["utils/chartColors.ts", "lib/tremor/chart-colors.ts"],
  ["utils/cx.ts", "lib/tremor/cx.ts"],
  ["utils/focusInput.ts", "lib/tremor/focus-input.ts"],
  ["utils/focusRing.ts", "lib/tremor/focus-ring.ts"],
  ["utils/getYAxisDomain.ts", "lib/tremor/get-y-axis-domain.ts"],
  ["utils/hasErrorInput.ts", "lib/tremor/has-error-input.ts"],
  ["utils/hasOnlyOneValueForKey.ts", "lib/tremor/has-only-one-value-for-key.ts"],
  ["hooks/useOnWindowResize.ts", "lib/tremor/use-on-window-resize.ts"],
  ["hooks/useToast.ts", "lib/tremor/use-toast.ts"],
]);

/** The installed path of an upstream file, as a registry import (`@/lib/tremor/cx`). */
function registryPath(upstream: string): string {
  const local = FILES[upstream];
  if (!local) throw new Error(`build-item: no file for ${upstream}`);
  return `@/${local.replace(/\.tsx?$/, "")}`;
}

/** Resolve a relative import of `from` (an upstream path) to the upstream file it names. */
function resolveUpstream(from: string, spec: string): string {
  const parts = from.split("/").slice(0, -1);
  for (const seg of spec.split("/")) {
    if (seg === ".") continue;
    if (seg === "..") parts.pop();
    else parts.push(seg);
  }
  const base = parts.join("/").replace(/\.tsx?$/, "");
  for (const cand of [`${base}.tsx`, `${base}.ts`]) if (cand in FILES) return cand;
  throw new Error(`build-item: ${from} imports ${spec}, which the item does not carry`);
}

/** `../../utils/cx` (from a component) → `@/lib/tremor/cx`; `../Button/Button` → `@/components/tremor/button`. */
function registryImports(from: string, src: string): string {
  return src.replace(/from "(\.{1,2}\/[^"]+)"/g, (_, spec: string) => `from "${registryPath(resolveUpstream(from, spec))}"`);
}

const files = [];
for (const [up, local] of Object.entries(FILES)) {
  const res = await fetch(RAW + up);
  if (!res.ok) throw new Error(`build-item: ${up} → HTTP ${res.status}`);
  files.push({
    path: `registry/tremor/${local.split("/").pop()}`,
    type: local.startsWith("lib/") ? "registry:lib" : "registry:ui",
    target: `~/src/${local}`,
    content: registryImports(up, await res.text()),
  });
}

const item = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "tremor-charts",
  type: "registry:ui",
  title: `Tremor Raw, the whole set (${COMPONENTS.length} components)`,
  description:
    `Tremor Raw (github.com/tremorlabs/tremor @ ${COMMIT.slice(0, 7)}, Apache-2.0), every component of src/components, ` +
    "packaged as a local shadcn registry item for Foundry (K4; foundry-eh9). Upstream dependencies (@radix-ui/*, " +
    "@remixicon/react, clsx, tailwind-merge, tailwind-variants) are replaced by Foundry's post-install patch " +
    "(docs/registries.md); the item depends on the port's.",
  author: "Tremor Labs (source); Foundry (registry packaging)",
  dependencies: [
    "recharts@^2.15.4",
    "@base-ui/react",
    "@iconify/react",
    "class-variance-authority",
    "date-fns",
    "react-day-picker@^10.0.2",
    "@internationalized/date",
    "@react-aria/datepicker",
    "@react-stately/datepicker",
  ],
  registryDependencies: [],
  files,
  meta: { upstream: `https://github.com/tremorlabs/tremor/tree/${COMMIT}/src`, license: "Apache-2.0", components: COMPONENTS },
};

const out = join(import.meta.dir, "tremor-charts.json");
writeFileSync(out, JSON.stringify(item, null, 2) + "\n");
console.log(`wrote ${out}: ${files.length} files (${COMPONENTS.length} components)`);
