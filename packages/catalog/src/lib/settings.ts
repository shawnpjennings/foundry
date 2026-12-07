// Component settings (the bundle's `components:` map, INTERACTION_TABLES "Component settings carried in
// the bundle's components: map") as the catalog reads them (K1, foundry-7dg).
//
// Styles read them as CSS custom properties on the theme scope (`--cmp-*`, next to toCssVars' vars);
// behaviour that CSS cannot express (whether the tooltip has an arrow at all, open/close delays)
// reads them from CatalogProvider.
import type { Components } from "@foundry/engine";

/** `--cmp-*` custom properties for a bundle's component settings, to set on the theme scope. */
export function componentVars(components: Partial<Components> | undefined): [string, string][] {
  const out: [string, string][] = [];
  const tooltip = components?.tooltip;
  if (tooltip) {
    out.push(["--cmp-tooltip-arrow", hasArrow(tooltip.arrow) ? tooltip.arrow.trim() : "0px"]);
    if (tooltip.maxWidth) out.push(["--cmp-tooltip-max-width", tooltip.maxWidth]);
    if (tooltip.font) out.push(["--cmp-tooltip-font", `var(--font-${tooltip.font})`]);
  }
  if (components?.radio?.radius) out.push(["--cmp-radio-radius", components.radio.radius]);
  if (components?.avatar?.radius) out.push(["--cmp-avatar-radius", components.avatar.radius]);
  const quote = components?.blockquote;
  if (quote) {
    // INTERACTION_TABLES "blockquote": the left rule is a border-width token or a length, its colour a
    // role; italic and the text size (body, or one step up the scale) come with it (K5 pull quote, K2).
    const width = quote.ruleWidth?.trim();
    if (width) out.push(["--cmp-blockquote-rule-width", /^bw-/.test(width) ? `var(--${width})` : width]);
    if (quote.ruleColor?.trim()) out.push(["--cmp-blockquote-rule-color", `var(--${quote.ruleColor.trim()})`]);
    out.push(["--cmp-blockquote-font-style", quote.italic ? "italic" : "normal"]);
    out.push(["--cmp-blockquote-font-size", quote.size === "lg" ? "calc(var(--font-size-base) * var(--type-ratio))" : "var(--font-size-base)"]);
  }
  return out;
}

/** A tooltip arrow setting that draws an arrow (anything but "none" or a zero length). */
export function hasArrow(arrow: string | undefined): arrow is string {
  if (!arrow) return false;
  const a = arrow.trim().toLowerCase();
  return a !== "" && a !== "none" && parseFloat(a) !== 0;
}

/** A CSS time ("250ms", "0.25s", "0") in milliseconds; undefined when it is not one. */
export function msOf(time: string | undefined): number | undefined {
  if (time === undefined) return undefined;
  const m = /^\s*(-?\d*\.?\d+)\s*(ms|s)?\s*$/i.exec(time);
  if (!m) return undefined;
  const n = parseFloat(m[1]!);
  return (m[2] ?? "ms").toLowerCase() === "s" ? n * 1000 : n;
}
