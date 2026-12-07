// Origin UI (coss ui) particle p-group-6 — @coss/p-group-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PGroup6`: the proof page imports it by name);
// lucide icons → the catalog's Icon.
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
    <Group aria-label="File actions">
      <Button>
        <Icon name="files" data-foundry-icon="decorative" aria-hidden="true" />
        Files
      </Button>
      <GroupSeparator className="bg-primary/72" />
      <Button>
        <Icon name="film" data-foundry-icon="decorative" aria-hidden="true" />
        Media
      </Button>
      <GroupSeparator className="bg-primary/72" />
      <Menu>
        <MenuTrigger render={<Button aria-label="Menu" size="icon" />}>
          <Icon name="more" data-foundry-icon="functional" aria-hidden="true" className="size-4" />
        </MenuTrigger>
        <MenuPopup align="end">
          <MenuItem>
            <Icon name="edit" data-foundry-icon="decorative" aria-hidden="true" />
            Edit
          </MenuItem>
          <MenuItem>
            <Icon name="archive" data-foundry-icon="decorative" aria-hidden="true" />
            Archive
          </MenuItem>
          <MenuItem>
            <Icon name="share" data-foundry-icon="decorative" aria-hidden="true" />
            Share
          </MenuItem>
          <MenuItem variant="destructive">
            <Icon name="trash" data-foundry-icon="decorative" aria-hidden="true" />
            Delete
          </MenuItem>
        </MenuPopup>
      </Menu>
    </Group>
  );
}

export { Particle as PGroup6 };
