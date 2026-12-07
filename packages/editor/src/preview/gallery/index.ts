// The Registries gallery's sources, by id and title, without their contents (decision 20, foundry-6as): what the
// studio's chrome (the Go-to bar) names in the gallery view, light enough for the first paint's module graph. The
// gallery itself (./RegistriesGallery.tsx, its specimens and their libraries) loads when the view opens.
import { added } from "@foundry/catalog";

export interface GallerySourceRef {
  /** `foundry-gallery-<id>` (the source's section) and `foundry-reg-<id>` (its group). */
  id: string;
  title: string;
}

/** The registries K4 shows (CONTRACT § Studio → Registries), in the gallery's order. */
export const K4_SOURCES: readonly GallerySourceRef[] = [
  { id: "origin", title: "Origin UI" },
  { id: "kibo", title: "Kibo UI" },
  { id: "tremor", title: "Tremor" },
  { id: "assistant", title: "assistant-ui" },
];

/** K4's sources, then one per `foundry add` source K4 does not show, in the order first added. */
export function gallerySourceRefs(): GallerySourceRef[] {
  const k4 = new Set(K4_SOURCES.map((s) => s.id));
  const more: GallerySourceRef[] = [];
  for (const a of added) if (!k4.has(a.group) && !more.some((m) => m.id === a.group)) more.push({ id: a.group, title: a.groupTitle });
  return [...K4_SOURCES, ...more];
}
