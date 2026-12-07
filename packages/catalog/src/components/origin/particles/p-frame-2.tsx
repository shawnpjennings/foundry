// Origin UI (coss ui) particle p-frame-2 — @coss/p-frame-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PFrame2`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@foundry/catalog/components/origin/collapsible";
import { Frame, FrameHeader, FramePanel } from "@foundry/catalog/components/origin/frame";

export default function Particle() {
  return (
    <Frame className="w-full">
      <Collapsible>
        <FrameHeader className="flex-row items-center justify-between px-2 py-2">
          <CollapsibleTrigger
            className="data-[panel-open]:[&_svg]:rotate-180"
            render={<Button variant="ghost" />}
          >
            <Icon name="chevron-down" data-foundry-icon="functional" className="size-4" />
            Section header
          </CollapsibleTrigger>
          <Button aria-label="Delete" size="icon" variant="ghost">
            <Icon name="trash" data-foundry-icon="functional" />
          </Button>
        </FrameHeader>
        <CollapsiblePanel>
          <FramePanel>
            <h2 className="font-semibold text-sm">Section title</h2>
            <p className="text-muted-foreground text-sm">Section description</p>
          </FramePanel>
        </CollapsiblePanel>
      </Collapsible>
    </Frame>
  );
}

export { Particle as PFrame2 };
