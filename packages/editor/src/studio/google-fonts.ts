// Choosing a Google Font at runtime (U2 AC 6, AC 13). The presets' own faces are self-hosted
// (../preview/fonts.ts); a family a person names in a font field is fetched from Google Fonts: the
// css2 stylesheet is read, each @font-face becomes a FontFace in document.fonts, and the Latin face is
// loaded. Any failure (offline, blocked, an unknown family) resolves `false`: the control shows
// `foundry-font-warning` and the preview falls back to the rest of the stack.
import { googleFont } from "@foundry/engine";
import { isGenericFamily } from "./controls";

/** Families the preview already carries (Fontsource): used from the stack without a request. */
export const SELF_HOSTED: ReadonlySet<string> = new Set(["geist", "geist mono", "archivo black", "work sans", "space mono"]);

/** Faces the OS provides; never requested (a request would only fail and hide them). */
const SYSTEM = new Set([
  "-apple-system", "blinkmacsystemfont", "segoe ui", "roboto", "helvetica", "helvetica neue", "arial", "arial black",
  "impact", "georgia", "times", "times new roman", "courier", "courier new", "menlo", "monaco", "consolas",
  "sfmono-regular", "sf mono", "liberation mono", "noto sans", "noto color emoji", "apple color emoji",
  "segoe ui emoji", "segoe ui symbol",
]);

/** A family worth a Google Fonts request when a bundle names it (not self-hosted, generic or system). */
export const wantsRequest = (family: string) => {
  const f = family.trim().toLowerCase();
  return f !== "" && !SELF_HOSTED.has(f) && !SYSTEM.has(f) && !isGenericFamily(f);
};

/**
 * A family name that is complete as typed (foundry-4ot): one Google Fonts serves, one the preview carries, a system
 * face or a generic family. A font field applies such a name when the typing pauses; any other name waits for Enter,
 * so a half-typed "Archiv" is never requested.
 */
export const knownFamily = (family: string) => {
  const f = family.trim().replace(/^'(.*)'$/, "$1").trim();
  const k = f.toLowerCase();
  return k !== "" && (googleFont(f) !== null || SELF_HOSTED.has(k) || SYSTEM.has(k) || isGenericFamily(k));
};

const TIMEOUT_MS = 8_000;
const CSS2 = "https://fonts.googleapis.com/css2";

const cssUrl = (family: string, weights: boolean) =>
  `${CSS2}?family=${encodeURIComponent(family.trim()).replace(/%20/g, "+")}${weights ? ":wght@400;500;600;700" : ""}&display=swap`;

interface FaceSpec {
  src: string;
  weight: string;
  style: string;
  unicodeRange?: string;
  latin: boolean;
}

/** The @font-face blocks of a css2 response. */
export function parseFontFaces(css: string): FaceSpec[] {
  const out: FaceSpec[] = [];
  const re = /(?:\/\*\s*([\w-]+)\s*\*\/\s*)?@font-face\s*\{([^}]*)\}/g;
  for (const m of css.matchAll(re)) {
    const body = m[2]!;
    const prop = (name: string) => new RegExp(`${name}\\s*:\\s*([^;]+);?`, "i").exec(body)?.[1]?.trim();
    const src = prop("src");
    if (!src) continue;
    const range = prop("unicode-range");
    out.push({
      src,
      weight: prop("font-weight") ?? "400",
      style: prop("font-style") ?? "normal",
      unicodeRange: range,
      latin: m[1] === "latin" || !range || /U\+0000-00FF/i.test(range),
    });
  }
  return out;
}

const withTimeout = <T,>(p: Promise<T>, ms: number): Promise<T> =>
  Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);

async function fetchCss(family: string): Promise<string> {
  let res = await fetch(cssUrl(family, true));
  if (!res.ok) res = await fetch(cssUrl(family, false)); // a family without all four weights
  if (!res.ok) throw new Error(`Google Fonts has no "${family}" (${res.status})`);
  return res.text();
}

async function load(family: string): Promise<boolean> {
  if (typeof document === "undefined" || typeof FontFace === "undefined") return false;
  try {
    const faces = parseFontFaces(await withTimeout(fetchCss(family), TIMEOUT_MS));
    if (!faces.length) return false;
    const made = faces.map((f) => {
      const face = new FontFace(family.trim(), f.src, { weight: f.weight, style: f.style, display: "swap", ...(f.unicodeRange ? { unicodeRange: f.unicodeRange } : {}) });
      document.fonts.add(face);
      return { face, latin: f.latin };
    });
    const first = made.filter((f) => f.latin);
    await withTimeout(Promise.all((first.length ? first : made).map((f) => f.face.load())), TIMEOUT_MS);
    return true;
  } catch {
    return false;
  }
}

const requests = new Map<string, Promise<boolean>>();

/** Load a family from Google Fonts once; `retry` asks again after a failure. Resolves whether it loaded. */
export function loadGoogleFont(family: string, retry = false): Promise<boolean> {
  const key = family.trim().toLowerCase();
  const known = requests.get(key);
  if (known && !retry) return known;
  const p = load(family);
  requests.set(key, p);
  return p;
}
