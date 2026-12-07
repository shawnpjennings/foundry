// The kitchen sink (K3, foundry-45t): what one preview pane shows — every section of the catalog in
// order (ACCEPTANCE § K3 AC 6), live components plus their states rows. It renders inside a
// PreviewPane (the theme scope) and reads only that pane's variables, so the same element tree in the
// light and the dark pane differs only by the tokens around it.
//
// Every section is live: K1's core families, K2's extended ones (Tabs and List in Navigation, Dialog and Dropdown
// menu in Overlays, Table, Chart, Avatar and Progress in Data, Blockquote in Type and in the article page), shadcn core's
// whole set and K5's pages. Each lives in ./sections/<Name>.tsx. The registries (Origin UI, Kibo UI, Tremor,
// assistant-ui) have a view of their own beside the sink since decision 20 (./gallery/RegistriesGallery.tsx); the
// sink's Registries section opens it.
//
// The first paint shows every section with its own rows. shadcn core's specimens below Actions mount after it, in idle
// time, a few per frame, in both panes in the same commit (./sections/later.tsx; decision 18, foundry-6as). When the
// last has mounted, each pane showing the sink carries data-sink="complete" (./PreviewPane.tsx): what a spec or
// `foundry check` waits for before it reads the whole sink. What keeps the first paint and every edit fast is in the
// sections (charts drawn once, looping specimens paused off screen) and in preview.css (off-screen parts skip rendering).
import { memo, useEffect } from "react";
import { Actions } from "./sections/Actions";
import { Data } from "./sections/Data";
import { Forms } from "./sections/Forms";
import { Navigation } from "./sections/Navigation";
import { Overlays } from "./sections/Overlays";
import { Pages } from "./sections/Pages";
import { Registries } from "./sections/Registries";
import { Status } from "./sections/Status";
import { Surfaces } from "./sections/Surfaces";
import { Type } from "./sections/Type";
import { setPatience, startSink } from "./sections/later";

export { SECTION_IDS, type SectionId } from "./sections/parts";

/**
 * Memoised with no props: a token edit re-renders the pane (its variables) and never the sink, so an
 * edit reaches the preview within a frame (U2 AC 3: 100 ms).
 */
export const KitchenSink = memo(function KitchenSink() {
  // After the first commit (every place has queued its slot by now): mount the rest once the first paint is drawn.
  useEffect(() => {
    setPatience(false);
    startSink();
  }, []);
  return (
    <div className="fks">
      <Actions />
      <Forms />
      <Status />
      <Surfaces />
      <Navigation />
      <Overlays />
      <Data />
      <Type />
      <Registries />
      <Pages />
    </div>
  );
});
