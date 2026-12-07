// Origin UI (coss ui) particle p-preview-card-1 — @coss/p-preview-card-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PPreviewCard1`: the proof page imports it by
// name); lucide icons → the catalog's Icon; Tailwind palette status hues → the status roles (success, warning,
// destructive, info); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square
// theme).
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@foundry/catalog/components/origin/preview-card";

export default function Particle() {
  return (
    <PreviewCard>
      <PreviewCardTrigger render={<Button variant="ghost" />}>
        coss.com/ui
      </PreviewCardTrigger>
      <PreviewCardPopup>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h4 className="font-medium text-sm">coss.com/ui</h4>
            <p className="text-muted-foreground text-sm">
              Beautifully designed components that you can copy and paste into
              your apps.
            </p>
          </div>
          <div className="flex items-center gap-4 text-muted-foreground text-xs">
            <div className="flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-2 rounded-4xl bg-info"
              />
              <span>TypeScript</span>
            </div>
            <div className="flex items-center gap-1">
              <Icon name="star" data-foundry-icon="decorative" className="size-3" />
              <span>58.2k</span>
            </div>
            <div className="flex items-center gap-1">
              <Icon name="corner-up-left" data-foundry-icon="decorative" className="size-3" />
              <span>5.1k</span>
            </div>
          </div>
        </div>
      </PreviewCardPopup>
    </PreviewCard>
  );
}

export { Particle as PPreviewCard1 };
