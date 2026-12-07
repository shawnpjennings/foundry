// CSS colour parsing for the exporters (E3, E4): a literal CSS colour → its colour space, components and
// alpha, the way DTCG 2025.10 writes a colour token (`{ colorSpace, components, alpha, hex }`), plus an
// sRGB hex for the spaces that convert. Also answers which values the pinned Google DESIGN.md linter
// (@google/design.md@0.3.0) accepts in the front matter's `colors` (probed: hex, named colours and
// rgb/hsl/hwb/lab/lch/oklab/oklch with numeric arguments pass; color-mix(), color(), var(), currentColor and
// a `none` component fail). It also holds the colour maths the contrast engine (E5, ./contrast.ts) and the
// editor's colour fields share: the sRGB transfer functions and OKLab (Björn Ottosson's matrices, which CSS
// Color 4 derives from; agrees with Chromium's conversion to well under one 8-bit step).

export type ColorSpace = "srgb" | "hsl" | "hwb" | "lab" | "lch" | "oklab" | "oklch";

export interface ParsedColor {
  space: ColorSpace;
  /** DTCG ranges: srgb 0–1; hsl/hwb [h 0–360, 0–100, 0–100]; lab/lch L 0–100; oklab/oklch L 0–1. */
  components: (number | "none")[];
  alpha: number;
}

// CSS Color 4 named colours (transparent handled on its own). Values from the CSS spec.
const NAMED_DATA = [
  "aliceblue:f0f8ff antiquewhite:faebd7 aqua:00ffff aquamarine:7fffd4 azure:f0ffff beige:f5f5dc",
  "bisque:ffe4c4 black:000000 blanchedalmond:ffebcd blue:0000ff blueviolet:8a2be2 brown:a52a2a",
  "burlywood:deb887 cadetblue:5f9ea0 chartreuse:7fff00 chocolate:d2691e coral:ff7f50 cornflowerblue:6495ed",
  "cornsilk:fff8dc crimson:dc143c cyan:00ffff darkblue:00008b darkcyan:008b8b darkgoldenrod:b8860b",
  "darkgray:a9a9a9 darkgrey:a9a9a9 darkgreen:006400 darkkhaki:bdb76b darkmagenta:8b008b",
  "darkolivegreen:556b2f darkorange:ff8c00 darkorchid:9932cc darkred:8b0000 darksalmon:e9967a",
  "darkseagreen:8fbc8f darkslateblue:483d8b darkslategrey:2f4f4f darkslategray:2f4f4f darkturquoise:00ced1",
  "darkviolet:9400d3 deeppink:ff1493 deepskyblue:00bfff dimgray:696969 dimgrey:696969 dodgerblue:1e90ff",
  "firebrick:b22222 floralwhite:fffaf0 forestgreen:228b22 fuchsia:ff00ff gainsboro:dcdcdc ghostwhite:f8f8ff",
  "gold:ffd700 goldenrod:daa520 gray:808080 grey:808080 green:008000 greenyellow:adff2f honeydew:f0fff0",
  "hotpink:ff69b4 indianred:cd5c5c indigo:4b0082 ivory:fffff0 khaki:f0e68c lavender:e6e6fa",
  "lavenderblush:fff0f5 lawngreen:7cfc00 lemonchiffon:fffacd lightblue:add8e6 lightcoral:f08080",
  "lightcyan:e0ffff lightgoldenrodyellow:fafad2 lightgray:d3d3d3 lightgrey:d3d3d3 lightgreen:90ee90",
  "lightpink:ffb6c1 lightsalmon:ffa07a lightseagreen:20b2aa lightskyblue:87cefa",
  "lightslategray:778899 lightslategrey:778899 lightsteelblue:b0c4de lightyellow:ffffe0 lime:00ff00",
  "limegreen:32cd32 linen:faf0e6 magenta:ff00ff maroon:800000 mediumaquamarine:66cdaa mediumblue:0000cd",
  "mediumorchid:ba55d3 mediumpurple:9370db mediumseagreen:3cb371 mediumslateblue:7b68ee",
  "mediumspringgreen:00fa9a mediumturquoise:48d1cc mediumvioletred:c71585 midnightblue:191970",
  "mintcream:f5fffa mistyrose:ffe4e1 moccasin:ffe4b5 navajowhite:ffdead navy:000080 oldlace:fdf5e6",
  "olive:808000 olivedrab:6b8e23 orange:ffa500 orangered:ff4500 orchid:da70d6 palegoldenrod:eee8aa",
  "palegreen:98fb98 paleturquoise:afeeee palevioletred:db7093 papayawhip:ffefd5 peachpuff:ffdab9",
  "peru:cd853f pink:ffc0cb plum:dda0dd powderblue:b0e0e6 purple:800080 rebeccapurple:663399 red:ff0000",
  "rosybrown:bc8f8f royalblue:4169e1 saddlebrown:8b4513 salmon:fa8072 sandybrown:f4a460 seagreen:2e8b57",
  "seashell:fff5ee sienna:a0522d silver:c0c0c0 skyblue:87ceeb slateblue:6a5acd slategray:708090",
  "slategrey:708090 snow:fffafa springgreen:00ff7f steelblue:4682b4 tan:d2b48c teal:008080 thistle:d8bfd8",
  "tomato:ff6347 turquoise:40e0d0 violet:ee82ee wheat:f5deb3 white:ffffff whitesmoke:f5f5f5 yellow:ffff00",
  "yellowgreen:9acd32",
];

