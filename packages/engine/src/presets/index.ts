// The three presets as data (R3). Frozen: a preset is never overwritten (R17); callers edit a copy
// (`structuredClone(presets.rawblock)`).
import type { Bundle } from "../schema.ts";
import { neutral } from "./neutral.ts";
import { rawblock } from "./rawblock.ts";
import { voicebox } from "./voicebox.ts";

export const PRESET_NAMES = ["neutral", "rawblock", "voicebox"] as const;
export type PresetName = (typeof PRESET_NAMES)[number];

function deepFreeze<T>(x: T): T {
  if (x && typeof x === "object" && !Object.isFrozen(x)) {
    Object.freeze(x);
    for (const v of Object.values(x as Record<string, unknown>)) deepFreeze(v);
  }
  return x;
}

export const presets: Readonly<Record<PresetName, Bundle>> = deepFreeze({ neutral, rawblock, voicebox });
