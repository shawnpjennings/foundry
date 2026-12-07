// Opening `?bundle=/abs/path/x.foundry.json` (U1 AC 9; W-DoD step 12). The browser cannot read the
// disk, so the studio's dev server answers `GET /__foundry/bundle?path=<abs>` with the file's JSON
// (apps/studio/vite.config.ts). The answer is validated like any bundle; anything wrong comes back as
// a sentence for `foundry-notice`, and the studio stays on Neutral.
import { bundleSlug, validateBundle, type Bundle } from "@foundry/engine";

export const BUNDLE_ENDPOINT = "/__foundry/bundle";

export type BundleFileResult = { ok: true; bundle: Bundle } | { ok: false; reason: string };

/** Check a parsed `*.foundry.json`: a bundle, or the first reasons it is not one. */
export function checkBundleJson(json: unknown, path: string): BundleFileResult {
  const v = validateBundle(json);
  if (v.ok) return { ok: true, bundle: json as Bundle };
  const why = [...v.missing.map((m) => `missing ${m}`), ...v.errors].slice(0, 3).join("; ");
  return { ok: false, reason: `${path} is not a Foundry bundle (${why}).` };
}

export async function fetchBundleFile(path: string, fetcher: typeof fetch = fetch): Promise<BundleFileResult> {
  let res: Response;
  try {
    res = await fetcher(`${BUNDLE_ENDPOINT}?path=${encodeURIComponent(path)}`, { cache: "no-store" });
  } catch {
    return { ok: false, reason: `Could not reach the studio server to open ${path}.` };
  }
  let body: { bundle?: unknown; error?: string } = {};
  try {
    body = (await res.json()) as typeof body;
  } catch {
    /* not JSON: reported below */
  }
  if (!res.ok || body.bundle === undefined) return { ok: false, reason: body.error ?? `Could not open ${path} (${res.status}).` };
  return checkBundleJson(body.bundle, path);
}

// ---------------------------------------------------------------------------------------------------
// Export bundle JSON (U5 AC 3): `JSON.stringify(bundle)`, the same file the CLI writes, named from the bundle.
// ---------------------------------------------------------------------------------------------------

/** The `*.foundry.json` text of a bundle: exactly `JSON.stringify(bundle)` (CONTRACT § CLI). */
export const bundleJson = (bundle: Bundle) => JSON.stringify(bundle);

/** `<slug>.foundry.json`, from the bundle's name. */
export const bundleFileName = (bundle: Bundle) => `${bundleSlug(bundle.name) || "bundle"}.foundry.json`;

/** Hand a text file to the browser's downloads. */
export function downloadText(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
