// Origin UI (coss ui) primitives, accordion to frame (foundry-qwt): Foundry's specimen of each, the primitive's
// parts and main variants (its particles, coss's own compositions, have their own groups: ./origin.tsx). Each specimen
// is an OriginSpecimen (`foundry-origin-<coss name>`); an overlay it opens carries `foundry-origin-<name>-popup`.
// Everything is static and local: no fetch, links stay in the studio (OriginSpecimen), dates are fixed.
import { useState } from "react";
import { Icon } from "@foundry/catalog";
import { Accordion, AccordionItem, AccordionPanel, AccordionTrigger } from "@foundry/catalog/components/origin/accordion";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@foundry/catalog/components/origin/alert";
import {
  AlertDialog, AlertDialogClose, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogPopup,
  AlertDialogTitle, AlertDialogTrigger,
} from "@foundry/catalog/components/origin/alert-dialog";
import {
  Autocomplete, AutocompleteEmpty, AutocompleteInput, AutocompleteItem, AutocompleteList, AutocompletePopup,
} from "@foundry/catalog/components/origin/autocomplete";
import { Avatar, AvatarFallback } from "@foundry/catalog/components/origin/avatar";
import { Badge } from "@foundry/catalog/components/origin/badge";
import { Button } from "@foundry/catalog/components/origin/button";
import { Calendar } from "@foundry/catalog/components/origin/calendar";
import {
  Card, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle,
} from "@foundry/catalog/components/origin/card";
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { CheckboxGroup } from "@foundry/catalog/components/origin/checkbox-group";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@foundry/catalog/components/origin/collapsible";
import {
  Combobox, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList, ComboboxPopup,
} from "@foundry/catalog/components/origin/combobox";
import {
  Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandList, CommandPanel,
  CommandShortcut,
} from "@foundry/catalog/components/origin/command";
import {
  ContextMenu, ContextMenuItem, ContextMenuPopup, ContextMenuSeparator, ContextMenuTrigger,
} from "@foundry/catalog/components/origin/context-menu";
import {
  Dialog, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPanel, DialogPopup, DialogTitle,
  DialogTrigger,
} from "@foundry/catalog/components/origin/dialog";
import {
  Drawer, DrawerClose, DrawerDescription, DrawerFooter, DrawerHeader, DrawerPopup, DrawerTitle, DrawerTrigger,
} from "@foundry/catalog/components/origin/drawer";
import { Field, FieldDescription, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";
import { Form } from "@foundry/catalog/components/origin/form";
import { Frame, FrameDescription, FrameFooter, FrameHeader, FramePanel, FrameTitle } from "@foundry/catalog/components/origin/frame";
import { Input } from "@foundry/catalog/components/origin/input";
import { Label } from "@foundry/catalog/components/origin/label";
import { OriginSpecimen } from "./origin";

const FRUIT = ["Apple", "Banana", "Cherry", "Grape", "Mango", "Peach", "Pear", "Plum"].map((label) => ({ label, value: label.toLowerCase() }));
/** A fixed day, so every load (and both panes) shows the same month. */
const DAY = new Date(2026, 9, 4);

export function AccordionSpecimen() {
  return (
    <OriginSpecimen name="accordion">
      <Accordion defaultValue={["tokens"]} className="w-full">
        <AccordionItem value="tokens">
          <AccordionTrigger>What does a theme hold?</AccordionTrigger>
          <AccordionPanel>Roles, a radius, three border widths, three fonts and the interaction behaviours.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="export">
          <AccordionTrigger>How does it ship?</AccordionTrigger>
          <AccordionPanel>As DESIGN.md, CSS variables and a shadcn registry.</AccordionPanel>
        </AccordionItem>
        <AccordionItem value="disabled" disabled>
          <AccordionTrigger>Disabled item</AccordionTrigger>
          <AccordionPanel>Never opens.</AccordionPanel>
        </AccordionItem>
      </Accordion>
    </OriginSpecimen>
  );
}

export function AlertSpecimen() {
  const variants = [
    ["default", "info", "A new preset is available."],
    ["info", "info", "Fonts load from Google Fonts."],
    ["success", "circle-check", "Theme exported."],
    ["warning", "triangle-alert", "Two text roles fall under 4.5:1."],
    ["error", "circle-alert", "The bundle file is not valid."],
  ] as const;
  return (
    <OriginSpecimen name="alert">
      <div className="grid gap-2 sm:grid-cols-2">
        {variants.map(([variant, glyph, text]) => (
          <Alert key={variant} variant={variant}>
            <Icon name={glyph} data-foundry-icon="decorative" />
            <AlertTitle>{variant.charAt(0).toUpperCase() + variant.slice(1)}</AlertTitle>
            <AlertDescription>{text}</AlertDescription>
            {variant === "default" && (
              <AlertAction>
                <Button size="xs" variant="outline">
                  Open
                </Button>
              </AlertAction>
            )}
          </Alert>
        ))}
      </div>
    </OriginSpecimen>
  );
}

export function AlertDialogSpecimen() {
  return (
    <OriginSpecimen name="alert-dialog">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive-outline" />}>Delete theme</AlertDialogTrigger>
        <AlertDialogPopup data-testid="foundry-origin-alert-dialog-popup">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this theme?</AlertDialogTitle>
            <AlertDialogDescription>The bundle and its library entry go; exported files stay.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="ghost" />}>Cancel</AlertDialogClose>
            <AlertDialogClose render={<Button variant="destructive" />}>Delete</AlertDialogClose>
          </AlertDialogFooter>
        </AlertDialogPopup>
      </AlertDialog>
    </OriginSpecimen>
  );
}

