// Overlays (K3 AC 6): the tooltip (K1 ids: trigger, popup, arrow) and K2's dialog and dropdown menu, each portaled
// into its own pane so it is themed like the pane it opened from (Surface Lift fill and text); the Select's popup
// lives with the field in Forms. Test ids (CONTRACT § Studio → Components): the triggers are foundry-cmp-dialog and
// foundry-cmp-dropdown-menu, the open overlays foundry-cmp-dialog-popup and foundry-cmp-dropdown-menu-popup. shadcn
// core's overlays (foundry-77j) follow the same way (trigger `foundry-cmp-<item>`, open `foundry-cmp-<item>-popup`):
// popover, hover card, alert dialog, sheet, drawer, context menu, command (inline and as a dialog), toast and Sonner.
import {
  Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger, Field, FieldDescription, FieldLabel, Icon, Input,
  Tooltip, TooltipContent, TooltipTrigger,
} from "@foundry/catalog";
import { useId } from "react";
import { Row, SinkSection, Sub } from "./parts";
import {
  AlertDialogSpecimen, CommandSpecimen, ContextMenuSpecimen, DrawerSpecimen, HoverCardSpecimen, PopoverSpecimen, SheetSpecimen,
  SonnerSpecimen, ToastSpecimen,
} from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

function RenameDialog() {
  const field = useId();
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />} {...cmp("dialog")}>
        Rename theme
      </DialogTrigger>
      <DialogContent {...cmp("dialog-popup")}>
        <DialogHeader>
          <DialogTitle>Rename theme</DialogTitle>
          <DialogDescription>The name shows in the switcher and heads the exported DESIGN.md.</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor={field}>Name</FieldLabel>
          <Input id={field} defaultValue="Neutral copy" />
          <FieldDescription>A name already in the library gets “(2)”.</FieldDescription>
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Rename</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ThemeMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />} {...cmp("dropdown-menu")}>
        Theme actions
        <Icon name="chevron-down" data-foundry-icon="functional" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" {...cmp("dropdown-menu-popup")}>
        <DropdownMenuGroup>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuItem>
            <Icon name="copy" data-foundry-icon="decorative" />
            Duplicate
            <DropdownMenuShortcut>Ctrl D</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Icon name="download" data-foundry-icon="decorative" />
            Export bundle
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem defaultChecked>Show states rows</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem>Show role keys</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Icon name="trash" data-foundry-icon="decorative" />
          Delete theme
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Overlays() {
  return (
    <SinkSection id="overlays" title="Overlays" lede="Popups open inside their own preview, on Surface Lift, themed like the pane they came from.">
      <Sub title="Tooltip">
        <Row>
          <Tooltip>
            <TooltipTrigger render={<Button variant="outline" />} {...cmp("tooltip")}>
              Hover me
            </TooltipTrigger>
            <TooltipContent {...cmp("tooltip-popup")} arrowProps={cmp("tooltip-arrow")}>
              Saved to your library
            </TooltipContent>
          </Tooltip>
          <span className="fks-hint">Hover or focus the button. Arrow and delay are the bundle's tooltip settings.</span>
        </Row>
      </Sub>

      <Sub title="Dialog">
        <Row>
          <RenameDialog />
          <span className="fks-hint">Opens over this pane only. Escape or Cancel closes it.</span>
        </Row>
      </Sub>

      <Sub title="Dropdown menu">
        <Row>
          <ThemeMenu />
          <span className="fks-hint">Items highlight on Accent; the destructive one keeps its colour.</span>
        </Row>
      </Sub>

      <Sub title="Popover">
        <PopoverSpecimen />
      </Sub>

      <Sub title="Hover card">
        <HoverCardSpecimen />
      </Sub>

      <Sub title="Alert dialog">
        <AlertDialogSpecimen />
      </Sub>

      <Sub title="Sheet">
        <SheetSpecimen />
      </Sub>

      <Sub title="Drawer">
        <DrawerSpecimen />
      </Sub>

      <Sub title="Context menu">
        <ContextMenuSpecimen />
      </Sub>

      <Sub title="Command">
        <CommandSpecimen />
      </Sub>

      <Sub title="Toast">
        <ToastSpecimen />
      </Sub>

      <Sub title="Sonner">
        <SonnerSpecimen />
      </Sub>
    </SinkSection>
  );
}
