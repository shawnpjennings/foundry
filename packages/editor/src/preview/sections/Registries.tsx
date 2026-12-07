// Registries (K3 AC 6): where the kitchen sink names the components installed from other registries. Since the owner's
// decision 20 (2026-10-04, foundry-6as) they live in a view of their own beside the sink, the Registries gallery
// (../gallery/RegistriesGallery.tsx: Origin UI, Kibo UI, Tremor and assistant-ui, a thousand items and more, each under
// its source, read through the same tokens), so the sink stays the core catalog and Pages, what a theme is edited
// against, and its edits reach the preview within 100 ms (U2 AC 3). This section says so and opens the gallery; the
// studio's Go-to bar and the well's view switch do too. What was installed from where: docs/registries.md.
import { Button, Icon } from "@foundry/catalog";
import { requestView } from "../view";
import { Row, SinkSection } from "./parts";

export { AI_IDS } from "./aui-ids";

export function Registries() {
  return (
    <SinkSection
      id="registries"
      title="Registries"
      lede="Origin UI, Kibo UI, Tremor and assistant-ui have a view of their own beside the kitchen sink: the Registries gallery, every item under its source, read through the same tokens."
    >
      <Row>
        <Button variant="outline" data-testid="foundry-open-registries" onClick={() => requestView("registries")}>
          Open the Registries gallery
          <Icon name="arrow-right" data-foundry-icon="decorative" />
        </Button>
      </Row>
    </SinkSection>
  );
}
