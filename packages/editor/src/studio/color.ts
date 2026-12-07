// Colour maths for the controls (U2, foundry-1i8; AC 10): read any colour a bundle may hold (hex,
// rgb/rgba, hsl/hsla, oklch, oklab, named), show it as hex and as oklch, parse what a person types into
// either field, and clamp an out-of-gamut oklch into sRGB. Pure TypeScript, no DOM.
//
// OKLab is Björn Ottosson's (the matrices CSS Color 4 derives from); results agree with the browser's
// own conversion to well under one 8-bit step. The contrast engine (E5) owns contrast; the editor's
// footer uses ./contrast until it lands.

/** sRGB channels in 0..1 (outside that range when out of gamut) and alpha in 0..1. */
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface Oklch {
  l: number;
  c: number;
  h: number;
  a: number;
}

// ---------------------------------------------------------------------------------------------------
// Named colours (CSS Color 4)
// ---------------------------------------------------------------------------------------------------

const NAMED_PACKED =
  "aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc bisque:ffe4c4 " +
  "black:000000 blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a burlywood:deb887 cadetblue:5f9ea0 " +
  "chartreuse:7fff00 chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed cornsilk:fff8dc crimson:dc143c cyan:00ffff " +
  "darkblue:00008b darkcyan:008b8b darkgoldenrod:b8860b darkgray:a9a9a9 darkgreen:006400 darkgrey:a9a9a9 " +
  "darkkhaki:bdb76b darkmagenta:8b008b darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000 " +
  "darksalmon:e9967a darkseagreen:8fbc8f darkslateblue:483d8b darkslategray:2f4f4f darkslategrey:2f4f4f " +
  "darkturquoise:00ced1 darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969 " +
  "dodgerblue:1e90ff firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc " +
  "ghostwhite:f8f8ff gold:ffd700 goldenrod:daa520 gray:808080 green:008000 greenyellow:adff2f grey:808080 " +
  "honeydew:f0fff0 hotpink:ff69b4 indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa " +
  "lavenderblush:fff0f5 lawngreen:7cfc00 lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080 lightcyan:e0ffff " +
  "lightgoldenrodyellow:fafad2 lightgray:d3d3d3 lightgreen:90ee90 lightgrey:d3d3d3 lightpink:ffb6c1 " +
  "lightsalmon:ffa07a lightseagreen:20b2aa lightskyblue:87cefa lightslategray:778899 lightslategrey:778899 " +
  "lightsteelblue:b0c4de lightyellow:ffffe0 lime:00ff00 limegreen:32cd32 linen:faf0e6 magenta:ff00ff maroon:800000 " +
  "mediumaquamarine:66cdaa mediumblue:0000cd mediumorchid:ba55d3 mediumpurple:9370db mediumseagreen:3cb371 " +
  "mediumslateblue:7b68ee mediumspringgreen:00fa9a mediumturquoise:48d1cc mediumvioletred:c71585 " +
  "midnightblue:191970 mintcream:f5fffa mistyrose:ffe4e1 moccasin:ffe4b5 navajowhite:ffdead navy:000080 " +
  "oldlace:fdf5e6 olive:808000 olivedrab:6b8e23 orange:ffa500 orangered:ff4500 orchid:da70d6 palegoldenrod:eee8aa " +
  "palegreen:98fb98 paleturquoise:afeeee palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9 peru:cd853f " +
  "pink:ffc0cb plum:dda0dd powderblue:b0e0e6 purple:800080 rebeccapurple:663399 red:ff0000 rosybrown:bc8f8f " +
  "royalblue:4169e1 saddlebrown:8b4513 salmon:fa8072 sandybrown:f4a460 seagreen:2e8b57 seashell:fff5ee " +
  "sienna:a0522d silver:c0c0c0 skyblue:87ceeb slateblue:6a5acd slategray:708090 slategrey:708090 snow:fffafa " +
  "springgreen:00ff7f steelblue:4682b4 tan:d2b48c teal:008080 thistle:d8bfd8 tomato:ff6347 turquoise:40e0d0 " +
  "violet:ee82ee wheat:f5deb3 white:ffffff whitesmoke:f5f5f5 yellow:ffff00 yellowgreen:9acd32 transparent:00000000";

/** Named colour → hex digits (6, or 8 for transparent). */
export const NAMED_COLORS: ReadonlyMap<string, string> = new Map(
  NAMED_PACKED.split(" ").map((pair) => pair.split(":") as [string, string]),
);

// ---------------------------------------------------------------------------------------------------
// Transfer functions and OKLab
// ---------------------------------------------------------------------------------------------------

const toLinear = (c: number) => {
  const s = Math.sign(c) || 1;
  const x = Math.abs(c);
  return s * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
};
const fromLinear = (c: number) => {
  const s = Math.sign(c) || 1;
  const x = Math.abs(c);
  return s * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
};

