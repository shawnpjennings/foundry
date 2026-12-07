// The studio URL (CONTRACT § Studio; U1 AC 9): `/?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>&mode=<light|dark|both>`,
// and `&view=registries` for the Registries gallery instead of the kitchen sink (decision 20, foundry-6as).
// A missing bundle opens Neutral; an unknown name falls back to Neutral with a notice. An absolute path
// to a `*.foundry.json` is returned as `file`: the studio asks the dev server for it (U1) and falls back
// to Neutral with a notice when the file is missing or not a bundle.
import { PRESET_NAMES, presets, type Bundle, type ModeName, type PresetName } from "@foundry/engine";
import type { EditingMode } from "./editing";
import { PREVIEW_VIEWS, type PreviewView } from "./view";

export interface StudioParams {
  /** The preset to show first (Neutral while a `file` loads, and when it fails). */
  bundle: Bundle;
  /** The preset the bundle came from. */
  preset: PresetName;
  /** An absolute path to a `*.foundry.json` to open instead of the preset. */
  file?: string;
  /** The editing mode (`?mode=`); the preview always shows both panes. */
  mode: EditingMode;
  /** What the preview shows (`?view=`): the kitchen sink, or the Registries gallery. */
  view: PreviewView;
  /** Set when a URL value could not be honoured; the studio shows it (`foundry-notice`). */
  notice?: string;
}

/** An absolute path on this machine (POSIX, or a Windows drive path). */
export const isAbsolutePath = (p: string) => /^(?:\/|[A-Za-z]:[\\/])/.test(p);

export function parseStudioParams(search: string): StudioParams {
  const q = new URLSearchParams(search);
  const notices: string[] = [];

  let preset: PresetName = "neutral";
  let file: string | undefined;
  const raw = q.get("bundle")?.trim() ?? "";
  if (raw !== "") {
    const key = raw.toLowerCase();
    if ((PRESET_NAMES as readonly string[]).includes(key)) preset = key as PresetName;
    else if (raw.endsWith(".foundry.json") && isAbsolutePath(raw)) file = raw;
    else if (raw.endsWith(".foundry.json")) notices.push(`"${raw}" is not an absolute path. Showing Neutral.`);
    else notices.push(`No bundle named "${raw}". Showing Neutral.`);
  }

  let mode: EditingMode = "light";
  const m = q.get("mode")?.trim().toLowerCase() ?? "";
  if (m === "dark" || m === "both") mode = m;
  else if (m !== "" && m !== "light") notices.push(`No mode named "${m}". Editing light.`);

  let view: PreviewView = "sink";
  const v = q.get("view")?.trim().toLowerCase() ?? "";
  if ((PREVIEW_VIEWS as readonly string[]).includes(v)) view = v as PreviewView;
  else if (v !== "") notices.push(`No preview view named "${v}". Showing the kitchen sink.`);

  return { bundle: presets[preset], preset, mode, view, ...(file ? { file } : {}), ...(notices.length ? { notice: notices.join(" ") } : {}) };
}

/**
 * Which mode an `unset` mode is the undesigned copy of (R2): the other one, when that one is designed.
 * A designed mode is its own source. The copy is stored in the bundle when the mode is created (a preset, an
 * import) and does not follow later edits to the other mode (W-DoD step 4: a light edit leaves the dark pane as
 * it was), so a pane always renders its own mode's roles; this names the source for the banner and the
 * confirmation.
 */
export function sourceMode(bundle: Bundle, mode: ModeName): ModeName {
  const other: ModeName = mode === "light" ? "dark" : "light";
  return bundle.modes?.[mode]?.unset && !bundle.modes?.[other]?.unset ? other : mode;
}

/** The value of `data-foundry-theme`: the bundle's name as a slug. */
export function themeSlug(bundle: Bundle): string {
  return bundle.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "theme";
}
