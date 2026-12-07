// Origin UI (coss ui) primitives, group to tooltip (foundry-qwt): Foundry's specimen of each, as
// ./origin-primitives-1.tsx. Each specimen is an OriginSpecimen (`foundry-origin-<coss name>`); an overlay it opens carries
// `foundry-origin-<name>-popup`. The toast specimen holds the pane's toast providers: coss's toast managers are
// module-wide, so its particles (p-toast-*) show their toasts through them, each pane's in its own corner.
import { useState } from "react";
import { Icon } from "@foundry/catalog";
import { Button } from "@foundry/catalog/components/origin/button";
import { Group, GroupSeparator, GroupText } from "@foundry/catalog/components/origin/group";
import { Input } from "@foundry/catalog/components/origin/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@foundry/catalog/components/origin/input-group";
import { Label } from "@foundry/catalog/components/origin/label";
import {
  Menu, MenuCheckboxItem, MenuGroup, MenuGroupLabel, MenuItem, MenuPopup, MenuRadioGroup, MenuRadioItem, MenuSeparator,
  MenuShortcut, MenuTrigger,
} from "@foundry/catalog/components/origin/menu";
import {
  NumberField, NumberFieldDecrement, NumberFieldGroup, NumberFieldIncrement, NumberFieldInput, NumberFieldScrubArea,
} from "@foundry/catalog/components/origin/number-field";
import { OTPField, OTPFieldInput, OTPFieldSeparator } from "@foundry/catalog/components/origin/otp-field";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "@foundry/catalog/components/origin/pagination";
import { Popover, PopoverDescription, PopoverPopup, PopoverTitle, PopoverTrigger } from "@foundry/catalog/components/origin/popover";
import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from "@foundry/catalog/components/origin/preview-card";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@foundry/catalog/components/origin/progress";
import { Radio, RadioGroup } from "@foundry/catalog/components/origin/radio-group";
import { ScrollArea } from "@foundry/catalog/components/origin/scroll-area";
import { Select, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "@foundry/catalog/components/origin/select";
import { Separator } from "@foundry/catalog/components/origin/separator";
import {
  Sheet, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetPanel, SheetPopup, SheetTitle, SheetTrigger,
} from "@foundry/catalog/components/origin/sheet";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@foundry/catalog/components/origin/sidebar";
import { Skeleton } from "@foundry/catalog/components/origin/skeleton";
import { Slider, SliderValue } from "@foundry/catalog/components/origin/slider";
import { Spinner } from "@foundry/catalog/components/origin/spinner";
import { Switch } from "@foundry/catalog/components/origin/switch";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@foundry/catalog/components/origin/table";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@foundry/catalog/components/origin/tabs";
import { Textarea } from "@foundry/catalog/components/origin/textarea";
import { AnchoredToastProvider, ToastProvider, anchoredToastManager, toastManager } from "@foundry/catalog/components/origin/toast";
import { Toggle } from "@foundry/catalog/components/origin/toggle";
import { ToggleGroup, ToggleGroupItem, ToggleGroupSeparator } from "@foundry/catalog/components/origin/toggle-group";
import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@foundry/catalog/components/origin/toolbar";
import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from "@foundry/catalog/components/origin/tooltip";
import { OriginSpecimen } from "./origin";

const PRESETS = [
  { label: "Neutral", value: "neutral" },
  { label: "RawBlock", value: "rawblock" },
  { label: "VoiceBox", value: "voicebox" },
];

export function GroupSpecimen() {
  return (
    <OriginSpecimen name="group">
      <div className="flex flex-col gap-3">
        <Group aria-label="View">
          <Button variant="outline">Day</Button>
          <GroupSeparator />
          <Button variant="outline">Week</Button>
          <GroupSeparator />
          <Button variant="outline">Month</Button>
        </Group>
        <Group aria-label="Site">
          <GroupText>https://</GroupText>
          <GroupSeparator />
          <Input aria-label="Site" placeholder="studio.local" />
        </Group>
      </div>
    </OriginSpecimen>
  );
}

export function InputSpecimen() {
  return (
    <OriginSpecimen name="input">
      <div className="flex flex-col gap-3">
        <Input aria-label="Name" placeholder="Theme name" />
        <Input aria-label="Small" size="sm" placeholder="Small" />
        <Input aria-label="Large" size="lg" placeholder="Large" />
        <Input aria-label="Disabled" disabled placeholder="Disabled" />
      </div>
    </OriginSpecimen>
  );
}

export function InputGroupSpecimen() {
  return (
    <OriginSpecimen name="input-group">
      <div className="flex flex-col gap-3">
        <InputGroup>
          <InputGroupAddon>
            <Icon name="search" data-foundry-icon="decorative" />
          </InputGroupAddon>
          <InputGroupInput aria-label="Search" placeholder="Search themes" />
        </InputGroup>
        <InputGroup>
          <InputGroupInput aria-label="Radius" defaultValue="0.625" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>rem</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </OriginSpecimen>
  );
}

export function LabelSpecimen() {
  return (
    <OriginSpecimen name="label">
      <div className="flex flex-col gap-2">
        <Label htmlFor="origin-label-input">Display name</Label>
        <Input id="origin-label-input" placeholder="AB" />
      </div>
    </OriginSpecimen>
  );
}

export function MenuSpecimen() {
  return (
    <OriginSpecimen name="menu">
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>Theme actions</MenuTrigger>
        <MenuPopup data-testid="foundry-origin-menu-popup">
          <MenuGroup>
            <MenuGroupLabel>Theme</MenuGroupLabel>
            <MenuItem>
              Rename
              <MenuShortcut>⌘R</MenuShortcut>
            </MenuItem>
            <MenuItem>Duplicate</MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuCheckboxItem defaultChecked>Show contrast</MenuCheckboxItem>
          <MenuCheckboxItem variant="switch">Auto save</MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup defaultValue="light">
            <MenuRadioItem value="light">Light first</MenuRadioItem>
            <MenuRadioItem value="dark">Dark first</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem variant="destructive">Delete</MenuItem>
        </MenuPopup>
      </Menu>
    </OriginSpecimen>
  );
}

export function NumberFieldSpecimen() {
  return (
    <OriginSpecimen name="number-field">
      <NumberField defaultValue={8} min={0} max={32}>
        <NumberFieldScrubArea label="Spacing" />
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Spacing" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </OriginSpecimen>
  );
}

const SLOTS = ["a", "b", "c", "d", "e", "f"];

export function OTPFieldSpecimen() {
  return (
    <OriginSpecimen name="otp-field">
      <OTPField aria-label="One-time code" length={6}>
        {SLOTS.map((k, i) => (
          <span key={k} className="contents">
            {i === 3 && <OTPFieldSeparator />}
            <OTPFieldInput aria-label={i === 0 ? undefined : `Character ${i + 1} of 6`} />
          </span>
        ))}
      </OTPField>
    </OriginSpecimen>
  );
}

export function PaginationSpecimen() {
  return (
    <OriginSpecimen name="pagination">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious href="#" />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#">1</PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationLink href="#" isActive>
              2
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationEllipsis />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext href="#" />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </OriginSpecimen>
  );
}

export function PopoverSpecimen() {
  return (
    <OriginSpecimen name="popover">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>Open popover</PopoverTrigger>
        <PopoverPopup className="w-64" data-testid="foundry-origin-popover-popup">
          <PopoverTitle>Radius</PopoverTitle>
          <PopoverDescription>Every corner reads it: the ladder runs from xs to 4xl.</PopoverDescription>
        </PopoverPopup>
      </Popover>
    </OriginSpecimen>
  );
}

export function PreviewCardSpecimen() {
  return (
    <OriginSpecimen name="preview-card">
      <PreviewCard>
        <PreviewCardTrigger render={<Button variant="link" />}>@coss/preview-card</PreviewCardTrigger>
        <PreviewCardPopup data-testid="foundry-origin-preview-card-popup">
          <div className="flex flex-col gap-1">
            <p className="font-medium text-sm">Preview card</p>
            <p className="text-muted-foreground text-sm">Shows a link's target on hover, in the pane it came from.</p>
          </div>
        </PreviewCardPopup>
      </PreviewCard>
    </OriginSpecimen>
  );
}

export function ProgressSpecimen() {
  return (
    <OriginSpecimen name="progress">
      <Progress value={64}>
        <div className="flex items-center justify-between gap-2">
          <ProgressLabel>Export</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </OriginSpecimen>
  );
}

export function RadioGroupSpecimen() {
  return (
    <OriginSpecimen name="radio-group">
      <RadioGroup defaultValue="light" aria-label="Preview">
        {[
          ["light", "Light"],
          ["dark", "Dark"],
          ["both", "Both panes"],
        ].map(([value, label]) => (
          <Label key={value}>
            <Radio value={value} />
            {label}
          </Label>
        ))}
        <Label>
          <Radio value="none" disabled />
          Disabled
        </Label>
      </RadioGroup>
    </OriginSpecimen>
  );
}

export function ScrollAreaSpecimen() {
  return (
    <OriginSpecimen name="scroll-area">
      <ScrollArea className="h-32 rounded-lg border">
        <ul className="flex flex-col gap-1 px-3 py-2 text-sm">
          {Array.from({ length: 16 }, (_, i) => (
            <li key={i}>Token {i + 1}</li>
          ))}
        </ul>
      </ScrollArea>
    </OriginSpecimen>
  );
}

export function SelectSpecimen() {
  return (
    <OriginSpecimen name="select">
      <Select defaultValue="neutral" items={PRESETS}>
        <SelectTrigger aria-label="Preset">
          <SelectValue />
        </SelectTrigger>
        <SelectPopup data-testid="foundry-origin-select-popup">
          {PRESETS.map(({ label, value }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectPopup>
      </Select>
    </OriginSpecimen>
  );
}

export function SeparatorSpecimen() {
  return (
    <OriginSpecimen name="separator">
      <div className="flex flex-col gap-2 text-sm">
        <span>Roles</span>
        <Separator />
        <div className="flex h-5 items-center gap-2">
          <span>Light</span>
          <Separator orientation="vertical" />
          <span>Dark</span>
        </div>
      </div>
    </OriginSpecimen>
  );
}

export function SheetSpecimen() {
  return (
    <OriginSpecimen name="sheet">
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />}>Open sheet</SheetTrigger>
        <SheetPopup data-testid="foundry-origin-sheet-popup">
          <SheetHeader>
            <SheetTitle>Theme settings</SheetTitle>
            <SheetDescription>Changes apply to both panes.</SheetDescription>
          </SheetHeader>
          <SheetPanel className="flex flex-col gap-3">
            <Label>
              <Switch defaultChecked />
              Show contrast flags
            </Label>
          </SheetPanel>
          <SheetFooter>
            <SheetClose render={<Button variant="ghost" />}>Close</SheetClose>
          </SheetFooter>
        </SheetPopup>
      </Sheet>
    </OriginSpecimen>
  );
}

export function SidebarSpecimen() {
  return (
    <OriginSpecimen name="sidebar">
      {/* The sidebar is a page's frame (fixed to the viewport's edge, as tall as the screen): here it is held in a
          box of its own (layout containment makes the box its containing block). */}
      <div className="h-72 overflow-hidden rounded-lg border [contain:layout]">
        <SidebarProvider className="h-full min-h-0">
          <Sidebar className="absolute h-full">
            <SidebarHeader>
              <span className="px-2 font-heading font-semibold text-sm">Foundry</span>
            </SidebarHeader>
            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Library</SidebarGroupLabel>
                <SidebarMenu>
                  {["Neutral", "RawBlock", "VoiceBox"].map((name, i) => (
                    <SidebarMenuItem key={name}>
                      <SidebarMenuButton isActive={i === 0}>{name}</SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            </SidebarContent>
          </Sidebar>
          <SidebarInset className="p-3">
            <SidebarTrigger />
            <p className="mt-2 text-muted-foreground text-sm">The page beside the sidebar.</p>
          </SidebarInset>
        </SidebarProvider>
      </div>
    </OriginSpecimen>
  );
}

export function SkeletonSpecimen() {
  return (
    <OriginSpecimen name="skeleton">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-(--cmp-avatar-radius,9999px)" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    </OriginSpecimen>
  );
}

export function SliderSpecimen() {
  return (
    <OriginSpecimen name="slider">
      <div className="flex flex-col gap-4">
        <Slider defaultValue={40} aria-label="Density" />
        <Slider defaultValue={[20, 70]} aria-label="Range">
          <SliderValue />
        </Slider>
      </div>
    </OriginSpecimen>
  );
}

export function SpinnerSpecimen() {
  return (
    <OriginSpecimen name="spinner">
      <div className="flex items-center gap-4 text-foreground">
        <Spinner className="size-4" />
        <Spinner className="size-6" />
        <Spinner className="size-8 text-muted-foreground" />
      </div>
    </OriginSpecimen>
  );
}

export function SwitchSpecimen() {
  return (
    <OriginSpecimen name="switch">
      <div className="flex flex-col gap-3">
        <Label>
          <Switch defaultChecked />
          Follow the OS
        </Label>
        <Label>
          <Switch />
          Reduce motion
        </Label>
        <Label>
          <Switch disabled />
          Disabled
        </Label>
      </div>
    </OriginSpecimen>
  );
}

const ROWS = [
  ["Neutral", "0.625rem", "Geist"],
  ["RawBlock", "0", "Archivo Black"],
  ["VoiceBox", "0", "Work Sans"],
];

export function TableSpecimen() {
  return (
    <OriginSpecimen name="table">
      <Table>
        <TableCaption>The three presets.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Preset</TableHead>
            <TableHead>Radius</TableHead>
            <TableHead>Heading font</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {ROWS.map((r, i) => (
            <TableRow key={r[0]} data-state={i === 1 ? "selected" : undefined}>
              {r.map((c) => (
                <TableCell key={c}>{c}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </OriginSpecimen>
  );
}

export function TabsSpecimen() {
  return (
    <OriginSpecimen name="tabs">
      <div className="flex flex-col gap-4">
        <Tabs defaultValue="roles">
          <TabsList>
            <TabsTab value="roles">Roles</TabsTab>
            <TabsTab value="type">Type</TabsTab>
            <TabsTab value="shape">Shape</TabsTab>
          </TabsList>
          <TabsPanel value="roles" className="text-muted-foreground text-sm">
            Colour roles for both modes.
          </TabsPanel>
          <TabsPanel value="type" className="text-muted-foreground text-sm">
            Three fonts and a scale.
          </TabsPanel>
          <TabsPanel value="shape" className="text-muted-foreground text-sm">
            Radius and border widths.
          </TabsPanel>
        </Tabs>
        <Tabs defaultValue="a">
          <TabsList variant="underline">
            <TabsTab value="a">Overview</TabsTab>
            <TabsTab value="b">Activity</TabsTab>
          </TabsList>
        </Tabs>
      </div>
    </OriginSpecimen>
  );
}

export function TextareaSpecimen() {
  return (
    <OriginSpecimen name="textarea">
      <Textarea aria-label="Notes" placeholder="Notes for the handoff" />
    </OriginSpecimen>
  );
}

export function ToastSpecimen() {
  const [n, setN] = useState(0);
  return (
    <OriginSpecimen name="toast">
      <ToastProvider position="bottom-right">
        <AnchoredToastProvider>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setN((x) => x + 1);
                toastManager.add({ title: "Theme saved", description: `Saved ${n + 1} time${n ? "s" : ""}.`, type: "success" });
              }}
            >
              Show toast
            </Button>
            <Button
              variant="outline"
              onClick={(e) => {
                anchoredToastManager.add({ title: "Copied", positionerProps: { anchor: e.currentTarget }, data: { tooltipStyle: true } });
              }}
            >
              Anchored toast
            </Button>
          </div>
        </AnchoredToastProvider>
      </ToastProvider>
    </OriginSpecimen>
  );
}

export function ToggleSpecimen() {
  return (
    <OriginSpecimen name="toggle">
      <div className="flex items-center gap-2">
        <Toggle aria-label="Bold">
          <Icon name="bold" data-foundry-icon="functional" />
        </Toggle>
        <Toggle aria-label="Italic" defaultPressed>
          <Icon name="italic" data-foundry-icon="functional" />
        </Toggle>
        <Toggle variant="outline">Outline</Toggle>
        <Toggle disabled>Disabled</Toggle>
      </div>
    </OriginSpecimen>
  );
}

export function ToggleGroupSpecimen() {
  return (
    <OriginSpecimen name="toggle-group">
      <ToggleGroup defaultValue={["left"]} variant="outline">
        <ToggleGroupItem value="left" aria-label="Align left">
          <Icon name="align-left" data-foundry-icon="functional" />
        </ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="center" aria-label="Align center">
          <Icon name="align-center" data-foundry-icon="functional" />
        </ToggleGroupItem>
        <ToggleGroupSeparator />
        <ToggleGroupItem value="right" aria-label="Align right">
          <Icon name="align-right" data-foundry-icon="functional" />
        </ToggleGroupItem>
      </ToggleGroup>
    </OriginSpecimen>
  );
}

export function ToolbarSpecimen() {
  return (
    <OriginSpecimen name="toolbar">
      <Toolbar aria-label="Formatting">
        <ToolbarGroup>
          <ToolbarButton render={<Button size="icon" variant="ghost" />} aria-label="Bold">
            <Icon name="bold" data-foundry-icon="functional" />
          </ToolbarButton>
          <ToolbarButton render={<Button size="icon" variant="ghost" />} aria-label="Italic">
            <Icon name="italic" data-foundry-icon="functional" />
          </ToolbarButton>
        </ToolbarGroup>
        <ToolbarSeparator orientation="vertical" />
        <ToolbarGroup>
          <ToolbarButton render={<Button size="sm" />}>Save</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
    </OriginSpecimen>
  );
}

export function TooltipSpecimen() {
  return (
    <OriginSpecimen name="tooltip">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" />}>Hover me</TooltipTrigger>
          <TooltipPopup data-testid="foundry-origin-tooltip-popup">The theme's tooltip</TooltipPopup>
        </Tooltip>
      </TooltipProvider>
    </OriginSpecimen>
  );
}