/** Linear sRGB → OKLab. */
function linearToOklab(r: number, g: number, b: number): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → linear sRGB. */
function oklabToLinear(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

export function oklchToRgba({ l, c, h, a }: Oklch): Rgba {
  const hr = (h * Math.PI) / 180;
  const [r, g, b] = oklabToLinear(l, c * Math.cos(hr), c * Math.sin(hr));
  return { r: fromLinear(r), g: fromLinear(g), b: fromLinear(b), a };
}

export function rgbaToOklch({ r, g, b, a }: Rgba): Oklch {
  const [L, A, B] = linearToOklab(toLinear(r), toLinear(g), toLinear(b));
  const c = Math.hypot(A, B);
  let h = c < 1e-4 ? 0 : (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: L, c: c < 1e-4 ? 0 : c, h, a };
}

const EPS = 1e-6;
/** Whether an oklch colour lies inside the sRGB gamut. */
export function inGamut(o: Oklch): boolean {
  const { r, g, b } = oklchToRgba(o);
  return [r, g, b].every((v) => v >= -EPS && v <= 1 + EPS);
}

/**
 * The oklch colour pulled into sRGB: lightness clamped to 0..1, then chroma reduced (hue kept) to the
 * largest in-gamut value, rounded down to 4 decimals so the written value stays inside too.
 */
export function clampOklch(o: Oklch): { color: Oklch; clamped: boolean } {
  const l = Math.min(1, Math.max(0, o.l));
  const a = Math.min(1, Math.max(0, o.a));
  let c = Math.max(0, o.c);
  let clamped = l !== o.l || a !== o.a || c !== o.c;
  if (!inGamut({ l, c, h: o.h, a })) {
    let lo = 0;
    let hi = c;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (inGamut({ l, c: mid, h: o.h, a })) lo = mid;
      else hi = mid;
    }
    c = Math.floor(lo * 1e4) / 1e4;
    clamped = true;
  }
  return { color: { l, c, h: o.h, a }, clamped };
}

// ---------------------------------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------------------------------

const NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;

function hexToRgba(digits: string): Rgba | null {
  let d = digits.toLowerCase();
  if (!/^[0-9a-f]+$/.test(d) || ![3, 4, 6, 8].includes(d.length)) return null;
  if (d.length <= 4) d = [...d].map((ch) => ch + ch).join("");
  const n = (i: number) => parseInt(d.slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4), a: d.length === 8 ? n(6) : 1 };
}

/** A numeric argument: plain, percentage (scaled by `pct`), or `none` (0). */
function arg(token: string | undefined, pct: number): number | null {
  if (token === undefined) return null;
  const t = token.trim().toLowerCase();
  if (t === "none") return 0;
  const m = new RegExp(`^(${NUM})(%)?$`).exec(t);
  if (!m) return null;
  const v = parseFloat(m[1]!);
  return m[2] ? (v / 100) * pct : v;
}

function hue(token: string | undefined): number | null {
  if (token === undefined) return null;
  const t = token.trim().toLowerCase();
  if (t === "none") return 0;
  const m = new RegExp(`^(${NUM})(deg|rad|grad|turn)?$`).exec(t);
  if (!m) return null;
  const v = parseFloat(m[1]!);
  const unit = m[2] ?? "deg";
  const deg = unit === "rad" ? (v * 180) / Math.PI : unit === "grad" ? v * 0.9 : unit === "turn" ? v * 360 : v;
  return ((deg % 360) + 360) % 360;
}