/** Named colour → `#rrggbb` (lower-case names; `transparent` is not in the map). */
export const NAMED_COLOR_HEX: ReadonlyMap<string, string> = new Map(
  NAMED_DATA.join(" ").split(" ").map((e) => {
    const [name, hex] = e.split(":") as [string, string];
    return [name, `#${hex}`];
  }),
);

const FUNCTIONS: Record<string, ColorSpace> = {
  rgb: "srgb", rgba: "srgb", hsl: "hsl", hsla: "hsl", hwb: "hwb", lab: "lab", lch: "lch", oklab: "oklab", oklch: "oklch",
};

const NUMBER = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
const round = (n: number, places = 6) => {
  const f = 10 ** places;
  const r = Math.round(n * f) / f;
  return Object.is(r, -0) ? 0 : r;
};

/** One numeric argument: `50%` → { n: 50, pct: true }; `120deg` / `0.5turn` → degrees; `none`. */
function arg(raw: string): { n: number; pct: boolean } | "none" | null {
  const s = raw.trim().toLowerCase();
  if (s === "none") return "none";
  if (s.endsWith("%") && NUMBER.test(s.slice(0, -1))) return { n: Number(s.slice(0, -1)), pct: true };
  const angle = /^(.*?)(deg|grad|rad|turn)$/.exec(s);
  if (angle && NUMBER.test(angle[1]!)) {
    const v = Number(angle[1]);
    const deg = angle[2] === "deg" ? v : angle[2] === "grad" ? v * 0.9 : angle[2] === "rad" ? (v * 180) / Math.PI : v * 360;
    return { n: deg, pct: false };
  }
  return NUMBER.test(s) ? { n: Number(s), pct: false } : null;
}

