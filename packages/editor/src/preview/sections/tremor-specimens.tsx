// Tremor, the whole set (foundry-eh9): the specimens of the Tremor Raw components beyond K4's four, loaded with the
// first one that scrolls into view (./tremor.tsx places them and documents the set). Each specimen's root carries
// `foundry-tremor-<item>` (the item's name without the catalog's `tremor-` prefix, the scheme of K4's
// `foundry-tremor-chart` and of Kibo UI's `foundry-kibo-<item>`); an overlay the item lets a caller name carries
// `foundry-tremor-<item>-popup`. Everything is local and static: charts read the sink's chart data (./charts), dates
// are relative to today, links do not navigate. Nothing here names a colour: series are the chart roles through
// Tremor's palette (lib/tremor/chart-colors), status colours are the items' own variants. Ids a label points at come
// from useId, so each pane's labels name that pane's controls.
import { useId, useState, type ReactNode } from "react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@foundry/catalog/components/tremor/accordion";
import { AreaChart } from "@foundry/catalog/components/tremor/area-chart";
import { Badge } from "@foundry/catalog/components/tremor/badge";
import { Button } from "@foundry/catalog/components/tremor/button";
import { Calendar } from "@foundry/catalog/components/tremor/calendar";
import { Callout } from "@foundry/catalog/components/tremor/callout";
import { Card } from "@foundry/catalog/components/tremor/card";
import { CategoryBar } from "@foundry/catalog/components/tremor/category-bar";
import { Checkbox } from "@foundry/catalog/components/tremor/checkbox";
import { ComboChart } from "@foundry/catalog/components/tremor/combo-chart";
import { DatePicker, DateRangePicker } from "@foundry/catalog/components/tremor/date-picker";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@foundry/catalog/components/tremor/dialog";
import { Divider } from "@foundry/catalog/components/tremor/divider";
import {
  Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@foundry/catalog/components/tremor/drawer";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup,
  DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@foundry/catalog/components/tremor/dropdown-menu";
import { Input } from "@foundry/catalog/components/tremor/input";
import { Label } from "@foundry/catalog/components/tremor/label";
import { LineChart } from "@foundry/catalog/components/tremor/line-chart";
import { Popover, PopoverClose, PopoverContent, PopoverTrigger } from "@foundry/catalog/components/tremor/popover";
import { ProgressBar } from "@foundry/catalog/components/tremor/progress-bar";
import { ProgressCircle } from "@foundry/catalog/components/tremor/progress-circle";
import { RadioCardGroup, RadioCardIndicator, RadioCardItem } from "@foundry/catalog/components/tremor/radio-card-group";
import { RadioGroup, RadioGroupItem } from "@foundry/catalog/components/tremor/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@foundry/catalog/components/tremor/select";
import { SelectNative } from "@foundry/catalog/components/tremor/select-native";
import { Slider } from "@foundry/catalog/components/tremor/slider";
import { SparkAreaChart, SparkBarChart, SparkLineChart } from "@foundry/catalog/components/tremor/spark-chart";
import { Switch } from "@foundry/catalog/components/tremor/switch";
import { TabNavigation, TabNavigationLink } from "@foundry/catalog/components/tremor/tab-navigation";
import {
  Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRoot, TableRow,
} from "@foundry/catalog/components/tremor/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@foundry/catalog/components/tremor/tabs";
import { Textarea } from "@foundry/catalog/components/tremor/textarea";
import { Toaster, createToastManager, useToast } from "@foundry/catalog/components/tremor/toaster";
import { Toggle, ToggleGroup, ToggleGroupItem } from "@foundry/catalog/components/tremor/toggle";
import { Tooltip } from "@foundry/catalog/components/tremor/tooltip";
import { CHANNELS, VISITS, thousands } from "./charts";

const id = (item: string) => ({ "data-testid": `foundry-tremor-${item}` });
const popup = (item: string) => ({ "data-testid": `foundry-tremor-${item}-popup` });
const noNav = (e: { preventDefault: () => void }) => e.preventDefault();

/** Today at nine, and days from today (the date items). */
const day = (offset: number) => {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d;
};

function Labelled({ hint, children }: { hint?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      {children}
      {hint && <span className="fks-hint">{hint}</span>}
    </div>
  );
}

const PRESETS = ["Neutral", "RawBlock", "VoiceBox"] as const;

// ---------------------------------------------------------------------------------------------------------------
// charts and data visuals

/** Visits by channel, five series: every chart role on screen. */
export function AreaChartSpecimen() {
  return (
    <div {...id("area-chart")}>
      <AreaChart className="h-56" data={VISITS} index="month" categories={[...CHANNELS]} valueFormatter={thousands} yAxisWidth={40} />
    </div>
  );
}

export function LineChartSpecimen() {
  return (
    <div {...id("line-chart")}>
      <LineChart className="h-56" data={VISITS} index="month" categories={[...CHANNELS]} valueFormatter={thousands} yAxisWidth={40} />
    </div>
  );
}

/** Three channels as bars, the other two as lines on the same axis. */
export function ComboChartSpecimen() {
  return (
    <div {...id("combo-chart")}>
      <ComboChart
        className="h-56"
        data={VISITS}
        index="month"
        barSeries={{ categories: ["Direct", "Search", "Social"], valueFormatter: thousands, yAxisWidth: 40 }}
        lineSeries={{ categories: ["Referral", "Email"], colors: ["chart-4", "chart-5"], showYAxis: false }}
      />
    </div>
  );
}

export function SparkChartSpecimen() {
  const rows = [
    { name: "Area", Chart: SparkAreaChart },
    { name: "Line", Chart: SparkLineChart },
    { name: "Bar", Chart: SparkBarChart },
  ] as const;
  return (
    <div className="flex flex-col gap-3" {...id("spark-chart")}>
      {rows.map(({ name, Chart }, i) => (
        <div key={name} className="flex items-center justify-between gap-4">
          <span className="w-16 text-sm text-muted-foreground">{name}</span>
          <Chart className="h-8 w-40" data={VISITS} index="month" categories={[CHANNELS[i]!]} colors={[(["chart-1", "chart-2", "chart-3"] as const)[i]!]} />
          <span className="w-12 text-right text-sm font-medium tabular-nums text-foreground">{thousands(VISITS.at(-1)![CHANNELS[i]!])}</span>
        </div>
      ))}
    </div>
  );
}

export function CategoryBarSpecimen() {
  return (
    <Labelled hint="The marker's tooltip opens on hover.">
      <div {...id("category-bar")}>
        <CategoryBar values={[40, 30, 20, 10]} marker={{ value: 68, tooltip: "68% of the export budget" }} />
      </div>
    </Labelled>
  );
}

export function ProgressBarSpecimen() {
  return (
    <div className="flex flex-col gap-3" {...id("progress-bar")}>
      <ProgressBar value={62} label="62%" />
      <ProgressBar value={88} variant="success" label="88%" />
      <ProgressBar value={45} variant="warning" label="45%" />
      <ProgressBar value={18} variant="error" label="18%" />
      <ProgressBar value={30} variant="neutral" label="30%" />
    </div>
  );
}

export function ProgressCircleSpecimen() {
  return (
    <div className="flex items-center gap-4" {...id("progress-circle")}>
      <ProgressCircle value={72} radius={28}>
        <span className="text-xs font-medium text-foreground">72%</span>
      </ProgressCircle>
      <ProgressCircle value={90} variant="success" radius={28}>
        <span className="text-xs font-medium text-foreground">90%</span>
      </ProgressCircle>
      <ProgressCircle value={35} variant="warning" radius={28} />
      <ProgressCircle value={12} variant="error" radius={28} />
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Tremor's own pieces

export function CalloutSpecimen() {
  return (
    <div className="flex flex-col gap-3" {...id("callout")}>
      <Callout title="Contrast check passed" variant="success" icon="circle-check">
        Every text pair on the page meets AA.
      </Callout>
      <Callout title="Dark mode is unset" icon="info">
        Design it, or export light only.
      </Callout>
    </div>
  );
}

export function CalendarSpecimen() {
  const [picked, setPicked] = useState<Date | undefined>(() => day(2));
  return (
    <div className="w-fit rounded-md border border-border" {...id("calendar")}>
      <Calendar mode="single" selected={picked} onSelect={setPicked} enableYearNavigation />
    </div>
  );
}

export function DatePickerSpecimen() {
  const start = useId();
  return (
    <Labelled hint="Each opens its calendar in this pane.">
      <div className="flex flex-col gap-3" {...id("date-picker")}>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${start}-one`}>Release date</Label>
          <DatePicker id={`${start}-one`} defaultValue={day(0)} className="w-60" aria-label="Release date" />
        </div>
        <DateRangePicker defaultValue={{ from: day(-6), to: day(0) }} className="w-72" aria-label="Report range" />
      </div>
    </Labelled>
  );
}

const PLANS = [
  { id: "css", label: "theme.css", detail: "Variables only" },
  { id: "tailwind", label: "tailwind.css", detail: "With the Tailwind bridge" },
  { id: "registry", label: "Registry", detail: "Every component" },
] as const;

export function RadioCardGroupSpecimen() {
  return (
    <div {...id("radio-card-group")}>
      <RadioCardGroup defaultValue="registry" aria-label="Export">
        {PLANS.map((p) => (
          <RadioCardItem key={p.id} value={p.id}>
            <span className="flex items-start gap-3">
              <RadioCardIndicator className="mt-0.5" />
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium text-foreground">{p.label}</span>
                <span className="text-xs text-muted-foreground">{p.detail}</span>
              </span>
            </span>
          </RadioCardItem>
        ))}
      </RadioCardGroup>
    </div>
  );
}

export function TabNavigationSpecimen() {
  const [current, setCurrent] = useState("overview");
  const tabs = [
    ["overview", "Overview"],
    ["tokens", "Tokens"],
    ["export", "Export"],
    ["history", "History"],
  ] as const;
  return (
    <div {...id("tab-navigation")}>
      <TabNavigation>
        {tabs.map(([key, label]) => (
          <TabNavigationLink
            key={key}
            href={`#${key}`}
            active={current === key}
            disabled={key === "history"}
            onClick={(e) => {
              noNav(e);
              setCurrent(key);
            }}
          >
            {label}
          </TabNavigationLink>
        ))}
      </TabNavigation>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// the generic pieces (shadcn core has their names: the catalog's are tremor-<name>)

export function AccordionSpecimen() {
  return (
    <div {...id("accordion")}>
      <Accordion defaultValue={["tokens"]}>
        <AccordionItem value="tokens">
          <AccordionTrigger>What is a token?</AccordionTrigger>
          <AccordionContent>A named value the theme sets: a colour role, a radius, a font.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="modes">
          <AccordionTrigger>Can light and dark differ?</AccordionTrigger>
          <AccordionContent>Yes: each mode has its own roles; the tokens are shared.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="locked" disabled>
          <AccordionTrigger>Disabled item</AccordionTrigger>
          <AccordionContent>Never shown.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export function BadgeSpecimen() {
  return (
    <div className="flex flex-wrap gap-2" {...id("badge")}>
      <Badge>Live</Badge>
      <Badge variant="neutral">Draft</Badge>
      <Badge variant="success">Passing</Badge>
      <Badge variant="warning">Unset</Badge>
      <Badge variant="error">Failing</Badge>
    </div>
  );
}

export function ButtonSpecimen() {
  return (
    <div className="flex flex-wrap items-center gap-2" {...id("button")}>
      <Button>Export</Button>
      <Button variant="secondary">Preview</Button>
      <Button variant="light">Duplicate</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="destructive">Delete</Button>
      <Button isLoading loadingText="Saving" />
    </div>
  );
}

export function CardSpecimen() {
  return (
    <div {...id("card")}>
      <Card className="max-w-xs">
        <p className="text-sm text-muted-foreground">Exports this week</p>
        <p className="mt-1 text-2xl font-semibold text-foreground">214</p>
        <p className="mt-2 text-xs text-muted-foreground">Registry, theme.css and DESIGN.md.</p>
      </Card>
    </div>
  );
}

export function CheckboxSpecimen() {
  const base = useId();
  return (
    <div className="flex flex-col gap-2" {...id("checkbox")}>
      {(
        [
          ["light", "Light mode", true],
          ["dark", "Dark mode", false],
          ["all", "Every component", "indeterminate"],
        ] as const
      ).map(([key, label, checked]) => (
        <div key={key} className="flex items-center gap-2">
          <Checkbox id={`${base}-${key}`} defaultChecked={checked === true} checked={checked === "indeterminate" ? "indeterminate" : undefined} />
          <Label htmlFor={`${base}-${key}`}>{label}</Label>
        </div>
      ))}
    </div>
  );
}

export function DialogSpecimen() {
  return (
    <div {...id("dialog")}>
      <Dialog>
        <DialogTrigger render={<Button variant="secondary" />}>Publish theme</DialogTrigger>
        <DialogContent className="sm:max-w-md" {...popup("dialog")}>
          <DialogHeader>
            <DialogTitle>Publish the theme?</DialogTitle>
            <DialogDescription className="mt-1 text-sm leading-6">The registry and DESIGN.md are written to design/.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 gap-2">
            <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
            <DialogClose render={<Button />}>Publish</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function DividerSpecimen() {
  return (
    <div {...id("divider")}>
      <p className="text-sm text-muted-foreground">Light mode</p>
      <Divider>then</Divider>
      <p className="text-sm text-muted-foreground">Dark mode</p>
    </div>
  );
}

export function DrawerSpecimen() {
  return (
    <div {...id("drawer")}>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>Open drawer</DrawerTrigger>
        <DrawerContent className="sm:max-w-md" {...popup("drawer")}>
          <DrawerHeader>
            <DrawerTitle>Theme details</DrawerTitle>
            <DrawerDescription className="mt-1 text-sm">What the export writes.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-sm text-muted-foreground">theme.css, tailwind.css, tokens.json, DESIGN.md and the registry.</p>
          </DrawerBody>
          <DrawerFooter className="gap-2">
            <DrawerClose render={<Button variant="secondary" />}>Close</DrawerClose>
            <DrawerClose render={<Button />}>Export</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export function DropdownMenuSpecimen() {
  const [grid, setGrid] = useState(true);
  const [mode, setMode] = useState("light");
  return (
    <div {...id("dropdown-menu")}>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="secondary" />}>Options</DropdownMenuTrigger>
        <DropdownMenuContent align="start" {...popup("dropdown-menu")}>
          <DropdownMenuLabel>Theme</DropdownMenuLabel>
          <DropdownMenuItem shortcut="⌘D">Duplicate</DropdownMenuItem>
          <DropdownMenuItem hint="Pro" disabled>
            Share
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem checked={grid} onCheckedChange={(v) => setGrid(v)}>
            Show grid
          </DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={mode} onValueChange={(v) => setMode(String(v))}>
            <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function InputSpecimen() {
  return (
    <div className="flex max-w-xs flex-col gap-2" {...id("input")}>
      <Input placeholder="Theme name" aria-label="Theme name" />
      <Input type="search" placeholder="Search tokens" aria-label="Search tokens" />
      <Input type="password" defaultValue="registry-key" aria-label="Key" />
      <Input placeholder="Disabled" aria-label="Disabled" disabled />
    </div>
  );
}

export function LabelSpecimen() {
  const field = useId();
  return (
    <div className="flex max-w-xs flex-col gap-1.5" {...id("label")}>
      <Label htmlFor={field}>Accent</Label>
      <Input id={field} defaultValue="primary" />
      <Label disabled>Disabled label</Label>
    </div>
  );
}

export function PopoverSpecimen() {
  return (
    <div {...id("popover")}>
      <Popover>
        <PopoverTrigger render={<Button variant="secondary" />}>Contrast</PopoverTrigger>
        <PopoverContent className="w-64" {...popup("popover")}>
          <p className="font-medium">30 of 30 pairs pass</p>
          <p className="mt-1 text-muted-foreground">Checked against WCAG AA for text.</p>
          <PopoverClose render={<Button variant="light" className="mt-3 h-8" />}>Done</PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export function RadioGroupSpecimen() {
  const base = useId();
  return (
    <div {...id("radio-group")}>
      <RadioGroup defaultValue="comfortable" aria-label="Density">
        {(
          [
            ["compact", "Compact"],
            ["comfortable", "Comfortable"],
            ["spacious", "Spacious"],
          ] as const
        ).map(([value, label]) => (
          <div key={value} className="flex items-center gap-2">
            <RadioGroupItem value={value} id={`${base}-${value}`} />
            <Label htmlFor={`${base}-${value}`}>{label}</Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
}

export function SelectSpecimen() {
  const items = PRESETS.map((p) => ({ value: p.toLowerCase(), label: p }));
  return (
    <div className="max-w-xs" {...id("select")}>
      <Select items={items} defaultValue="neutral">
        <SelectTrigger aria-label="Preset">
          <SelectValue />
        </SelectTrigger>
        <SelectContent {...popup("select")}>
          {items.map((i) => (
            <SelectItem key={i.value} value={i.value}>
              {i.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function SelectNativeSpecimen() {
  return (
    <div className="max-w-xs" {...id("select-native")}>
      <SelectNative defaultValue="rawblock" aria-label="Preset">
        {PRESETS.map((p) => (
          <option key={p} value={p.toLowerCase()}>
            {p}
          </option>
        ))}
      </SelectNative>
    </div>
  );
}

export function SliderSpecimen() {
  return (
    <div className="flex max-w-xs flex-col gap-5 py-2" {...id("slider")}>
      <Slider defaultValue={[40]} ariaLabelThumb="Density" />
      <Slider defaultValue={[20, 70]} ariaLabelThumb="Range" />
    </div>
  );
}

export function SwitchSpecimen() {
  const base = useId();
  return (
    <div className="flex flex-col gap-2" {...id("switch")}>
      <div className="flex items-center gap-2">
        <Switch id={`${base}-on`} defaultChecked />
        <Label htmlFor={`${base}-on`}>Sync both modes</Label>
      </div>
      <div className="flex items-center gap-2">
        <Switch id={`${base}-off`} size="small" />
        <Label htmlFor={`${base}-off`}>Compact</Label>
      </div>
    </div>
  );
}

const ROWS = [
  { theme: "Neutral", modes: "Light · Dark", exports: 214 },
  { theme: "RawBlock", modes: "Light", exports: 128 },
  { theme: "VoiceBox", modes: "Light", exports: 97 },
];

export function TableSpecimen() {
  return (
    <div {...id("table")}>
      <TableRoot>
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Theme</TableHeaderCell>
              <TableHeaderCell>Modes</TableHeaderCell>
              <TableHeaderCell className="text-right">Exports</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow key={r.theme}>
                <TableCell>{r.theme}</TableCell>
                <TableCell>{r.modes}</TableCell>
                <TableCell className="text-right tabular-nums">{r.exports}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableRoot>
    </div>
  );
}

export function TabsSpecimen() {
  return (
    <div className="flex flex-col gap-4" {...id("tabs")}>
      <Tabs defaultValue="tokens">
        <TabsList>
          <TabsTrigger value="tokens">Tokens</TabsTrigger>
          <TabsTrigger value="export">Export</TabsTrigger>
          <TabsTrigger value="history" disabled>
            History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tokens" className="mt-3 text-sm text-muted-foreground">
          Roles, radius and fonts.
        </TabsContent>
        <TabsContent value="export" className="mt-3 text-sm text-muted-foreground">
          The registry and DESIGN.md.
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="light">
        <TabsList variant="solid">
          <TabsTrigger value="light">Light</TabsTrigger>
          <TabsTrigger value="dark">Dark</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}

export function TextareaSpecimen() {
  return (
    <div className="max-w-xs" {...id("textarea")}>
      <Textarea placeholder="Notes for the handoff" aria-label="Notes" rows={3} />
    </div>
  );
}

function ToastButton() {
  const { toast } = useToast();
  return (
    <Button
      variant="secondary"
      onClick={() => toast({ title: "Theme saved", description: "Neutral is up to date.", variant: "success" })}
    >
      Show a toast
    </Button>
  );
}

export function ToastSpecimen() {
  // One manager per pane: each pane's toast shows in its own corner (lib/tremor/use-toast).
  const [manager] = useState(() => createToastManager());
  return (
    <Labelled hint="The toast opens in this pane's top corner.">
      <div {...id("toast")}>
        <Toaster toastManager={manager}>
          <ToastButton />
        </Toaster>
      </div>
    </Labelled>
  );
}

export function ToggleSpecimen() {
  return (
    <div className="flex flex-wrap items-center gap-3" {...id("toggle")}>
      <Toggle defaultPressed aria-label="Bold">
        Bold
      </Toggle>
      <ToggleGroup defaultValue={["light"]} aria-label="Mode">
        <ToggleGroupItem value="light">Light</ToggleGroupItem>
        <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

export function TooltipSpecimen() {
  return (
    <div {...id("tooltip")}>
      <Tooltip content="Copies the registry URL" asChild {...popup("tooltip")}>
        <Button variant="secondary">Copy URL</Button>
      </Tooltip>
    </div>
  );
}
