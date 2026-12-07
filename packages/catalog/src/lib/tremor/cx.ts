// Tremor cx [v0.0.0] — Foundry patch (K4, foundry-mwz): Tremor's clsx + tailwind-merge helper is the
// catalog's own `cn` (the Tailwind-aware merger shadcn's base-vega style installs), so the port adds no
// class-merging dependency of its own.
export { cn as cx } from "@foundry/catalog/lib/utils"
