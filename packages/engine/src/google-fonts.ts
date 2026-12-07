// Google Fonts lookup for fonts.css (E4 AC 1a): is a family served by Google Fonts, which weights does it
// serve, and the css2 URL that loads the weights the catalog uses.
import { GOOGLE_FONTS_DATA } from "./google-fonts-data.ts";

export interface GoogleFont {
  /** The family as Google Fonts spells it. */
  family: string;
  /** Upright weights served, ascending (100…900). */
  weights: number[];
  italic: boolean;
}

let index: Map<string, GoogleFont> | undefined;
function fonts(): Map<string, GoogleFont> {
  if (index) return index;
  index = new Map();
  for (const entry of GOOGLE_FONTS_DATA.join("").split("|")) {
    const at = entry.lastIndexOf(":");
    if (at <= 0) continue;
    const family = entry.slice(0, at);
    const mask = parseInt(entry.slice(at + 1), 36);
    const weights: number[] = [];
    for (let i = 0; i < 9; i++) if (mask & (1 << i)) weights.push((i + 1) * 100);
    index.set(family.toLowerCase(), { family, weights, italic: !!(mask & (1 << 9)) });
  }
  return index;
}

/** The Google Fonts family for a name (case-insensitive), or null when Google Fonts does not serve it. */
export function googleFont(name: string): GoogleFont | null {
  return fonts().get(name.trim().toLowerCase()) ?? null;
}

/** CSS generic families and system-font keywords: nothing to load. */
export const SYSTEM_FAMILIES: ReadonlySet<string> = new Set([
  "serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui", "ui-serif", "ui-sans-serif", "ui-monospace",
  "ui-rounded", "math", "emoji", "fangsong", "-apple-system", "blinkmacsystemfont",
]);

/**
 * Faces an operating system ships (lower-case): named in a stack, they render without a download, so an
 * import does not warn about them the way it warns about a family Google Fonts does not serve (U3 AC 7).
 */
export const SYSTEM_FACES: ReadonlySet<string> = new Set([
  "segoe ui", "roboto", "helvetica", "helvetica neue", "arial", "arial black", "impact", "georgia", "times",
  "times new roman", "courier", "courier new", "menlo", "monaco", "consolas", "sfmono-regular", "sf mono",
  "sf pro", "sf pro display", "sf pro text", "liberation mono", "noto sans", "verdana", "tahoma", "trebuchet ms",
  "apple color emoji", "segoe ui emoji", "segoe ui symbol", "noto color emoji",
]);

/** Weights the catalog's components set (font-normal, -medium, -semibold, -bold). */
export const USED_WEIGHTS = [400, 500, 600, 700] as const;

/**
 * The served weights to ask for: the used ones the family has, or (when it has none of them) the served
 * weight nearest 400, so the URL is always valid.
 */
export function weightsToLoad(font: GoogleFont): number[] {
  const hit = font.weights.filter((w) => (USED_WEIGHTS as readonly number[]).includes(w));
  if (hit.length || !font.weights.length) return hit;
  return [[...font.weights].sort((a, b) => Math.abs(a - 400) - Math.abs(b - 400) || a - b)[0]!];
}

/**
 * The css2 URL for one family: `family=Work+Sans:ital,wght@0,400;…;1,400&display=swap`. A family served at
 * 400 only, with no italic asked, gets the bare `family=Name` form (css2's default is 400).
 */
export function googleFontsUrl(font: GoogleFont, opts: { italic?: boolean } = {}): string {
  const name = font.family.replace(/ /g, "+");
  const upright = weightsToLoad(font);
  const italic = opts.italic && font.italic ? [upright.includes(400) ? 400 : upright[0] ?? 400] : [];
  let spec: string;
  if (!upright.length && font.italic) spec = `${name}:ital@1`;
  else if (!italic.length && upright.length === 1 && upright[0] === 400) spec = name;
  else if (!italic.length) spec = `${name}:wght@${upright.join(";")}`;
  else spec = `${name}:ital,wght@${[...upright.map((w) => `0,${w}`), ...italic.map((w) => `1,${w}`)].join(";")}`;
  return `https://fonts.googleapis.com/css2?family=${spec}&display=swap`;
}
