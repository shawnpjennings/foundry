// Origin UI (coss ui) particle p-group-13 — @coss/p-group-13 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup13`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/origin/button";
import { Group, GroupSeparator } from "@foundry/catalog/components/origin/group";
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@foundry/catalog/components/origin/menu";

export default function Particle() {
  return (
    <Group aria-label="Subscription actions">
      <Button>Subscribe</Button>
      <GroupSeparator className="bg-primary/72" />
      <Menu>
        <MenuTrigger render={<Button aria-label="Copy options" size="icon" />}>
          <Icon name="chevron-down" data-foundry-icon="functional" aria-hidden="true" className="size-4" />
        </MenuTrigger>
        <MenuPopup align="end">
          <MenuItem>
            <Icon name="share" data-foundry-icon="decorative" aria-hidden="true" />
            Share link
          </MenuItem>
          <MenuItem>
            <Icon name="download" data-foundry-icon="decorative" aria-hidden="true" />
            Download
          </MenuItem>
          <MenuItem>
            <Icon name="edit" data-foundry-icon="decorative" aria-hidden="true" />
            Duplicate
          </MenuItem>
        </MenuPopup>
      </Menu>
    </Group>
  );
}

export { Particle as PGroup13 };
