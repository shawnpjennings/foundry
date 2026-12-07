// Origin UI (coss ui) particle p-tabs-12 — @coss/p-tabs-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTabs12`: the proof page imports it by name);
// lucide icons → the catalog's Icon; disabled opacity → `--disabled-opacity`; `rounded-full` pills and dots →
// `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { Icon } from "@foundry/catalog/components/icon";
import { Badge } from "@foundry/catalog/components/origin/badge";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@foundry/catalog/components/origin/tabs";

export default function Particle() {
  return (
    <Tabs className="items-center" defaultValue="tab-1">
      <TabsList>
        <TabsTab aria-label="Overview" className="size-10!" value="tab-1">
          <Icon name="home" data-foundry-icon="functional" aria-hidden="true" />
        </TabsTab>
        <TabsTab aria-label="Inbox" className="size-10!" value="tab-2">
          <Icon name="inbox" data-foundry-icon="decorative" aria-hidden="true" />
          <Badge
            className="absolute end-0 top-0 rounded-4xl not-in-data-[active]:opacity-(--disabled-opacity)"
            size="sm"
          >
            5
          </Badge>
        </TabsTab>
        <TabsTab aria-label="Settings" className="size-10!" value="tab-3">
          <Icon name="settings" data-foundry-icon="functional" aria-hidden="true" />
        </TabsTab>
      </TabsList>
      <TabsPanel value="tab-1">
        <p className="p-4 text-center text-muted-foreground text-xs">
          Overview content
        </p>
      </TabsPanel>
      <TabsPanel value="tab-2">
        <p className="p-4 text-center text-muted-foreground text-xs">
          Inbox content
        </p>
      </TabsPanel>
      <TabsPanel value="tab-3">
        <p className="p-4 text-center text-muted-foreground text-xs">
          Settings content
        </p>
      </TabsPanel>
    </Tabs>
  );
}

export { Particle as PTabs12 };
