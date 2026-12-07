// CSS value predicates used by the schema validator (E1, foundry-2oo).
// Syntactic checks only: they answer "is this plausibly a <kind> value", not "what colour is it".
// Colour maths (parsing to sRGB, contrast) belongs to the contrast engine (E5).

/** The CSS named colours (CSS Color 4), lower-case. `transparent` is included; `currentcolor` is not. */
export const CSS_NAMED_COLORS: ReadonlySet<string> = new Set([
  "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "black", "blanchedalmond",
  "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse", "chocolate", "coral",
  "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan", "darkgoldenrod", "darkgray",
  "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen", "darkorange", "darkorchid",
  "darkred", "darksalmon", "darkseagreen", "darkslateblue", "darkslategray", "darkslategrey",
  "darkturquoise", "darkviolet", "deeppink", "deepskyblue", "dimgray", "dimgrey", "dodgerblue",
  "firebrick", "floralwhite", "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "gold", "goldenrod",
  "gray", "green", "greenyellow", "grey", "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki",
  "lavender", "lavenderblush", "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan",
  "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon",
  "lightseagreen", "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow",
  "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid",
  "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise",
  "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy",
  "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen",
  "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "pink", "plum", "powderblue",
  "purple", "rebeccapurple", "red", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown",
  "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey", "snow",
  "springgreen", "steelblue", "tan", "teal", "thistle", "tomato", "turquoise", "violet", "wheat", "white",
  "whitesmoke", "yellow", "yellowgreen", "transparent",
]);

const NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;
const HEX_COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOR_FN = /^(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\(.+\)$/i;
const LENGTH = new RegExp(`^${NUM}(?:px|rem|em|ch|ex|lh|rlh|vw|vh|vmin|vmax|svh|lvh|dvh|cqw|cqh|pt|pc|cm|mm|in|q|%)$`, "i");
const MATH_FN = /^(?:calc|min|max|clamp)\(.+\)$/i;
const NUMBER = new RegExp(`^${NUM}$`, "i");
const TIME = new RegExp(`^${NUM}(?:ms|s)$`, "i");
/** Characters that would let a value escape its declaration when written into CSS. */
const UNSAFE = /[;{}<>]|\/\*|\*\//;

const str = (v: unknown): v is string => typeof v === "string";

/** A literal CSS colour: hex (3/4/6/8 digits), a colour function, or a named colour. No `var()`. */
export function isCssColor(v: unknown): v is string {
  if (!str(v)) return false;
  const s = v.trim();
  if (s === "" || UNSAFE.test(s) || /var\(/i.test(s)) return false;
  if (HEX_COLOR.test(s)) return true;
  if (COLOR_FN.test(s)) return balanced(s);
  return CSS_NAMED_COLORS.has(s.toLowerCase());
}

/** A CSS length: `0`, a number with a unit, or a calc()/min()/max()/clamp() expression. */
export function isCssLength(v: unknown): v is string {
  if (!str(v)) return false;
  const s = v.trim();
  if (s === "" || UNSAFE.test(s)) return false;
  if (s === "0" || LENGTH.test(s)) return true;
  return MATH_FN.test(s) && balanced(s);
}

/** A unitless number, as a string ("1", "1.25", "0.35"). */
export function isNumeric(v: unknown): v is string {
  return str(v) && NUMBER.test(v.trim());
}

/** A CSS time: `0`, `250ms`, `0.25s`. */
export function isCssTime(v: unknown): v is string {
  return str(v) && (v.trim() === "0" || TIME.test(v.trim()));
}

/** A box-shadow value: `none` or a non-empty, declaration-safe list. Not parsed further. */
export function isCssShadow(v: unknown): v is string {
  return str(v) && v.trim() !== "" && !UNSAFE.test(v) && balanced(v);
}

/** A font-family list ("Archivo Black, Impact, 'Arial Black', sans-serif" or a bare family name). */
export function isFontStack(v: unknown): v is string {
  return str(v) && v.trim() !== "" && !UNSAFE.test(v) && fontFamilies(v).length > 0;
}

/** The families of a font stack, unquoted and trimmed. */
export function fontFamilies(stack: string): string[] {
  return String(stack)
    .split(",")
    .map((f) => f.trim().replace(/^(["'])(.*)\1$/, "$2").trim())
    .filter((f) => f !== "");
}

/** The first family of a font stack, unquoted ("'Archivo Black', sans-serif" → "Archivo Black"). */
export function firstFontFamily(stack: string): string {
  return fontFamilies(stack)[0] ?? "";
}

/** A name usable as a CSS custom property after `--` (letters, digits, `-`, `_`; not starting with `-`). */
export function isCustomPropertyName(v: unknown): v is string {
  return str(v) && /^[A-Za-z0-9_][A-Za-z0-9_-]*$/.test(v);
}

/** Parentheses and quotes are balanced (guards against values that would break a declaration). */
function balanced(s: string): boolean {
  let depth = 0;
  let quote = "";
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")" && --depth < 0) return false;
  }
  return depth === 0 && quote === "";
}
