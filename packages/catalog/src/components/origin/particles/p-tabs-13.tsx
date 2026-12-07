// Origin UI (coss ui) particle p-tabs-13 — @coss/p-tabs-13 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTabs13`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@foundry/catalog/components/origin/tabs";
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@foundry/catalog/components/origin/tooltip";

export default function Particle() {
  return (
    <TooltipProvider>
      <Tabs className="items-center" defaultValue="tab-1">
        <TabsList>
          <Tooltip>
            <TooltipTrigger
              render={<TabsTab aria-label="Overview" value="tab-1" />}
            >
              <Icon name="home" data-foundry-icon="functional" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipPopup>Overview</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<TabsTab aria-label="Projects" value="tab-2" />}
            >
              <Icon name="panels-top-left" data-foundry-icon="functional" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipPopup>Projects</TooltipPopup>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<TabsTab aria-label="Settings" value="tab-3" />}
            >
              <Icon name="settings" data-foundry-icon="functional" aria-hidden="true" />
            </TooltipTrigger>
            <TooltipPopup>Settings</TooltipPopup>
          </Tooltip>
        </TabsList>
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
    </TooltipProvider>
  );
}

export { Particle as PTabs13 };
