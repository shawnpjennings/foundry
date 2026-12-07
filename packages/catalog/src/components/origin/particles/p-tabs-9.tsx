// Origin UI (coss ui) particle p-tabs-9 — @coss/p-tabs-9 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTabs9`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@foundry/catalog/components/origin/tabs";

export default function Particle() {
  return (
    <Tabs className="items-center" defaultValue="tab-1">
      <div className="border-b">
        <TabsList variant="underline">
          <TabsTab
            className="h-auto! flex-col gap-1.5 py-[calc(--spacing(2)-1px)]"
            value="tab-1"
          >
            <Icon name="home" data-foundry-icon="decorative" aria-hidden="true" className="opacity-60" size={16} />
            Overview
          </TabsTab>
          <TabsTab
            className="h-auto! flex-col gap-1.5 py-[calc(--spacing(2)-1px)]"
            value="tab-2"
          >
            <Icon name="panels-top-left" data-foundry-icon="decorative"
              aria-hidden="true"
              className="opacity-60"
              size={16}
            />
            Projects
          </TabsTab>
          <TabsTab
            className="h-auto! flex-col gap-1.5 py-[calc(--spacing(2.5)-1px)]"
            value="tab-3"
          >
            <Icon name="box" data-foundry-icon="decorative" aria-hidden="true" className="opacity-60" size={16} />
            Packages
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
          Packages content
        </p>
      </TabsPanel>
    </Tabs>
  );
}

export { Particle as PTabs9 };