export function AutocompleteSpecimen() {
  return (
    <OriginSpecimen name="autocomplete">
      <Autocomplete items={FRUIT}>
        <AutocompleteInput aria-label="Search fruit" placeholder="Search fruit…" showClear />
        <AutocompletePopup data-testid="foundry-origin-autocomplete-popup">
          <AutocompleteEmpty>No fruit found.</AutocompleteEmpty>
          <AutocompleteList>
            {(item: (typeof FRUIT)[number]) => (
              <AutocompleteItem key={item.value} value={item}>
                {item.label}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </AutocompletePopup>
      </Autocomplete>
    </OriginSpecimen>
  );
}

export function AvatarSpecimen() {
  return (
    <OriginSpecimen name="avatar">
      <div className="flex items-center gap-3">
        {["SP", "AK", "JL"].map((who, i) => (
          <Avatar key={who} className={["size-10", "size-8", "size-6"][i]}>
            <AvatarFallback>{who}</AvatarFallback>
          </Avatar>
        ))}
      </div>
    </OriginSpecimen>
  );
}

export function BadgeSpecimen() {
  const variants = ["default", "secondary", "outline", "destructive", "error", "info", "success", "warning"] as const;
  return (
    <OriginSpecimen name="badge">
      <div className="flex flex-wrap items-center gap-2">
        {variants.map((v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        ))}
        <Badge size="lg">Large</Badge>
        <Badge size="sm">Small</Badge>
      </div>
    </OriginSpecimen>
  );
}

export function ButtonSpecimen() {
  const variants = ["default", "secondary", "outline", "ghost", "link", "destructive", "destructive-outline"] as const;
  return (
    <OriginSpecimen name="button">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {v === "default" ? "Button" : v.replace("-", " ")}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="xs">Extra small</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button size="xl">Extra large</Button>
          <Button size="icon" variant="outline" aria-label="Add">
            <Icon name="plus" data-foundry-icon="functional" />
          </Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
      </div>
    </OriginSpecimen>
  );
}

export function CalendarSpecimen() {
  const [day, setDay] = useState<Date | undefined>(DAY);
  return (
    <OriginSpecimen name="calendar">
      <Calendar mode="single" selected={day} onSelect={setDay} defaultMonth={DAY} />
    </OriginSpecimen>
  );
}

export function CardSpecimen() {
  return (
    <OriginSpecimen name="card">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Neutral</CardTitle>
          <CardDescription>The default preset: one radius, two shadows, Geist.</CardDescription>
        </CardHeader>
        <CardPanel>
          <p className="text-sm">Edited 4 minutes ago.</p>
        </CardPanel>
        <CardFooter className="gap-2">
          <Button size="sm">Open</Button>
          <Button size="sm" variant="outline">
            Duplicate
          </Button>
        </CardFooter>
      </Card>
    </OriginSpecimen>
  );
}

export function CheckboxSpecimen() {
  return (
    <OriginSpecimen name="checkbox">
      <div className="flex flex-col gap-3">
        <Label>
          <Checkbox defaultChecked />
          Show dark pane
        </Label>
        <Label>
          <Checkbox />
          Lock contrast
        </Label>
        <Label>
          <Checkbox indeterminate />
          Some roles
        </Label>
        <Label>
          <Checkbox disabled />
          Disabled
        </Label>
      </div>
    </OriginSpecimen>
  );
}

export function CheckboxGroupSpecimen() {
  return (
    <OriginSpecimen name="checkbox-group">
      <CheckboxGroup aria-label="Export" defaultValue={["css"]}>
        {[
          ["css", "CSS variables"],
          ["design", "DESIGN.md"],
          ["registry", "Registry"],
        ].map(([value, label]) => (
          <Label key={value}>
            <Checkbox value={value} />
            {label}
          </Label>
        ))}
      </CheckboxGroup>
    </OriginSpecimen>
  );
}

export function CollapsibleSpecimen() {
  return (
    <OriginSpecimen name="collapsible">
      <Collapsible className="flex flex-col gap-2">
        <CollapsibleTrigger render={<Button size="sm" variant="outline" />}>Show recent themes</CollapsibleTrigger>
        <CollapsiblePanel>
          <ul className="flex flex-col gap-1 text-sm">
            <li>Neutral</li>
            <li>RawBlock</li>
            <li>VoiceBox</li>
          </ul>
        </CollapsiblePanel>
      </Collapsible>
    </OriginSpecimen>
  );
}

export function ComboboxSpecimen() {
  return (
    <OriginSpecimen name="combobox">
      <Combobox items={FRUIT}>
        <ComboboxInput aria-label="Pick a fruit" placeholder="Pick a fruit…" />
        <ComboboxPopup data-testid="foundry-origin-combobox-popup">
          <ComboboxEmpty>No fruit found.</ComboboxEmpty>
          <ComboboxList>
            {(item: (typeof FRUIT)[number]) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxPopup>
      </Combobox>
    </OriginSpecimen>
  );
}

const COMMANDS = [
  { label: "New theme", shortcut: "⌘N", value: "new" },
  { label: "Import DESIGN.md", shortcut: "⌘I", value: "import" },
  { label: "Export", shortcut: "⌘E", value: "export" },
];

export function CommandSpecimen() {
  return (
    <OriginSpecimen name="command">
      <div className="w-full overflow-hidden rounded-xl border bg-popover">
        <Command items={COMMANDS}>
          <CommandInput placeholder="Type a command…" />
          <CommandPanel>
            <CommandEmpty>No commands.</CommandEmpty>
            <CommandList>
              {(item: (typeof COMMANDS)[number]) => (
                <CommandItem key={item.value} value={item}>
                  <span className="flex-1">{item.label}</span>
                  <CommandShortcut>{item.shortcut}</CommandShortcut>
                </CommandItem>
              )}
            </CommandList>
          </CommandPanel>
        </Command>
      </div>
    </OriginSpecimen>
  );
}

export function ContextMenuSpecimen() {
  return (
    <OriginSpecimen name="context-menu">
      <ContextMenu>
        <ContextMenuTrigger className="flex h-24 w-full items-center justify-center rounded-lg border border-dashed text-muted-foreground text-sm">
          Right-click here
        </ContextMenuTrigger>
        <ContextMenuPopup data-testid="foundry-origin-context-menu-popup">
          <ContextMenuItem>Rename</ContextMenuItem>
          <ContextMenuItem>Duplicate</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">Delete</ContextMenuItem>
        </ContextMenuPopup>
      </ContextMenu>
    </OriginSpecimen>
  );
}

export function DialogSpecimen() {
  return (
    <OriginSpecimen name="dialog">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Rename theme</DialogTrigger>
        <DialogPopup data-testid="foundry-origin-dialog-popup">
          <DialogHeader>
            <DialogTitle>Rename theme</DialogTitle>
            <DialogDescription>The name shows in the library and in the export's files.</DialogDescription>
          </DialogHeader>
          <DialogPanel>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input defaultValue="Neutral copy" />
            </Field>
          </DialogPanel>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Save</DialogClose>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </OriginSpecimen>
  );
}

export function DrawerSpecimen() {
  return (
    <OriginSpecimen name="drawer">
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>Open drawer</DrawerTrigger>
        <DrawerPopup showBar data-testid="foundry-origin-drawer-popup">
          <DrawerHeader className="text-center">
            <DrawerTitle>Export</DrawerTitle>
            <DrawerDescription>Pick what to write to design/.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter variant="bare" className="justify-center sm:justify-center">
            <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </OriginSpecimen>
  );
}

export function FieldSpecimen() {
  return (
    <OriginSpecimen name="field">
      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel>Theme name</FieldLabel>
          <Input placeholder="Neutral" />
          <FieldDescription>Shown in the library.</FieldDescription>
        </Field>
        <Field invalid>
          <FieldLabel>Radius</FieldLabel>
          <Input defaultValue="ten" aria-invalid />
          <FieldError match>Enter a length, like 0.625rem.</FieldError>
        </Field>
      </div>
    </OriginSpecimen>
  );
}

export function FieldsetSpecimen() {
  return (
    <OriginSpecimen name="fieldset">
      <Fieldset className="flex flex-col gap-4">
        <FieldsetLegend>Fonts</FieldsetLegend>
        <Field>
          <FieldLabel>Heading</FieldLabel>
          <Input defaultValue="Geist" />
        </Field>
        <Field>
          <FieldLabel>Body</FieldLabel>
          <Input defaultValue="Geist" />
        </Field>
      </Fieldset>
    </OriginSpecimen>
  );
}

export function FormSpecimen() {
  const [sent, setSent] = useState(false);
  return (
    <OriginSpecimen name="form">
      <Form
        className="flex flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <Field name="email">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" placeholder="you@example.com" required />
        </Field>
        <Button type="submit" size="sm" className="self-start">
          {sent ? "Sent" : "Subscribe"}
        </Button>
      </Form>
    </OriginSpecimen>
  );
}

export function FrameSpecimen() {
  return (
    <OriginSpecimen name="frame">
      <Frame className="w-full">
        <FrameHeader>
          <FrameTitle>Usage</FrameTitle>
          <FrameDescription>Token use this week</FrameDescription>
        </FrameHeader>
        <FramePanel>
          <p className="text-sm">12 of 16 roles seen on the page.</p>
        </FramePanel>
        <FrameFooter>
          <p className="text-muted-foreground text-sm">Updated just now</p>
        </FrameFooter>
      </Frame>
    </OriginSpecimen>
  );
}