/** Split a colour function's arguments: "a b c / d" or "a, b, c, d" → [a, b, c, d?]. */
function args(body: string): string[] | null {
  const s = body.trim();
  if (s.includes(",")) {
    const parts = s.split(",").map((p) => p.trim());
    return parts.length === 3 || parts.length === 4 ? parts : null;
  }
  const [main, alpha, extra] = s.split("/").map((p) => p.trim());
  if (extra !== undefined) return null;
  const parts = main!.split(/\s+/).filter(Boolean);
  if (parts.length !== 3) return null;
  return alpha !== undefined ? [...parts, alpha] : parts;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

/** Any plain CSS colour a bundle may hold, as sRGB; null for anything else (var(), color-mix(), …). */
export function parseColor(input: string): Rgba | null {
  const s = String(input ?? "").trim().toLowerCase();
  if (!s) return null;
  if (s.startsWith("#")) return hexToRgba(s.slice(1));
  const named = NAMED_COLORS.get(s);
  if (named) return hexToRgba(named);
  const fn = /^([a-z]+)\((.*)\)$/.exec(s);
  if (!fn) return null;
  const name = fn[1]!;
  const a = args(fn[2]!);
  if (!a) return null;
  const alpha = a[3] === undefined ? 1 : arg(a[3], 1);
  if (alpha === null) return null;
  switch (name) {
    case "rgb":
    case "rgba": {
      const [r, g, b] = [arg(a[0], 255), arg(a[1], 255), arg(a[2], 255)];
      if (r === null || g === null || b === null) return null;
      return { r: clamp01(r / 255), g: clamp01(g / 255), b: clamp01(b / 255), a: clamp01(alpha) };
    }
    case "hsl":
    case "hsla": {
      const h = hue(a[0]);
      const sat = arg(a[1], 100);
      const light = arg(a[2], 100);
      if (h === null || sat === null || light === null) return null;
      const [r, g, b] = hslToRgb(h, clamp01(sat / 100), clamp01(light / 100));
      return { r, g, b, a: clamp01(alpha) };
    }
    case "oklch": {
      const l = arg(a[0], 1);
      const c = arg(a[1], 0.4);
      const h = hue(a[2]);
      if (l === null || c === null || h === null) return null;
      return oklchToRgba({ l, c, h, a: clamp01(alpha) });
    }
    case "oklab": {
      const l = arg(a[0], 1);
      const A = arg(a[1], 0.4);
      const B = arg(a[2], 0.4);
      if (l === null || A === null || B === null) return null;
      const [r, g, b] = oklabToLinear(l, A, B);
      return { r: fromLinear(r), g: fromLinear(g), b: fromLinear(b), a: clamp01(alpha) };
    }
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------------------------------

const byte = (v: number) => Math.round(clamp01(v) * 255);
const hex2 = (v: number) => byte(v).toString(16).padStart(2, "0").toUpperCase();

/** `#RRGGBB`, or `#RRGGBBAA` when not opaque. Channels are clipped to sRGB. */
export function toHex(c: Rgba): string {
  const base = `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`;
  return byte(c.a) === 255 ? base : `${base}${hex2(c.a)}`;
}

/** `#RRGGBB` for a native colour picker (no alpha). */
export function toHex6(c: Rgba): string {
  return `#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`.toLowerCase();
}

const trim = (v: number, digits: number) => {
  const s = v.toFixed(digits);
  return s.includes(".") ? s.replace(/0+$/, "").replace(/\.$/, "") : s;
};

/** `oklch(L C H)` or `oklch(L C H / A)`: L and C to 4 decimals, H to 2, trailing zeros dropped. */
export function formatOklch(o: Oklch): string {
  const alpha = o.a >= 1 - 1e-6 ? "" : ` / ${trim(o.a, 4)}`;
  const c = o.c < 5e-5 ? 0 : o.c;
  return `oklch(${trim(o.l, 4)} ${trim(c, 4)} ${trim(c === 0 ? 0 : o.h, 2)}${alpha})`;
}

/** A colour value shown three ways: the hex field, the oklch field and the picker. */
export function describeColor(value: string): { hex: string; oklch: string; picker: string } | null {
  const c = parseColor(value);
  if (!c) return null;
  const inside = { ...c, r: clamp01(c.r), g: clamp01(c.g), b: clamp01(c.b) };
  return { hex: toHex(inside), oklch: formatOklch(rgbaToOklch(inside)), picker: toHex6(inside) };
}

// ---------------------------------------------------------------------------------------------------
// What a person types
// ---------------------------------------------------------------------------------------------------

/**
 * The hex field: 3, 4, 6 or 8 hex digits, `#` optional. Returns the value to store (`#RRGGBB` or
 * `#RRGGBBAA`, upper case), or null when the text is not a colour (`#12` applies nothing).
 */
export function parseHexInput(text: string): string | null {
  const t = String(text ?? "").trim().replace(/^#/, "");
  const c = hexToRgba(t);
  return c ? toHex(c) : null;
}

/**
 * The oklch field: `oklch(L C H [/ A])` or bare `L C H [/ A]` (L as a number or a percentage, H with an
 * optional angle unit). Out of gamut → pulled into sRGB (clamped). Returns the value to store and
 * whether it was clamped, or null when the text is not an oklch colour.
 */
export function parseOklchInput(text: string): { value: string; clamped: boolean } | null {
  let t = String(text ?? "").trim().toLowerCase();
  const fn = /^oklch\((.*)\)$/.exec(t);
  if (fn) t = fn[1]!;
  else if (/[a-z]+\(/.test(t)) return null;
  const a = args(t);
  if (!a || t.includes(",")) return null;
  const l = arg(a[0], 1);
  const c = arg(a[1], 0.4);
  const h = hue(a[2]);
  const alpha = a[3] === undefined ? 1 : arg(a[3], 1);
  if (l === null || c === null || h === null || alpha === null) return null;
  const { color, clamped } = clampOklch({ l, c, h, a: alpha });
  return { value: formatOklch(color), clamped };
}

/** The value with its alpha replaced: what the picker writes back (it has no alpha of its own). */
export function withPickerRgb(current: string, pickerHex: string): string | null {
  const next = parseHexInput(pickerHex);
  if (!next) return null;
  const cur = parseColor(current);
  if (!cur || byte(cur.a) === 255) return next;
  return `${next.slice(0, 7)}${hex2(cur.a)}`;
}