/** Parse a literal CSS colour. `null` for anything else (var(), color-mix(), currentColor, keywords). */
export function parseColor(value: unknown): ParsedColor | null {
  if (typeof value !== "string") return null;
  const s = value.trim().toLowerCase();
  if (s === "") return null;
  if (s === "transparent") return { space: "srgb", components: [0, 0, 0], alpha: 0 };
  const named = NAMED_COLOR_HEX.get(s);
  if (named) return parseHex(named);
  if (s.startsWith("#")) return parseHex(s);

  const fn = /^([a-z]+)\((.*)\)$/.exec(s);
  if (!fn || !(fn[1]! in FUNCTIONS) || /[()]/.test(fn[2]!)) return null;
  const space = FUNCTIONS[fn[1]!]!;
  let body = fn[2]!.trim();
  let alphaRaw: string | undefined;
  let parts: string[];
  if (body.includes("/")) {
    const [main, a, ...rest] = body.split("/");
    if (rest.length) return null;
    body = main!.trim();
    alphaRaw = a!.trim();
    parts = body.split(/\s+/);
  } else if (body.includes(",")) {
    parts = body.split(",").map((p) => p.trim());
    if (parts.length === 4) alphaRaw = parts.pop();
  } else {
    parts = body.split(/\s+/);
  }
  if (parts.length !== 3) return null;
  const args = parts.map(arg);
  if (args.some((a) => a === null)) return null;
  const a = args as ({ n: number; pct: boolean } | "none")[];

  let alpha = 1;
  if (alphaRaw !== undefined) {
    const al = arg(alphaRaw);
    if (al === null) return null;
    alpha = al === "none" ? 0 : al.pct ? al.n / 100 : al.n;
  }
  alpha = Math.min(1, Math.max(0, alpha));

  const scale = (x: { n: number; pct: boolean } | "none", pctTo: number, plain = 1): number | "none" =>
    x === "none" ? "none" : x.pct ? round((x.n / 100) * pctTo) : round(x.n * plain);
  let components: (number | "none")[];
  switch (space) {
    case "srgb":
      components = a.map((x) => scale(x, 1, 1 / 255));
      break;
    case "hsl":
    case "hwb":
      components = [scale(a[0]!, 360), scale(a[1]!, 100), scale(a[2]!, 100)];
      break;
    case "lab":
      components = [scale(a[0]!, 100), scale(a[1]!, 125), scale(a[2]!, 125)];
      break;
    case "lch":
      components = [scale(a[0]!, 100), scale(a[1]!, 150), scale(a[2]!, 360)];
      break;
    case "oklab":
      components = [scale(a[0]!, 1), scale(a[1]!, 0.4), scale(a[2]!, 0.4)];
      break;
    case "oklch":
      components = [scale(a[0]!, 1), scale(a[1]!, 0.4), scale(a[2]!, 360)];
      break;
  }
  return { space, components, alpha: round(alpha) };
}

function parseHex(s: string): ParsedColor | null {
  const m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (!m || ![3, 4, 6, 8].includes(m[1]!.length)) return null;
  let h = m[1]!;
  if (h.length <= 4) h = [...h].map((c) => c + c).join("");
  const byte = (i: number) => parseInt(h.slice(i, i + 2), 16);
  return {
    space: "srgb",
    components: [round(byte(0) / 255), round(byte(2) / 255), round(byte(4) / 255)],
    alpha: h.length === 8 ? round(byte(6) / 255) : 1,
  };
}

// ---------------------------------------------------------------------------------------------------
// conversion to sRGB (for the DTCG `hex` fallback)
// ---------------------------------------------------------------------------------------------------

const num = (c: number | "none") => (c === "none" ? 0 : c);
const gamma = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
const mul = (m: number[], v: [number, number, number]): [number, number, number] => [
  m[0]! * v[0] + m[1]! * v[1] + m[2]! * v[2],
  m[3]! * v[0] + m[4]! * v[1] + m[5]! * v[2],
  m[6]! * v[0] + m[7]! * v[1] + m[8]! * v[2],
];

