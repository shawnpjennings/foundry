// Origin UI (coss ui) particle p-tabs-11 — @coss/p-tabs-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTabs11`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@foundry/catalog/components/origin/tabs";

export default function Particle() {
  return (
    <Tabs
      className="w-full flex-row"
      defaultValue="tab-1"
      orientation="vertical"
    >
      <div className="border-s">
        <TabsList variant="underline">
          <TabsTab value="tab-1">
            <Icon name="home" data-foundry-icon="decorative" aria-hidden="true" />
            Overview
          </TabsTab>
          <TabsTab value="tab-2">
            <Icon name="panels-top-left" data-foundry-icon="decorative" aria-hidden="true" />
            Projects
          </TabsTab>
          <TabsTab value="tab-3">
            <Icon name="settings" data-foundry-icon="decorative" aria-hidden="true" />
            Settings
          </TabsTab>
        </TabsList>
      </div>
      <TabsPanel value="tab-1">
        <p className="p-4 text-center text-muted-foreground text-xs">
          Overview content
        </p>
      </TabsPanel>
      <TabsPanel value="tab-2">
        <p className="p-4 text-center text-muted-foreground text-xs">
          Projects content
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

export { Particle as PTabs11 };