/** sRGB transfer, gamma-encoded → linear (sign kept, so out-of-gamut values stay usable). */
export function srgbToLinear(c: number): number {
  const s = Math.sign(c) || 1;
  const x = Math.abs(c);
  return s * (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
}

/** sRGB transfer, linear → gamma-encoded (sign kept). */
export function linearToSrgb(c: number): number {
  const s = Math.sign(c) || 1;
  const x = Math.abs(c);
  return s * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
}

/** Linear sRGB → OKLab. */
export function linearSrgbToOklab(r: number, g: number, b: number): [number, number, number] {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** OKLab → linear sRGB (unclipped: out-of-gamut colours fall outside 0–1). */
export function oklabToLinearSrgb(L: number, a: number, b: number): [number, number, number] {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const oklabToLinear = oklabToLinearSrgb;

/** Gamma-encoded sRGB (0–1) → OKLCh `[L, C, H°]`; hue 0 for greys. */
export function srgbToOklch(r: number, g: number, b: number): [number, number, number] {
  const [L, A, B] = linearSrgbToOklab(srgbToLinear(r), srgbToLinear(g), srgbToLinear(b));
  const C = Math.hypot(A, B);
  if (C < 1e-4) return [L, 0, 0];
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return [L, C, h < 0 ? h + 360 : h];
}

/** OKLCh → gamma-encoded sRGB, unclipped. */
export function oklchToSrgb(L: number, C: number, H: number): [number, number, number] {
  const h = (H * Math.PI) / 180;
  return oklabToLinearSrgb(L, C * Math.cos(h), C * Math.sin(h)).map(linearToSrgb) as [number, number, number];
}

// CSS Color 4: Lab (D50) → XYZ D50 → XYZ D65 (Bradford) → linear sRGB.
const D50_TO_D65 = [
  0.9554734527042182, -0.023098536874261423, 0.0632593086610217,
  -0.028369706963208136, 1.0099954580058226, 0.021041398966943008,
  0.012314001688319899, -0.020507696433477912, 1.3303659366080753,
];
const XYZ_TO_LINEAR_SRGB = [
  3.2409699419045226, -1.537383177570094, -0.4986107602930034,
  -0.9692436362808796, 1.8759675015077202, 0.04155505740717559,
  0.05563007969699366, -0.20397695888897652, 1.0569715142428786,
];
function labToLinear(L: number, a: number, b: number): [number, number, number] {
  const e = 216 / 24389;
  const k = 24389 / 27;
  const fy = (L + 16) / 116;
  const fx = fy + a / 500;
  const fz = fy - b / 200;
  const xr = fx ** 3 > e ? fx ** 3 : (116 * fx - 16) / k;
  const yr = L > k * e ? fy ** 3 : L / k;
  const zr = fz ** 3 > e ? fz ** 3 : (116 * fz - 16) / k;
  const d50: [number, number, number] = [xr * (0.3457 / 0.3585), yr, zr * ((1 - 0.3457 - 0.3585) / 0.3585)];
  return mul(XYZ_TO_LINEAR_SRGB, mul(D50_TO_D65, d50));
}

function hslToSrgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

/** The colour in sRGB, gamma-encoded, each channel clipped to 0–1. */
export function toSrgb(c: ParsedColor): [number, number, number] {
  const [x, y, z] = c.components.map(num) as [number, number, number];
  const hue = (h: number) => ((h % 360) + 360) % 360;
  let rgb: [number, number, number];
  switch (c.space) {
    case "srgb":
      rgb = [x, y, z];
      break;
    case "hsl":
      rgb = hslToSrgb(hue(x), y, z);
      break;
    case "hwb": {
      const w = y / 100, bl = z / 100;
      if (w + bl >= 1) {
        const g = w / (w + bl);
        rgb = [g, g, g];
      } else {
        rgb = hslToSrgb(hue(x), 100, 50).map((v) => v * (1 - w - bl) + w) as [number, number, number];
      }
      break;
    }
    case "oklab":
      rgb = oklabToLinear(x, y, z).map(gamma) as [number, number, number];
      break;
    case "oklch": {
      const h = (hue(z) * Math.PI) / 180;
      rgb = oklabToLinear(x, y * Math.cos(h), y * Math.sin(h)).map(gamma) as [number, number, number];
      break;
    }
    case "lab":
      rgb = labToLinear(x, y, z).map(gamma) as [number, number, number];
      break;
    case "lch": {
      const h = (hue(z) * Math.PI) / 180;
      rgb = labToLinear(x, y * Math.cos(h), y * Math.sin(h)).map(gamma) as [number, number, number];
      break;
    }
  }
  return rgb.map((v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0))) as [number, number, number];
}

/** `#rrggbb` (lower-case) of a parsed colour, alpha ignored. */
export function toHex(c: ParsedColor): string {
  return `#${toSrgb(c).map((v) => Math.round(v * 255).toString(16).padStart(2, "0")).join("")}`;
}

/** sRGB channels and alpha, each 0–1: `[r, g, b, a]`, gamma-encoded. */
export type Rgba = [number, number, number, number];

/** A literal CSS colour as gamma-encoded sRGB (clipped to the gamut) plus alpha; null when not a literal colour. */
export function toRgba(value: unknown): Rgba | null {
  const c = parseColor(value);
  if (!c) return null;
  const [r, g, b] = toSrgb(c);
  return [r, g, b, c.alpha];
}

/** A value the pinned Google DESIGN.md linter accepts as a colour (see the header). */
export function isLintSafeColor(value: unknown): value is string {
  const c = parseColor(value);
  return !!c && !c.components.includes("none");
}

/** The DTCG 2025.10 colour value: `{ colorSpace, components, alpha, hex }`; null when not a literal colour. */
export function dtcgColor(value: unknown): { colorSpace: ColorSpace; components: (number | "none")[]; alpha: number; hex: string } | null {
  const c = parseColor(value);
  return c ? { colorSpace: c.space, components: c.components, alpha: c.alpha, hex: toHex(c) } : null;
}
