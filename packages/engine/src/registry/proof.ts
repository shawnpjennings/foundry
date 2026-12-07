// design/registry/foundry-proof.json (CONTRACT § E10): a `registry:block` whose components/foundry-proof.tsx
// default-exports one page with every catalog component on it, for the export proof in a clean project (E10,
// W-export, V2). The exporter owns it because it is the only party that knows every component's API. Elements
// the proof drives carry the contract's ids (proof-h1 … proof-icon), never a data-* attribute. It imports the
// catalog items from the project's aliases, so it installs after them (`shadcn add design/registry/*.json`).
//
// Fonts: the page links the theme's Google Fonts stylesheets itself (HANDOFF.md's documented fallback, "add the
// URLs in fonts.css as <link rel="stylesheet"> tags"), because a remote @import in fonts.css only loads when
// fonts.css is the stylesheet's first rule, and a project that imports Tailwind first (the locked E10 scaffold,
// J25 / foundry-9jr) drops it: Tailwind inlines its own rules ahead of it, and Vite hoists @import only in a build.
// Third-party specimens and K2's composite ones sit in an error boundary each, so one broken item shows its name
// instead of blanking the page.
//
// Kibo UI's whole set (foundry-mnp) has its own section: pictures there are drawn on a canvas in the theme's chart
// colours, the sandbox runs no bundler (autorun off, no preview: CodeSandbox's bundler needs the network). So does
// Tremor's (foundry-eh9): every Tremor Raw component, each specimen's root `proof-tremor-<item>`.
// So does Origin UI's whole set (foundry-qwt): the other 50 coss primitives on this page, and all 510 particles on
// pages of their own, one per family (`?origin=<family>`, or `all`), each particle drawn whole, each specimen's root
// `proof-origin-<name>` (./proof-origin.ts).
//
// Coverage (foundry-8fm): the page renders every catalog entry, K1, K2 and K4, in the kitchen sink's states (a
// disabled tab, a selected table row, a checked menu item, a badged avatar, a full progress bar), and imports each
// one's module (PROOF_IMPORTS); proofUncovered() names any catalog entry it does not import, which is an item
// added with `foundry add` (its API is not known here): the page lists those by name, so the gap is on the page
// and not silent, and the builder test (foundry-3ni-export-proof-extras) fails if a hand-installed entry is missed.
import { CATALOG, type CatalogEntry } from "../catalog-list.ts";
import { fontsCss } from "../export/css.ts";
import type { Bundle } from "../schema.ts";
import { CATALOG_DEPENDENCIES } from "./sources.gen.ts";
import { ICONIFY, PROOF_ITEM, REGISTRY_ITEM_SCHEMA, type RegistryItem } from "./types.ts";
import { AUI_PROOF_CODE, AUI_PROOF_IMPORTS, AUI_PROOF_SECTION, AUI_RUNTIME_BINDINGS } from "./proof-aui.ts";
import { ORIGIN_PROOF_CODE, originParticlesPage, originProofImports, originProofSection } from "./proof-origin.ts";
import { stripBeadIds } from "./notes.ts";

const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

/** The Google Fonts stylesheet URLs fonts.css imports (one per family). */
export function fontUrls(b: Bundle): string[] {
  return [...fontsCss(b).matchAll(/@import url\("([^"]+)"\)/g)].map((m) => m[1]!);
}

/**
 * The page's imports, as data: [bindings, module]. Written out by importLines() when the page is exported. Kept
 * out of this file's text as literal import statements on purpose: apps/studio/vite.config.ts pre-bundles every
 * bare import it finds in packages/engine/src, and these belong to the scratch project, not to the studio.
 */
const PROOF_IMPORTS: readonly [string, string][] = [
  ["{ Component, useEffect, useMemo, useState, type ReactNode }", "react"],
  ["{ Icon }", "@iconify/react"],
  ["{ Bar, BarChart as RechartsBarChart, CartesianGrid, XAxis }", "recharts"],
  [`{ AssistantRuntimeProvider, MessagePrimitive, ThreadPrimitive, useExternalStoreRuntime, ${AUI_RUNTIME_BINDINGS.join(", ")}, type ThreadMessageLike }`, "@assistant-ui/react"],
  ["{ Alert, AlertDescription, AlertTitle }", "@/components/ui/alert"],
  ["{ Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount }", "@/components/ui/avatar"],
  ["{ Badge }", "@/components/ui/badge"],
  ["{ Blockquote, BlockquoteCaption }", "@/components/ui/blockquote"],
  ["{ Button }", "@/components/ui/button"],
  ["{ Card, CardContent, CardDescription, CardHeader, CardTitle }", "@/components/ui/card"],
  ["{ ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig }", "@/components/ui/chart"],
  ["{ Checkbox }", "@/components/ui/checkbox"],
  ["{ Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger }", "@/components/ui/dialog"],
  ["{ DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger }", "@/components/ui/dropdown-menu"],
  ["{ Field, FieldDescription, FieldLabel }", "@/components/ui/field"],
  ["{ Input }", "@/components/ui/input"],
  ["{ Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle }", "@/components/ui/item"],
  ["{ Label }", "@/components/ui/label"],
  ["{ Progress, ProgressLabel, ProgressValue }", "@/components/ui/progress"],
  ["{ RadioGroup, RadioGroupItem }", "@/components/ui/radio-group"],
  ["{ Select, SelectContent, SelectItem, SelectTrigger, SelectValue }", "@/components/ui/select"],
  ["{ Separator }", "@/components/ui/separator"],
  ["{ Slider }", "@/components/ui/slider"],
  ["{ Switch }", "@/components/ui/switch"],
  ["{ Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow }", "@/components/ui/table"],
  ["{ Tabs, TabsContent, TabsList, TabsTrigger }", "@/components/ui/tabs"],
  ["{ Textarea }", "@/components/ui/textarea"],
  ["{ Toggle }", "@/components/ui/toggle"],
  ["{ Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }", "@/components/ui/tooltip"],
  // shadcn core, the whole set (foundry-77j)
  ["{ Accordion, AccordionContent, AccordionItem, AccordionTrigger }", "@/components/ui/accordion"],
  ["{ AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger }", "@/components/ui/alert-dialog"],
  ["{ AspectRatio }", "@/components/ui/aspect-ratio"],
  ["{ Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle }", "@/components/ui/attachment"],
  ["{ Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator }", "@/components/ui/breadcrumb"],
  ["{ Bubble, BubbleContent, BubbleGroup, BubbleReactions }", "@/components/ui/bubble"],
  ["{ ButtonGroup, ButtonGroupSeparator, ButtonGroupText }", "@/components/ui/button-group"],
  ["{ Calendar }", "@/components/ui/calendar"],
  ["{ Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious }", "@/components/ui/carousel"],
  ["{ Collapsible, CollapsibleContent, CollapsibleTrigger }", "@/components/ui/collapsible"],
  ["{ Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList }", "@/components/ui/combobox"],
  ["{ Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut }", "@/components/ui/command"],
  ["{ ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger }", "@/components/ui/context-menu"],
  ["{ DirectionProvider }", "@/components/ui/direction"],
  ["{ Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger }", "@/components/ui/drawer"],
  ["{ Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle }", "@/components/ui/empty"],
  ["{ HoverCard, HoverCardContent, HoverCardTrigger }", "@/components/ui/hover-card"],
  ["{ InputGroup, InputGroupAddon, InputGroupInput, InputGroupText }", "@/components/ui/input-group"],
  ["{ InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }", "@/components/ui/input-otp"],
  ["{ Kbd, KbdGroup }", "@/components/ui/kbd"],
  ["{ Marker, MarkerContent }", "@/components/ui/marker"],
  ["{ Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger }", "@/components/ui/menubar"],
  ["{ Message, MessageAvatar, MessageContent, MessageFooter }", "@/components/ui/message"],
  ["{ MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport }", "@/components/ui/message-scroller"],
  ["{ NativeSelect, NativeSelectOption }", "@/components/ui/native-select"],
  ["{ NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger }", "@/components/ui/navigation-menu"],
  ["{ Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious }", "@/components/ui/pagination"],
  ["{ Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger }", "@/components/ui/popover"],
  ["{ Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireItem, QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle }", "@/components/ui/questionnaire"],
  ["{ ResizableHandle, ResizablePanel, ResizablePanelGroup }", "@/components/ui/resizable"],
  ["{ ScrollArea }", "@/components/ui/scroll-area"],
  ["{ Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger }", "@/components/ui/sheet"],
  ["{ Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger }", "@/components/ui/sidebar"],
  ["{ Skeleton }", "@/components/ui/skeleton"],
  ["{ SonnerToaster, toast as sonnerToast }", "@/components/ui/sonner"],
  ["{ Spinner }", "@/components/ui/spinner"],
  ["{ Toaster, toast }", "@/components/ui/toast"],
  ["{ ToggleGroup, ToggleGroupItem }", "@/components/ui/toggle-group"],
  ["{ OriginBreadcrumb, OriginBreadcrumbItem, OriginBreadcrumbLink, OriginBreadcrumbList, OriginBreadcrumbPage, OriginBreadcrumbSeparator }", "@/components/origin/breadcrumb"],
  ["{ OriginEmpty, OriginEmptyDescription, OriginEmptyHeader, OriginEmptyTitle }", "@/components/origin/empty"],
  ["{ OriginKbd, OriginKbdGroup }", "@/components/origin/kbd"],
  ["{ Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue }", "@/components/origin/meter"],
  ["{ Announcement, AnnouncementTag, AnnouncementTitle }", "@/components/kibo-ui/announcement/index"],
  ["{ AvatarStack }", "@/components/kibo-ui/avatar-stack/index"],
  ["{ KiboSpinner }", "@/components/kibo-ui/spinner/index"],
  ["{ Status, StatusIndicator, StatusLabel }", "@/components/kibo-ui/status/index"],
  // Kibo UI, the whole set (foundry-mnp). Names core also uses (combobox, table parts) are imported under a Kibo name.
  ["{ Banner, BannerAction, BannerClose, BannerIcon, BannerTitle }", "@/components/kibo-ui/banner/index"],
  ["{ CalendarBody, CalendarDate, CalendarDatePagination, CalendarDatePicker, CalendarHeader, CalendarItem, CalendarMonthPicker, CalendarProvider, CalendarYearPicker }", "@/components/kibo-ui/calendar/index"],
  ["{ Choicebox, ChoiceboxIndicator, ChoiceboxItem, ChoiceboxItemDescription, ChoiceboxItemHeader, ChoiceboxItemTitle }", "@/components/kibo-ui/choicebox/index"],
  ["{ CodeBlock, CodeBlockBody, CodeBlockContent, CodeBlockCopyButton, CodeBlockFilename, CodeBlockFiles, CodeBlockHeader, CodeBlockItem }", "@/components/kibo-ui/code-block/index"],
  ["{ ColorPicker, ColorPickerAlpha, ColorPickerEyeDropper, ColorPickerFormat, ColorPickerHue, ColorPickerOutput, ColorPickerSelection }", "@/components/kibo-ui/color-picker/index"],
  ["{ Combobox as KiboCombobox, ComboboxContent as KiboComboboxContent, ComboboxEmpty as KiboComboboxEmpty, ComboboxGroup, ComboboxInput as KiboComboboxInput, ComboboxItem as KiboComboboxItem, ComboboxList as KiboComboboxList, ComboboxTrigger }", "@/components/kibo-ui/combobox/index"],
  ["{ Comparison, ComparisonHandle, ComparisonItem }", "@/components/kibo-ui/comparison/index"],
  ["{ ContributionGraph, ContributionGraphBlock, ContributionGraphCalendar, ContributionGraphFooter, ContributionGraphLegend, ContributionGraphTotalCount }", "@/components/kibo-ui/contribution-graph/index"],
  ["{ CreditCard, CreditCardBack, CreditCardChip, CreditCardFlipper, CreditCardFront, CreditCardMagStripe, CreditCardName, CreditCardNumber, CreditCardServiceProvider }", "@/components/kibo-ui/credit-card/index"],
  ["{ Cursor, CursorBody, CursorMessage, CursorName, CursorPointer }", "@/components/kibo-ui/cursor/index"],
  ["{ Deck, DeckCards, DeckEmpty, DeckItem }", "@/components/kibo-ui/deck/index"],
  ["{ DialogStack, DialogStackBody, DialogStackContent, DialogStackDescription, DialogStackFooter, DialogStackHeader, DialogStackNext, DialogStackOverlay, DialogStackPrevious, DialogStackTitle, DialogStackTrigger }", "@/components/kibo-ui/dialog-stack/index"],
  ["{ Dropzone, DropzoneContent, DropzoneEmptyState }", "@/components/kibo-ui/dropzone/index"],
  ["{ EditorBubbleMenu, EditorFormatBold, EditorFormatItalic, EditorProvider }", "@/components/kibo-ui/editor/index"],
  ["{ GanttFeatureItem, GanttFeatureList, GanttFeatureListGroup, GanttHeader, GanttProvider, GanttSidebar, GanttSidebarGroup, GanttSidebarItem, GanttTimeline, GanttToday }", "@/components/kibo-ui/gantt/index"],
  ["{ Glimpse, GlimpseContent, GlimpseDescription, GlimpseImage, GlimpseTitle, GlimpseTrigger }", "@/components/kibo-ui/glimpse/index"],
  ["{ ImageCrop, ImageCropApply, ImageCropContent, ImageCropReset }", "@/components/kibo-ui/image-crop/index"],
  ["{ ImageZoom }", "@/components/kibo-ui/image-zoom/index"],
  ["{ KanbanBoard, KanbanCard, KanbanCards, KanbanHeader, KanbanProvider }", "@/components/kibo-ui/kanban/index"],
  ["{ ListGroup, ListHeader, ListItem, ListItems, ListProvider }", "@/components/kibo-ui/list/index"],
  ["{ Marquee, MarqueeContent, MarqueeFade, MarqueeItem }", "@/components/kibo-ui/marquee/index"],
  ["{ MiniCalendar, MiniCalendarDay, MiniCalendarDays, MiniCalendarNavigation }", "@/components/kibo-ui/mini-calendar/index"],
  ["{ Pill, PillAvatar, PillDelta, PillIndicator, PillStatus }", "@/components/kibo-ui/pill/index"],
  ["{ QRCode }", "@/components/kibo-ui/qr-code/index"],
  ["{ Rating, RatingButton }", "@/components/kibo-ui/rating/index"],
  ["{ Reel, ReelContent, ReelControls, ReelFooter, ReelImage, ReelItem, ReelNextButton, ReelPlayButton, ReelPreviousButton, ReelProgress }", "@/components/kibo-ui/reel/index"],
  ["{ RelativeTime, RelativeTimeZone, RelativeTimeZoneDate, RelativeTimeZoneDisplay, RelativeTimeZoneLabel }", "@/components/kibo-ui/relative-time/index"],
  ["{ SandboxCodeEditor, SandboxLayout, SandboxProvider }", "@/components/kibo-ui/sandbox/index"],
  ["{ Snippet, SnippetCopyButton, SnippetHeader, SnippetTabsContent, SnippetTabsList, SnippetTabsTrigger }", "@/components/kibo-ui/snippet/index"],
  ["{ Stories, StoriesContent, Story, StoryAuthor, StoryAuthorImage, StoryAuthorName, StoryImage, StoryOverlay }", "@/components/kibo-ui/stories/index"],
  ["{ TableBody as KiboTableBody, TableCell as KiboTableCell, TableColumnHeader, TableHead as KiboTableHead, TableHeader as KiboTableHeader, TableHeaderGroup, TableProvider, TableRow as KiboTableRow, type ColumnDef }", "@/components/kibo-ui/table/index"],
  ["{ Tags, TagsContent, TagsEmpty, TagsGroup, TagsInput, TagsItem, TagsList, TagsTrigger, TagsValue }", "@/components/kibo-ui/tags/index"],
  ["{ ThemeSwitcher }", "@/components/kibo-ui/theme-switcher/index"],
  ["{ Ticker, TickerIcon, TickerPrice, TickerPriceChange, TickerSymbol }", "@/components/kibo-ui/ticker/index"],
  ["{ TreeExpander, TreeIcon, TreeLabel, TreeNode, TreeNodeContent, TreeNodeTrigger, TreeProvider, TreeView }", "@/components/kibo-ui/tree/index"],
  ["{ VideoPlayer, VideoPlayerContent, VideoPlayerControlBar, VideoPlayerMuteButton, VideoPlayerPlayButton, VideoPlayerTimeDisplay, VideoPlayerTimeRange }", "@/components/kibo-ui/video-player/index"],
  ["{ BarChart }", "@/components/tremor/bar-chart"],
  ["{ BarList }", "@/components/tremor/bar-list"],
  ["{ DonutChart }", "@/components/tremor/donut-chart"],
  ["{ Tracker }", "@/components/tremor/tracker"],
  // Tremor, the whole set (foundry-eh9). Names core also uses come in under the Tremor names the modules export.
  ["{ AreaChart }", "@/components/tremor/area-chart"],
  ["{ LineChart }", "@/components/tremor/line-chart"],
  ["{ ComboChart }", "@/components/tremor/combo-chart"],
  ["{ SparkAreaChart, SparkBarChart, SparkLineChart }", "@/components/tremor/spark-chart"],
  ["{ CategoryBar }", "@/components/tremor/category-bar"],
  ["{ ProgressBar }", "@/components/tremor/progress-bar"],
  ["{ ProgressCircle }", "@/components/tremor/progress-circle"],
  ["{ Callout }", "@/components/tremor/callout"],
  ["{ TremorCalendar }", "@/components/tremor/calendar"],
  ["{ DatePicker, DateRangePicker }", "@/components/tremor/date-picker"],
  ["{ RadioCardGroup, RadioCardIndicator, RadioCardItem }", "@/components/tremor/radio-card-group"],
  ["{ TabNavigation, TabNavigationLink }", "@/components/tremor/tab-navigation"],
  ["{ TremorAccordion, TremorAccordionContent, TremorAccordionItem, TremorAccordionTrigger }", "@/components/tremor/accordion"],
  ["{ TremorBadge }", "@/components/tremor/badge"],
  ["{ TremorButton }", "@/components/tremor/button"],
  ["{ TremorCard }", "@/components/tremor/card"],
  ["{ TremorCheckbox }", "@/components/tremor/checkbox"],
  ["{ TremorDialog, TremorDialogClose, TremorDialogContent, TremorDialogDescription, TremorDialogFooter, TremorDialogHeader, TremorDialogTitle, TremorDialogTrigger }", "@/components/tremor/dialog"],
  ["{ Divider }", "@/components/tremor/divider"],
  ["{ TremorDrawer, TremorDrawerBody, TremorDrawerClose, TremorDrawerContent, TremorDrawerDescription, TremorDrawerFooter, TremorDrawerHeader, TremorDrawerTitle, TremorDrawerTrigger }", "@/components/tremor/drawer"],
  ["{ TremorDropdownMenu, TremorDropdownMenuContent, TremorDropdownMenuItem, TremorDropdownMenuLabel, TremorDropdownMenuSeparator, TremorDropdownMenuTrigger }", "@/components/tremor/dropdown-menu"],
  ["{ TremorInput }", "@/components/tremor/input"],
  ["{ TremorLabel }", "@/components/tremor/label"],
  ["{ TremorPopover, TremorPopoverContent, TremorPopoverTrigger }", "@/components/tremor/popover"],
  ["{ TremorRadioGroup, TremorRadioGroupItem }", "@/components/tremor/radio-group"],
  ["{ TremorSelect, TremorSelectContent, TremorSelectItem, TremorSelectTrigger, TremorSelectValue }", "@/components/tremor/select"],
  ["{ SelectNative }", "@/components/tremor/select-native"],
  ["{ TremorSlider }", "@/components/tremor/slider"],
  ["{ TremorSwitch }", "@/components/tremor/switch"],
  ["{ TremorTable, TremorTableBody, TremorTableCell, TremorTableHead, TremorTableHeaderCell, TremorTableRoot, TremorTableRow }", "@/components/tremor/table"],
  ["{ TremorTabs, TremorTabsContent, TremorTabsList, TremorTabsTrigger }", "@/components/tremor/tabs"],
  ["{ TremorTextarea }", "@/components/tremor/textarea"],
  ["{ TremorToaster, createToastManager as createTremorToastManager, useToast as useTremorToast }", "@/components/tremor/toaster"],
  ["{ TremorToggle, TremorToggleGroup, TremorToggleGroupItem }", "@/components/tremor/toggle"],
  ["{ TremorTooltip }", "@/components/tremor/tooltip"],
  ["{ ApprovalCard }", "@/components/assistant-ui/elements/approval-card"],
  ["{ CodeDiff }", "@/components/assistant-ui/elements/code-diff"],
  ["{ MarkdownText }", "@/components/assistant-ui/elements/markdown-text"],
  ["{ TerminalBlock }", "@/components/assistant-ui/elements/terminal-block"],
  ["{ TooltipIconButton }", "@/components/assistant-ui/elements/tooltip-icon-button"],
  // assistant-ui, the owner's set (foundry-d16): ./proof-aui.ts
  ...AUI_PROOF_IMPORTS,
  // Origin UI, the whole set (foundry-qwt): the other 50 primitives and the 510 particles, ./proof-origin.ts
  ...originProofImports(),
];

const IMPORT_KEYWORD = "import";

function importLines(): string {
  return PROOF_IMPORTS.map(([bindings, mod]) => [IMPORT_KEYWORD, bindings, "from", JSON.stringify(mod)].join(" ")).join("\n");
}

/** The module the page imports a catalog entry from: where its registry item installs it (the project's aliases). */
export function proofModule(c: CatalogEntry): string {
  return c.source === "core" ? `@/components/ui/${c.name}` : `@/components/${str(c.path).replace(/\.tsx?$/, "")}`;
}

/** Catalog entries the page does not import: items added with `foundry add`, whose props the exporter cannot know. */
export function proofUncovered(catalog: readonly CatalogEntry[] = CATALOG): CatalogEntry[] {
  const mods = new Set(PROOF_IMPORTS.map(([, m]) => m));
  return catalog.filter((c) => !mods.has(proofModule(c)));
}

/** npm packages the page imports itself (each catalog item brings its own), with the catalog's ranges. */
export function proofDependencies(): string[] {
  const pkgs = new Set<string>([ICONIFY]);
  for (const [, mod] of PROOF_IMPORTS) {
    if (mod.startsWith("@/") || mod === "react") continue;
    pkgs.add(mod.startsWith("@") ? mod.split("/").slice(0, 2).join("/") : mod.split("/")[0]!);
  }
  return [...pkgs].sort().map((n) => (CATALOG_DEPENDENCIES[n] ? `${n}@${CATALOG_DEPENDENCIES[n]}` : n));
}

export function proofSource(b: Bundle): string {
  const prefix = b.icons?.library === "none" || !b.icons?.library ? "lucide" : b.icons.library;
  const name = str(b.name).replace(/[`$\\]/g, "").replace(/\s+/g, " ");
  const added = proofUncovered().map((c) => c.name);
  return `"use client"

// foundry-proof.tsx — exported by Foundry for the theme "${name}". The export proof's page (E10): every catalog
// component, installed from design/registry/, on one page. Elements the proof drives carry ids (proof-*).
${importLines()}

const THEME_NAME = ${JSON.stringify(str(b.name))}
const ICON_PREFIX = ${JSON.stringify(prefix)}
const FONT_URLS: string[] = ${JSON.stringify(fontUrls(b))}
/** Catalog items added with \`foundry add\`: installed, but their props are not known to the export. */
const ADDED: string[] = ${JSON.stringify(added)}

/** The theme's web fonts as <link> tags (see the header of design/fonts.css). */
function ThemeFonts() {
  useEffect(() => {
    for (const href of FONT_URLS) {
      if (Array.from(document.querySelectorAll("link")).some((l) => l.href === href)) continue
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = href
      document.head.appendChild(link)
    }
  }, [])
  return null
}

/** One specimen that fails to render shows its name instead of taking the page down. */
class Guard extends Component<{ name: string; children?: ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e.message : String(e) }
  }
  render() {
    if (this.state.error) return <p className="text-sm text-destructive">{this.props.name} did not render: {this.state.error}</p>
    return this.props.children
  }
}

function Section({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="flex flex-wrap items-start gap-6">{children}</div>
    </section>
  )
}

const CHANNELS = ["Direct", "Search", "Social", "Referral", "Email"]
const VISITS = [
  { month: "Jan", Direct: 420, Search: 380, Social: 210, Referral: 140, Email: 90 },
  { month: "Feb", Direct: 460, Search: 410, Social: 260, Referral: 150, Email: 120 },
  { month: "Mar", Direct: 510, Search: 470, Social: 240, Referral: 180, Email: 150 },
]
const SHARE = CHANNELS.map((name, i) => ({ name, visits: [1880, 1780, 1010, 640, 520][i] }))
const PAGES = [
  { name: "/pricing", value: 843 },
  { name: "/docs/export", value: 612 },
  { name: "/changelog", value: 251 },
]
const UPTIME = Array.from({ length: 14 }, (_, i) =>
  i === 5 ? { color: "bg-destructive", tooltip: "Outage" } : i === 10 ? { color: "bg-warning", tooltip: "Degraded" } : { color: "bg-success", tooltip: "Operational" },
)
// shadcn core, the whole set (foundry-77j)
const FRUIT = ["Apple", "Pear", "Quince", "Plum", "Fig"]
const TOKEN_KEYS = ["background", "card", "popover", "muted", "accent", "secondary", "foreground", "primary", "highlight", "border", "input", "ring"]
const QUESTIONS = [
  { name: "export", required: true, choices: [{ value: "registry" }, { value: "tailwind" }, { value: "designmd" }] },
  { name: "modes", choices: [{ value: "light" }, { value: "dark" }] },
]
const THREAD = [
  { me: true, text: "Which presets ship with the studio?" },
  { me: false, text: "Three: Neutral, RawBlock and VoiceBox." },
  { me: true, text: "Can I start from my own DESIGN.md?" },
  { me: false, text: "Yes: import it, and the report says what it understood." },
]
const RAIL = ["Overview", "Traffic", "Audience", "Themes", "Settings"]

const DIFF = [
  { kind: "context", text: "@theme inline {" },
  { kind: "removed", text: "  --color-primary: var(--legacy);" },
  { kind: "added", text: "  --color-primary: var(--primary);" },
  { kind: "context", text: "}" },
] as const

const THEMES = [
  { theme: "Neutral", modes: "Light · Dark", contrast: "1 failing", exports: 214 },
  { theme: "RawBlock", modes: "Light", contrast: "3 failing", exports: 128, selected: true },
  { theme: "VoiceBox", modes: "Light", contrast: "6 failing", exports: 97 },
]
const PEOPLE = [
  { initials: "AL", name: "Ada Lin", role: "Owner · edits every theme", action: "Manage" },
  { initials: "RK", name: "Rui Kato", role: "Editor · Neutral, VoiceBox", action: "Manage" },
  { initials: "MO", name: "Mara Osei", role: "Invited · waiting for a reply", action: "Resend" },
]

/**
 * The chart's series: labels only. The bars and the legend take the chart roles (chart-1 … chart-5) directly; a
 * \`color\` in the config would make ChartContainer write an inline <style> of --color-<key> variables, and the
 * page's only stylesheets are the project's own (E10).
 */
const FORMATS = {
  css: { label: "theme.css" },
  tailwind: { label: "tailwind.css" },
  tokens: { label: "tokens.json" },
  designmd: { label: "DESIGN.md" },
  registry: { label: "registry" },
} satisfies ChartConfig
const SERIES = Object.keys(FORMATS) as (keyof typeof FORMATS)[]
const SERIES_FILL = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]
const SERIES_SWATCH = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"]
const EXPORTS = [
  { week: "W1", css: 42, tailwind: 30, tokens: 18, designmd: 12, registry: 8 },
  { week: "W2", css: 48, tailwind: 36, tokens: 20, designmd: 15, registry: 11 },
  { week: "W3", css: 45, tailwind: 41, tokens: 24, designmd: 19, registry: 16 },
  { week: "W4", css: 51, tailwind: 44, tokens: 23, designmd: 22, registry: 21 },
  { week: "W5", css: 56, tailwind: 47, tokens: 27, designmd: 26, registry: 25 },
]

const MESSAGES: readonly ThreadMessageLike[] = [
  { id: "a1", role: "assistant", content: "Every component on this page reads the theme's tokens:\\n\\n\`\`\`css\\n.button { background: var(--primary); }\\n\`\`\`" },
]

function ChatSpecimen() {
  const runtime = useExternalStoreRuntime({ messages: MESSAGES, onNew: async () => {}, convertMessage: (m: ThreadMessageLike) => m, isRunning: false })
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ThreadPrimitive.Root className="flex max-w-xl flex-col gap-3 text-sm">
        <ThreadPrimitive.Messages>
          {() => (
            <MessagePrimitive.Root>
              <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
            </MessagePrimitive.Root>
          )}
        </ThreadPrimitive.Messages>
      </ThreadPrimitive.Root>
    </AssistantRuntimeProvider>
  )
}

${AUI_PROOF_CODE}
${ORIGIN_PROOF_CODE}
// Kibo UI, the whole set (foundry-mnp): what its specimens need. Pictures are drawn at run time in the theme's chart
// colours (the page ships no image file); dates are relative to today, the chart's opening scroll is mid-year.
const KIBO_STATUSES = [
  { id: "planned", name: "Planned", color: "var(--info)" },
  { id: "progress", name: "In progress", color: "var(--warning)" },
  { id: "done", name: "Done", color: "var(--success)" },
]
const kiboDay = (offset: number) => { const d = new Date(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() + offset); return d }
const KIBO_CAL = [["Ship the export", 0, 2], ["Theme review", 2, 0], ["Contrast audit", 6, 1]].map(([name, at, s], i) => ({ id: "k" + i, name: String(name), startAt: kiboDay(Number(at) - 1), endAt: kiboDay(Number(at)), status: KIBO_STATUSES[Number(s)] }))
const KIBO_YEAR = new Date().getFullYear()
const KIBO_GANTT = [["Token schema", 2, 1, 4, 20, 2], ["Registry export", 3, 10, 6, 1, 1], ["Kibo whole set", 4, 1, 7, 15, 1]].map(([name, m1, d1, m2, d2, s], i) => ({ id: "g" + i, name: String(name), startAt: new Date(KIBO_YEAR, Number(m1), Number(d1)), endAt: new Date(KIBO_YEAR, Number(m2), Number(d2)), status: KIBO_STATUSES[Number(s)] }))
const KIBO_ACTIVITY = Array.from({ length: 70 }, (_, i) => { const d = kiboDay(i - 69); const count = (i * 7) % 11; return { date: d.toISOString().slice(0, 10), count, level: Math.min(4, Math.ceil(count / 3)) } })
const KIBO_CODE = [{ language: "tsx", filename: "button.tsx", code: "export const Save = () => <Button>Save</Button>" }]
const KIBO_TABLE_ROWS = [{ id: "a", name: "Neutral", items: 63 }, { id: "b", name: "RawBlock", items: 128 }]
const KIBO_TABLE_COLUMNS: ColumnDef<{ id: string; name: string; items: number }>[] = [
  { accessorKey: "name", header: ({ column }) => <TableColumnHeader column={column} title="Theme" /> },
  { accessorKey: "items", header: ({ column }) => <TableColumnHeader column={column} title="Items" /> },
]

/** A picture in the theme's chart colours, drawn on a canvas (no image file, no network). */
function useThemePicture(w: number, h: number) {
  const [src, setSrc] = useState("")
  useEffect(() => {
    const c = document.createElement("canvas")
    c.width = w
    c.height = h
    const x = c.getContext("2d")
    if (!x) return
    const cs = getComputedStyle(document.documentElement)
    const stops = ["--chart-1", "--chart-2", "--chart-3", "--chart-4"].map((v) => cs.getPropertyValue(v).trim()).filter(Boolean)
    const g = x.createLinearGradient(0, 0, w, h)
    stops.forEach((s, i) => g.addColorStop(i / Math.max(1, stops.length - 1), s))
    x.fillStyle = g
    x.fillRect(0, 0, w, h)
    setSrc(c.toDataURL("image/png"))
  }, [w, h])
  return src
}

function KiboMedia() {
  const wide = useThemePicture(320, 200)
  const tall = useThemePicture(180, 320)
  const [file, setFile] = useState<File | null>(null)
  useEffect(() => {
    if (!wide) return
    fetch(wide).then((r) => r.blob()).then((b) => setFile(new File([b], "picture.png", { type: "image/png" })))
  }, [wide])
  return (
    <>
      <Guard name="comparison">
        <div id="proof-kibo-comparison" className="w-72">
          <Comparison className="aspect-video">
            <ComparisonItem position="left">{wide && <img alt="Before" className="size-full object-cover" src={wide} />}</ComparisonItem>
            <ComparisonItem position="right">{tall && <img alt="After" className="size-full object-cover" src={tall} />}</ComparisonItem>
            <ComparisonHandle />
          </Comparison>
        </div>
      </Guard>
      <Guard name="image-zoom">
        <div id="proof-kibo-image-zoom">{wide && <ImageZoom><img alt="A picture" className="w-48 rounded-md" src={wide} /></ImageZoom>}</div>
      </Guard>
      <Guard name="image-crop">
        <div id="proof-kibo-image-crop" className="w-72">
          {file && (
            <ImageCrop aspect={1} file={file}>
              <ImageCropContent />
              <div className="flex gap-2"><ImageCropApply /><ImageCropReset /></div>
            </ImageCrop>
          )}
        </div>
      </Guard>
      <Guard name="glimpse">
        <Glimpse>
          <GlimpseTrigger id="proof-kibo-glimpse" href="#" className="text-sm underline">Foundry</GlimpseTrigger>
          <GlimpseContent className="w-64">{wide && <GlimpseImage alt="" src={wide} />}<GlimpseTitle>Foundry</GlimpseTitle><GlimpseDescription>A theme editor.</GlimpseDescription></GlimpseContent>
        </Glimpse>
      </Guard>
      <Guard name="stories">
        <div id="proof-kibo-stories" className="w-96 max-w-full">
          <Stories>
            <StoriesContent>
              {["Sam", "Ana", "Jo"].map((name) => (
                <Story className="aspect-[3/4] w-28" key={name}>
                  {tall && <StoryImage alt={name} src={tall} />}
                  <StoryAuthor><StoryAuthorImage fallback={name.slice(0, 2)} name={name} /><StoryAuthorName>{name}</StoryAuthorName></StoryAuthor>
                  <StoryOverlay />
                </Story>
              ))}
            </StoriesContent>
          </Stories>
        </div>
      </Guard>
      <Guard name="reel">
        <div id="proof-kibo-reel">
          {tall && (
            <Reel autoPlay={false} className="aspect-[9/16] w-40 rounded-lg" data={[{ id: 1, type: "image", src: tall, duration: 4, alt: "A picture" }, { id: 2, type: "image", src: wide, duration: 4, alt: "Another" }]}>
              <ReelProgress />
              <ReelContent>{(item) => <ReelItem key={item.id}><ReelImage alt={item.alt ?? ""} src={item.src} /></ReelItem>}</ReelContent>
              <ReelFooter><ReelControls><ReelPreviousButton /><ReelPlayButton /><ReelNextButton /></ReelControls></ReelFooter>
            </Reel>
          )}
        </div>
      </Guard>
    </>
  )
}

function KiboTags() {
  const [tags, setTags] = useState(["tokens"])
  const toggle = (t: string) => setTags((all) => (all.includes(t) ? all.filter((x) => x !== t) : [...all, t]))
  return (
    <Tags className="w-72">
      <TagsTrigger id="proof-kibo-tags">{tags.map((t) => <TagsValue key={t} onRemove={() => toggle(t)}>{t}</TagsValue>)}</TagsTrigger>
      <TagsContent>
        <TagsInput placeholder="Search tags" />
        <TagsList><TagsEmpty /><TagsGroup>{["tokens", "export"].map((t) => <TagsItem key={t} onSelect={() => toggle(t)} value={t}>{t}</TagsItem>)}</TagsGroup></TagsList>
      </TagsContent>
    </Tags>
  )
}

// Tremor, the whole set (foundry-eh9): what its specimens need. Dates are relative to today; the toast has its own manager.
const tremorDay = (offset: number) => { const d = new Date(); d.setHours(9, 0, 0, 0); d.setDate(d.getDate() + offset); return d }
const TREMOR_PRESETS = ["Neutral", "RawBlock", "VoiceBox"]
const TREMOR_ITEMS = TREMOR_PRESETS.map((p) => ({ value: p.toLowerCase(), label: p }))

function TremorCalendarSpecimen() {
  const [picked, setPicked] = useState<Date | undefined>(tremorDay(2))
  return <div id="proof-tremor-calendar" className="w-fit rounded-md border"><TremorCalendar mode="single" selected={picked} onSelect={setPicked} enableYearNavigation /></div>
}

function TremorToastButton() {
  const { toast } = useTremorToast()
  return <TremorButton variant="secondary" onClick={() => toast({ title: "Theme saved", description: "Up to date.", variant: "success" })}>Show a toast</TremorButton>
}

function TremorToastSpecimen() {
  const [manager] = useState(() => createTremorToastManager())
  return <div id="proof-tremor-toast"><TremorToaster toastManager={manager}><TremorToastButton /></TremorToaster></div>
}

${originParticlesPage()}
/**
 * The page the URL asks for: \`?origin=<family>\` (or \`all\`) draws that family of Origin UI's particles
 * (OriginParticlesPage); without it, every other component of the catalog (FoundryProofPage).
 */
export default function FoundryProof() {
  const originFamily = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("origin")
  return originFamily ? <OriginParticlesPage family={originFamily} /> : <FoundryProofPage />
}

function FoundryProofPage() {
  const [filter, setFilter] = useState(false)
  const [day, setDay] = useState<Date | undefined>(new Date(2026, 9, 2))
  const [palette, setPalette] = useState(false)
  const [code, setCode] = useState("1205")
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 p-8">
      <ThemeFonts />
      <header className="flex flex-col gap-2">
        <h1 id="proof-h1" className="text-h1">{THEME_NAME}</h1>
        <p id="proof-body">Every component of the catalog, installed from this theme's registry and read through its tokens.</p>
        <Icon id="proof-icon" icon={\`\${ICON_PREFIX}:check\`} width={24} height={24} />
      </header>

      <Section title="Actions">
        <Button id="proof-button-primary">Primary</Button>
        <Button id="proof-button-secondary" variant="secondary">Secondary</Button>
        <Button id="proof-button-ghost" variant="ghost">Ghost</Button>
        <Button id="proof-button-destructive" variant="destructive">Delete</Button>
        <Button id="proof-button-disabled" disabled>Disabled</Button>
        <Toggle id="proof-chip-filter" pressed={filter} onPressedChange={setFilter}>Filter</Toggle>
        <Dialog>
          <DialogTrigger id="proof-dialog-trigger" render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
          <DialogContent id="proof-dialog">
            <DialogHeader>
              <DialogTitle>Dialog</DialogTitle>
              <DialogDescription>An overlay on the theme's popover surface.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <DialogClose render={<Button />}>Close</DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <DropdownMenu>
          <DropdownMenuTrigger id="proof-dropdown-menu-trigger" render={<Button variant="outline" />}>Theme actions</DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Theme</DropdownMenuLabel>
              <DropdownMenuItem>Duplicate<DropdownMenuShortcut>Ctrl D</DropdownMenuShortcut></DropdownMenuItem>
              <DropdownMenuItem>Export bundle</DropdownMenuItem>
              <DropdownMenuItem disabled>Publish</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuCheckboxItem defaultChecked>Show states rows</DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem>Show role keys</DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">Delete theme</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Section>

      <Section title="Forms">
        <div className="flex w-72 flex-col gap-2">
          <Label htmlFor="proof-input">Email</Label>
          <Input id="proof-input" placeholder="you@example.com" />
        </div>
        <div className="flex w-72 flex-col gap-2">
          <Label htmlFor="proof-input-disabled">Disabled</Label>
          <Input id="proof-input-disabled" disabled placeholder="Not editable" />
        </div>
        <Field className="w-72">
          <FieldLabel htmlFor="proof-field-input">Name</FieldLabel>
          <Input id="proof-field-input" placeholder="Ada Lovelace" />
          <FieldDescription>Helper text under the field.</FieldDescription>
        </Field>
        <Textarea className="w-72" placeholder="A longer note" />
        <Select defaultValue="light">
          <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="light">Light</SelectItem>
            <SelectItem value="dark">Dark</SelectItem>
          </SelectContent>
        </Select>
        {/* Base UI gives an id prop to the hidden native input; the proof id goes on the visible root through render. */}
        <label className="flex items-center gap-2 text-sm"><Checkbox render={<span id="proof-checkbox" />} /> Remember me</label>
        <RadioGroup defaultValue="b" className="w-auto">
          <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="a" render={<span id="proof-radio" />} /> Option A</label>
          <label className="flex items-center gap-2 text-sm"><RadioGroupItem value="b" /> Option B</label>
        </RadioGroup>
        <label className="flex items-center gap-2 text-sm"><Switch defaultChecked /> Notifications</label>
        <div id="proof-slider" className="flex w-60 items-center"><Slider defaultValue={[40]} /></div>
      </Section>

      <Section title="Status">
        <Badge>Badge</Badge>
        <Badge variant="secondary">Secondary</Badge>
        <Badge variant="destructive">Error</Badge>
        <Alert className="max-w-md">
          <AlertTitle>Heads up</AlertTitle>
          <AlertDescription>Alerts read the card surface and the status roles.</AlertDescription>
        </Alert>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<Button variant="secondary" />}>Hover for a tooltip</TooltipTrigger>
            <TooltipContent>Tooltip text</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <div id="proof-progress" className="flex w-72 flex-col gap-4">
          <Progress value={64}>
            <ProgressLabel>Exporting theme</ProgressLabel>
            <ProgressValue />
          </Progress>
          <Progress value={100}>
            <ProgressLabel>Contrast check</ProgressLabel>
            <ProgressValue />
          </Progress>
        </div>
      </Section>

      <Section title="Surfaces">
        <Card id="proof-card" className="w-72">
          <CardHeader><CardTitle>Card</CardTitle><CardDescription>The resting surface.</CardDescription></CardHeader>
          <CardContent>Body copy inside a card.</CardContent>
        </Card>
        <Card id="proof-card-elevated" variant="elevated" className="w-72">
          <CardHeader><CardTitle>Elevated card</CardTitle><CardDescription>The emphasis variant.</CardDescription></CardHeader>
          <CardContent>Featured content.</CardContent>
        </Card>
        <div className="flex w-72 flex-col">
          <Item id="proof-list-item" render={<button type="button" />}>
            <ItemContent><ItemTitle>List item</ItemTitle><ItemDescription>Hover it, press it.</ItemDescription></ItemContent>
          </Item>
          <Item>
            <ItemContent><ItemTitle>Second item</ItemTitle><ItemDescription>A divider sits between items.</ItemDescription></ItemContent>
          </Item>
        </div>
        <Separator id="proof-separator" className="max-w-72" />
        <div className="flex h-6 items-center gap-3 text-sm">
          <span>Tokens</span>
          <Separator id="proof-separator-vertical" orientation="vertical" />
          <span>Variants</span>
        </div>
      </Section>

      <Section title="Navigation">
        <Guard name="tabs">
          <div className="flex flex-col gap-6">
            <Tabs id="proof-tabs" defaultValue="tokens" className="w-96 max-w-full">
              <TabsList>
                <TabsTrigger value="tokens">Tokens</TabsTrigger>
                <TabsTrigger value="variants">Variants</TabsTrigger>
                <TabsTrigger value="rules">Rules</TabsTrigger>
              </TabsList>
              <TabsContent value="tokens" className="text-muted-foreground">Colours, radius, spacing and type: the values every component reads.</TabsContent>
              <TabsContent value="variants" className="text-muted-foreground">How each family behaves on hover, press, focus and when disabled.</TabsContent>
              <TabsContent value="rules" className="text-muted-foreground">What the code cannot enforce, written down for the next person.</TabsContent>
            </Tabs>
            <Tabs id="proof-tabs-line" defaultValue="light">
              <TabsList variant="line">
                <TabsTrigger value="light">Light</TabsTrigger>
                <TabsTrigger value="dark">Dark</TabsTrigger>
                <TabsTrigger value="both" disabled>Both</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </Guard>
        <Guard name="list">
          <ItemGroup id="proof-list" className="w-96 max-w-full">
            {PEOPLE.map((p) => (
              <Item key={p.name} size="sm" role="listitem">
                <ItemMedia><Avatar><AvatarFallback>{p.initials}</AvatarFallback></Avatar></ItemMedia>
                <ItemContent><ItemTitle>{p.name}</ItemTitle><ItemDescription>{p.role}</ItemDescription></ItemContent>
                <ItemActions><Button size="sm" variant="outline">{p.action}</Button></ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </Guard>
      </Section>

      <Section title="Data">
        <Guard name="table">
          <div className="w-[32rem] max-w-full">
            <Table id="proof-table">
              <TableCaption>Themes in the library, this week.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Theme</TableHead>
                  <TableHead>Modes</TableHead>
                  <TableHead>Contrast</TableHead>
                  <TableHead className="text-right">Exports</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {THEMES.map((r) => (
                  <TableRow key={r.theme} data-state={r.selected ? "selected" : undefined}>
                    <TableCell className="font-medium">{r.theme}</TableCell>
                    <TableCell>{r.modes}</TableCell>
                    <TableCell>{r.contrast}</TableCell>
                    <TableCell className="text-right tabular-nums">{r.exports}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={3}>Total</TableCell>
                  <TableCell className="text-right tabular-nums">{THEMES.reduce((n, r) => n + r.exports, 0)}</TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>
        </Guard>
        <Guard name="chart">
          <div id="proof-chart" className="flex w-[28rem] max-w-full flex-col gap-3">
            <ChartContainer config={FORMATS} className="aspect-auto h-56 w-full">
              <RechartsBarChart data={EXPORTS} accessibilityLayer margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip content={<ChartTooltipContent />} isAnimationActive={false} />
                {SERIES.map((key, i) => (
                  <Bar key={key} dataKey={key} stackId="exports" fill={SERIES_FILL[i]} isAnimationActive={false} />
                ))}
              </RechartsBarChart>
            </ChartContainer>
            <ul className="flex flex-wrap items-center justify-center gap-4 text-xs" aria-label="Series">
              {SERIES.map((key, i) => (
                <li key={key} className="flex items-center gap-1.5">
                  <span className={\`size-2 shrink-0 rounded-xs \${SERIES_SWATCH[i]}\`} aria-hidden="true" />
                  {FORMATS[key].label}
                </li>
              ))}
            </ul>
          </div>
        </Guard>
        <Guard name="avatar">
          <div id="proof-avatar" className="flex items-center gap-4">
            <Avatar size="lg"><AvatarFallback>AL</AvatarFallback></Avatar>
            <Avatar><AvatarFallback>RK</AvatarFallback><AvatarBadge /></Avatar>
            <Avatar size="sm"><AvatarFallback>MO</AvatarFallback></Avatar>
            <AvatarGroup>
              {["JB", "TN", "SV"].map((who) => <Avatar key={who}><AvatarFallback>{who}</AvatarFallback></Avatar>)}
              <AvatarGroupCount>+4</AvatarGroupCount>
            </AvatarGroup>
          </div>
        </Guard>
      </Section>

      <Section title="Content">
        <Guard name="blockquote">
          <Blockquote id="proof-blockquote" className="max-w-xl">
            A theme is a set of decisions, written down once, that every component reads the same way.
            <BlockquoteCaption>From the theme's DESIGN.md</BlockquoteCaption>
          </Blockquote>
        </Guard>
      </Section>

      <Section title="shadcn core: actions and forms">
        <Guard name="button-group">
          <ButtonGroup id="proof-button-group" aria-label="Theme file">
            <Button variant="outline">Duplicate</Button>
            <Button variant="outline">Export</Button>
            <ButtonGroupSeparator />
            <ButtonGroupText>v1</ButtonGroupText>
          </ButtonGroup>
        </Guard>
        <Guard name="toggle-group">
          <ToggleGroup id="proof-toggle-group" defaultValue={["center"]} aria-label="Alignment">
            <ToggleGroupItem value="left">Left</ToggleGroupItem>
            <ToggleGroupItem value="center">Center</ToggleGroupItem>
            <ToggleGroupItem value="right">Right</ToggleGroupItem>
          </ToggleGroup>
        </Guard>
        <Guard name="input-group">
          <InputGroup id="proof-input-group" className="w-72">
            <InputGroupAddon><InputGroupText>@</InputGroupText></InputGroupAddon>
            <InputGroupInput placeholder="handle" aria-label="Handle" />
            <InputGroupAddon align="inline-end"><InputGroupText>12 results</InputGroupText></InputGroupAddon>
          </InputGroup>
        </Guard>
        <Guard name="input-otp">
          <div id="proof-input-otp">
            <InputOTP maxLength={6} value={code} onChange={setCode} aria-label="One-time code">
              <InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup>
            </InputOTP>
          </div>
        </Guard>
        <Guard name="native-select">
          <NativeSelect id="proof-native-select" defaultValue="weekly" aria-label="Digest">
            <NativeSelectOption value="daily">Daily</NativeSelectOption>
            <NativeSelectOption value="weekly">Weekly</NativeSelectOption>
            <NativeSelectOption value="never">Never</NativeSelectOption>
          </NativeSelect>
        </Guard>
        <Guard name="combobox">
          <Combobox items={FRUIT} defaultValue="Pear">
            <ComboboxInput id="proof-combobox" placeholder="Pick a fruit" aria-label="Fruit" />
            <ComboboxContent>
              <ComboboxEmpty>No fruit matches.</ComboboxEmpty>
              <ComboboxList>{(item: string) => <ComboboxItem key={item} value={item}>{item}</ComboboxItem>}</ComboboxList>
            </ComboboxContent>
          </Combobox>
        </Guard>
        <Guard name="calendar">
          <div id="proof-calendar">
            <Calendar mode="single" defaultMonth={new Date(2026, 9, 1)} selected={day} onSelect={setDay} className="rounded-lg border" />
          </div>
        </Guard>
        <Guard name="questionnaire">
          <div id="proof-questionnaire" className="w-96 max-w-full">
            <Questionnaire defaultItem="export" items={QUESTIONS} shortcuts="numbers" onSubmit={(e) => e.preventDefault()}>
              <QuestionnaireProgress />
              <QuestionnaireItem name="export" required>
                <QuestionnaireTitle>Where does this theme go first?</QuestionnaireTitle>
                <QuestionnaireDescription>Pick one; you can export again later.</QuestionnaireDescription>
                <QuestionnaireChoices>
                  <QuestionnaireChoice value="registry">A shadcn registry</QuestionnaireChoice>
                  <QuestionnaireChoice value="tailwind">Tailwind CSS variables</QuestionnaireChoice>
                  <QuestionnaireChoice value="designmd">DESIGN.md for an agent</QuestionnaireChoice>
                </QuestionnaireChoices>
              </QuestionnaireItem>
              <QuestionnaireItem name="modes" multiple>
                <QuestionnaireTitle>Which modes does it ship?</QuestionnaireTitle>
                <QuestionnaireChoices>
                  <QuestionnaireChoice value="light">Light</QuestionnaireChoice>
                  <QuestionnaireChoice value="dark">Dark</QuestionnaireChoice>
                </QuestionnaireChoices>
              </QuestionnaireItem>
              <QuestionnaireActions>
                <QuestionnairePrevious />
                <QuestionnaireNext />
                <QuestionnaireSubmit>Save</QuestionnaireSubmit>
              </QuestionnaireActions>
            </Questionnaire>
          </div>
        </Guard>
        <Guard name="attachment">
          <div id="proof-attachment" className="flex w-80 flex-col gap-3">
            <Attachment state="uploading" className="w-full">
              <AttachmentMedia><Spinner /></AttachmentMedia>
              <AttachmentContent><AttachmentTitle>velvet-design.zip</AttachmentTitle><AttachmentDescription>Uploading · 64%</AttachmentDescription></AttachmentContent>
              <AttachmentActions><AttachmentAction aria-label="Cancel upload">×</AttachmentAction></AttachmentActions>
            </Attachment>
            <Attachment className="w-full">
              <AttachmentContent><AttachmentTitle>bundle.foundry.json</AttachmentTitle><AttachmentDescription>JSON · 14 KB</AttachmentDescription></AttachmentContent>
            </Attachment>
          </div>
        </Guard>
      </Section>

      <Section title="shadcn core: status, text and surfaces">
        <Guard name="spinner"><Spinner id="proof-spinner" /></Guard>
        <Guard name="skeleton">
          <div id="proof-skeleton" className="flex w-64 flex-col gap-2"><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>
        </Guard>
        <Guard name="empty">
          <Empty id="proof-empty" className="w-72 border">
            <EmptyHeader><EmptyTitle>No themes yet</EmptyTitle><EmptyDescription>Import a DESIGN.md or start from a preset.</EmptyDescription></EmptyHeader>
            <EmptyContent><Button>New theme</Button></EmptyContent>
          </Empty>
        </Guard>
        <Guard name="kbd"><KbdGroup id="proof-kbd"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup></Guard>
        <Guard name="direction">
          <DirectionProvider direction="rtl">
            <div id="proof-direction" dir="rtl" className="text-sm">النص يقرأ من اليمين إلى اليسار.</div>
          </DirectionProvider>
        </Guard>
        <Guard name="accordion">
          <Accordion id="proof-accordion" defaultValue={["tokens"]} className="w-96 max-w-full">
            <AccordionItem value="tokens"><AccordionTrigger>What is a token?</AccordionTrigger><AccordionContent>One named value that every component reads.</AccordionContent></AccordionItem>
            <AccordionItem value="variants"><AccordionTrigger>What is a variant?</AccordionTrigger><AccordionContent>How a family behaves in each state.</AccordionContent></AccordionItem>
          </Accordion>
        </Guard>
        <Guard name="collapsible">
          <Collapsible id="proof-collapsible" defaultOpen className="flex w-64 flex-col gap-2">
            <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>3 custom tokens</CollapsibleTrigger>
            <CollapsibleContent className="flex flex-col gap-1 text-sm"><code>--brand-glow</code><code>--panel-gap</code><code>--hero-size</code></CollapsibleContent>
          </Collapsible>
        </Guard>
        <Guard name="aspect-ratio">
          <div className="w-64"><AspectRatio id="proof-aspect-ratio" ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-muted text-sm">16 : 9</AspectRatio></div>
        </Guard>
        <Guard name="scroll-area">
          <ScrollArea id="proof-scroll-area" className="h-40 w-56 rounded-md border">
            <ul className="flex flex-col gap-2 p-3 text-sm">{TOKEN_KEYS.map((t) => <li key={t}><code>{t}</code></li>)}</ul>
          </ScrollArea>
        </Guard>
        <Guard name="resizable">
          <div id="proof-resizable" className="h-40 w-96 max-w-full">
            <ResizablePanelGroup orientation="horizontal" className="rounded-lg border">
              <ResizablePanel defaultSize="40%"><div className="flex h-full items-center justify-center p-4 text-sm">Controls</div></ResizablePanel>
              <ResizableHandle withHandle />
              <ResizablePanel defaultSize="60%"><div className="flex h-full items-center justify-center p-4 text-sm">Preview</div></ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </Guard>
        <Guard name="carousel">
          <div id="proof-carousel" className="px-12">
            <Carousel className="w-64">
              <CarouselContent>
                {["Neutral", "RawBlock", "VoiceBox"].map((name) => (
                  <CarouselItem key={name}><Card><CardContent className="flex aspect-[3/2] items-center justify-center text-lg font-semibold">{name}</CardContent></Card></CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        </Guard>
        <Guard name="message">
          <div id="proof-message" className="flex w-96 max-w-full flex-col gap-4">
            <Message align="end">
              <MessageAvatar><Avatar><AvatarFallback>ME</AvatarFallback></Avatar></MessageAvatar>
              <MessageContent><Bubble><BubbleContent>Swap the accent for the brand red.</BubbleContent></Bubble><MessageFooter>Delivered</MessageFooter></MessageContent>
            </Message>
            <Message>
              <MessageAvatar><Avatar><AvatarFallback>AI</AvatarFallback></Avatar></MessageAvatar>
              <MessageContent><Bubble variant="muted"><BubbleContent>Done: every component that reads Accent follows.</BubbleContent></Bubble></MessageContent>
            </Message>
          </div>
        </Guard>
        <Guard name="bubble">
          <div id="proof-bubble" className="flex w-96 max-w-full flex-col gap-6">
            <BubbleGroup>
              <Bubble variant="muted"><BubbleContent>An unset mode stays out of the export.</BubbleContent></Bubble>
              <Bubble variant="muted"><BubbleContent>Design dark first.</BubbleContent><BubbleReactions aria-label="Reaction: thumbs up"><span>+1</span></BubbleReactions></Bubble>
            </BubbleGroup>
            <div className="flex flex-wrap gap-2">
              <Bubble variant="secondary"><BubbleContent>Secondary</BubbleContent></Bubble>
              <Bubble variant="tinted"><BubbleContent>Tinted</BubbleContent></Bubble>
              <Bubble variant="outline"><BubbleContent>Outline</BubbleContent></Bubble>
              <Bubble variant="destructive"><BubbleContent>Destructive</BubbleContent></Bubble>
            </div>
          </div>
        </Guard>
        <Guard name="marker">
          <div id="proof-marker" className="flex w-96 max-w-full flex-col gap-4">
            <Marker><MarkerContent>Switched to RawBlock</MarkerContent></Marker>
            <Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>
          </div>
        </Guard>
        <Guard name="message-scroller">
          <div id="proof-message-scroller" className="h-56 w-96 max-w-full rounded-lg border">
            <MessageScrollerProvider>
              <MessageScroller>
                <MessageScrollerViewport>
                  <MessageScrollerContent className="gap-4 p-4">
                    {THREAD.map((m, i) => (
                      <MessageScrollerItem key={i}>
                        <Message align={m.me ? "end" : "start"}><MessageContent><Bubble variant={m.me ? "default" : "muted"}><BubbleContent>{m.text}</BubbleContent></Bubble></MessageContent></Message>
                      </MessageScrollerItem>
                    ))}
                  </MessageScrollerContent>
                </MessageScrollerViewport>
                <MessageScrollerButton />
              </MessageScroller>
            </MessageScrollerProvider>
          </div>
        </Guard>
      </Section>

      <Section title="shadcn core: navigation">
        <Guard name="breadcrumb">
          <Breadcrumb id="proof-breadcrumb">
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink href="#">Library</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>Neutral</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </Guard>
        <Guard name="pagination">
          <Pagination id="proof-pagination" className="w-auto">
            <PaginationContent>
              <PaginationItem><PaginationPrevious href="#" /></PaginationItem>
              <PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
              <PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem>
              <PaginationItem><PaginationEllipsis /></PaginationItem>
              <PaginationItem><PaginationNext href="#" /></PaginationItem>
            </PaginationContent>
          </Pagination>
        </Guard>
        <Guard name="navigation-menu">
          <NavigationMenu id="proof-navigation-menu">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Themes</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-64 gap-1">
                    {["Neutral", "RawBlock", "VoiceBox"].map((name) => <li key={name}><NavigationMenuLink href="#">{name}</NavigationMenuLink></li>)}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem><NavigationMenuLink href="#">Docs</NavigationMenuLink></NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </Guard>
        <Guard name="menubar">
          <Menubar id="proof-menubar" className="w-fit">
            <MenubarMenu>
              <MenubarTrigger>File</MenubarTrigger>
              <MenubarContent>
                <MenubarGroup>
                  <MenubarItem>New theme <MenubarShortcut>Ctrl N</MenubarShortcut></MenubarItem>
                  <MenubarItem disabled>Publish</MenubarItem>
                </MenubarGroup>
                <MenubarSeparator />
                <MenubarCheckboxItem defaultChecked>Show states rows</MenubarCheckboxItem>
              </MenubarContent>
            </MenubarMenu>
            <MenubarMenu>
              <MenubarTrigger>View</MenubarTrigger>
              <MenubarContent><MenubarItem>Zoom in</MenubarItem></MenubarContent>
            </MenubarMenu>
          </Menubar>
        </Guard>
        <Guard name="sidebar">
          <div id="proof-sidebar" className="h-72 w-[36rem] max-w-full overflow-hidden rounded-lg border">
            <SidebarProvider className="h-full min-h-0">
              <Sidebar collapsible="none" className="h-full border-r">
                <SidebarHeader><span className="px-2 text-sm font-semibold">Northwind</span></SidebarHeader>
                <SidebarContent>
                  <SidebarGroup>
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                    <SidebarGroupContent>
                      <SidebarMenu>
                        {RAIL.map((name, i) => (
                          <SidebarMenuItem key={name}>
                            <SidebarMenuButton isActive={i === 0}><span>{name}</span></SidebarMenuButton>
                            {name === "Traffic" && <SidebarMenuBadge>4</SidebarMenuBadge>}
                          </SidebarMenuItem>
                        ))}
                      </SidebarMenu>
                    </SidebarGroupContent>
                  </SidebarGroup>
                </SidebarContent>
                <SidebarFooter><span className="px-2 text-xs">Free plan</span></SidebarFooter>
              </Sidebar>
              <SidebarInset className="min-w-0">
                <header className="flex h-12 items-center gap-2 border-b px-3"><SidebarTrigger /><span className="text-sm font-medium">Overview</span></header>
              </SidebarInset>
            </SidebarProvider>
          </div>
        </Guard>
      </Section>

      <Section title="shadcn core: overlays">
        <Guard name="popover">
          <Popover>
            <PopoverTrigger id="proof-popover-trigger" render={<Button variant="outline" />}>Share theme</PopoverTrigger>
            <PopoverContent>
              <PopoverHeader><PopoverTitle>Share Neutral</PopoverTitle><PopoverDescription>Anyone with the link can open a copy.</PopoverDescription></PopoverHeader>
            </PopoverContent>
          </Popover>
        </Guard>
        <Guard name="hover-card">
          <HoverCard>
            <HoverCardTrigger id="proof-hover-card-trigger" href="#" className="text-sm font-medium underline underline-offset-4">@neutral</HoverCardTrigger>
            <HoverCardContent>shadcn's defaults: light and dark, the ring focus, a soft shadow.</HoverCardContent>
          </HoverCard>
        </Guard>
        <Guard name="alert-dialog">
          <AlertDialog>
            <AlertDialogTrigger id="proof-alert-dialog-trigger" render={<Button variant="destructive" />}>Delete theme</AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Delete Neutral copy?</AlertDialogTitle><AlertDialogDescription>It leaves your library.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive">Delete</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Guard>
        <Guard name="sheet">
          <Sheet>
            <SheetTrigger id="proof-sheet-trigger" render={<Button variant="outline" />}>Edit details</SheetTrigger>
            <SheetContent>
              <SheetHeader><SheetTitle>Theme details</SheetTitle><SheetDescription>The name heads the exported DESIGN.md.</SheetDescription></SheetHeader>
              <SheetFooter><SheetClose render={<Button />}>Save</SheetClose></SheetFooter>
            </SheetContent>
          </Sheet>
        </Guard>
        <Guard name="drawer">
          <Drawer>
            <DrawerTrigger id="proof-drawer-trigger" render={<Button variant="outline" />}>Export options</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader><DrawerTitle>Export</DrawerTitle><DrawerDescription>Writes design/ next to your project.</DrawerDescription></DrawerHeader>
              <DrawerFooter><DrawerClose render={<Button />}>Export bundle</DrawerClose></DrawerFooter>
            </DrawerContent>
          </Drawer>
        </Guard>
        <Guard name="context-menu">
          <ContextMenu>
            <ContextMenuTrigger id="proof-context-menu" className="flex h-24 w-64 items-center justify-center rounded-xl border border-dashed text-sm">Right-click here</ContextMenuTrigger>
            <ContextMenuContent className="w-52">
              <ContextMenuGroup>
                <ContextMenuLabel>Theme</ContextMenuLabel>
                <ContextMenuItem>Duplicate<ContextMenuShortcut>Ctrl D</ContextMenuShortcut></ContextMenuItem>
              </ContextMenuGroup>
              <ContextMenuSeparator />
              <ContextMenuCheckboxItem defaultChecked>Show states rows</ContextMenuCheckboxItem>
            </ContextMenuContent>
          </ContextMenu>
        </Guard>
        <Guard name="command">
          <div className="flex flex-col gap-3">
            <Command id="proof-command" className="w-80 rounded-lg border">
              <CommandInput placeholder="Type a command or search" />
              <CommandList>
                <CommandEmpty>No results.</CommandEmpty>
                <CommandGroup heading="Themes">
                  <CommandItem>Switch to RawBlock</CommandItem>
                  <CommandItem>Export bundle<CommandShortcut>Ctrl E</CommandShortcut></CommandItem>
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Settings"><CommandItem>Preferences</CommandItem></CommandGroup>
              </CommandList>
            </Command>
            <Button id="proof-command-dialog-trigger" variant="outline" onClick={() => setPalette(true)}>Open the command palette</Button>
            <CommandDialog open={palette} onOpenChange={setPalette}>
              <Command><CommandInput placeholder="Type a command" /><CommandList><CommandItem>Export bundle</CommandItem></CommandList></Command>
            </CommandDialog>
          </div>
        </Guard>
        <Guard name="toast">
          <Button id="proof-toast-trigger" variant="outline" onClick={() => toast.add({ title: "Theme exported", description: "design/ holds the registry.", type: "success" })}>Show a toast</Button>
          <Toaster />
        </Guard>
        <Guard name="sonner">
          <Button id="proof-sonner-trigger" variant="outline" onClick={() => sonnerToast("Theme saved", { description: "Saved to your library." })}>Show a Sonner toast</Button>
          <SonnerToaster />
        </Guard>
      </Section>

      <Section title="Origin UI">
        <Guard name="meter">
          <Meter value={62} className="w-64">
            <div className="flex items-center justify-between gap-2"><MeterLabel>Storage</MeterLabel><MeterValue /></div>
            <MeterTrack><MeterIndicator /></MeterTrack>
          </Meter>
        </Guard>
        <Guard name="origin-kbd"><OriginKbdGroup><OriginKbd>Ctrl</OriginKbd><OriginKbd>K</OriginKbd></OriginKbdGroup></Guard>
        <Guard name="origin-breadcrumb">
          <OriginBreadcrumb>
            <OriginBreadcrumbList>
              <OriginBreadcrumbItem><OriginBreadcrumbLink href="#">Library</OriginBreadcrumbLink></OriginBreadcrumbItem>
              <OriginBreadcrumbSeparator />
              <OriginBreadcrumbItem><OriginBreadcrumbPage>Theme</OriginBreadcrumbPage></OriginBreadcrumbItem>
            </OriginBreadcrumbList>
          </OriginBreadcrumb>
        </Guard>
        <Guard name="origin-empty">
          <OriginEmpty className="w-72">
            <OriginEmptyHeader><OriginEmptyTitle>Nothing here yet</OriginEmptyTitle><OriginEmptyDescription>An empty state.</OriginEmptyDescription></OriginEmptyHeader>
          </OriginEmpty>
        </Guard>
      </Section>

${originProofSection()}

      <Section title="Kibo UI">
        <Guard name="status"><Status status="online"><StatusIndicator /><StatusLabel /></Status></Guard>
        <Guard name="announcement"><Announcement><AnnouncementTag>New</AnnouncementTag><AnnouncementTitle>Registries follow the theme</AnnouncementTitle></Announcement></Guard>
        <Guard name="kibo-spinner"><KiboSpinner /></Guard>
        <Guard name="avatar-stack">
          <AvatarStack size={32}>
            {["AB", "CD", "EF"].map((who) => <span key={who} className="flex size-full items-center justify-center bg-muted text-xs">{who}</span>)}
          </AvatarStack>
        </Guard>
      </Section>

      <Section title="Kibo UI: the whole set">
        <Guard name="banner"><div id="proof-kibo-banner" className="w-96 max-w-full"><Banner inset><BannerIcon icon="bell" /><BannerTitle>Registries follow the theme.</BannerTitle><BannerAction>See the set</BannerAction><BannerClose /></Banner></div></Guard>
        <Guard name="kibo-calendar">
          <div id="proof-kibo-calendar" className="w-[28rem] max-w-full rounded-lg border">
            <CalendarProvider>
              <CalendarDate><CalendarDatePicker><CalendarMonthPicker /><CalendarYearPicker start={KIBO_YEAR - 1} end={KIBO_YEAR + 1} /></CalendarDatePicker><CalendarDatePagination /></CalendarDate>
              <CalendarHeader />
              <CalendarBody features={KIBO_CAL}>{({ feature }) => <CalendarItem feature={feature} key={feature.id} />}</CalendarBody>
            </CalendarProvider>
          </div>
        </Guard>
        <Guard name="choicebox">
          <Choicebox id="proof-kibo-choicebox" className="w-72" defaultValue="a">
            {["a", "b"].map((v) => (
              <ChoiceboxItem id={"proof-choice-" + v} key={v} value={v}>
                <ChoiceboxItemHeader><ChoiceboxItemTitle>{v === "a" ? "Preview" : "Export"}</ChoiceboxItemTitle><ChoiceboxItemDescription>One of two.</ChoiceboxItemDescription></ChoiceboxItemHeader>
                <ChoiceboxIndicator />
              </ChoiceboxItem>
            ))}
          </Choicebox>
        </Guard>
        <Guard name="code-block">
          <CodeBlock id="proof-kibo-code-block" className="w-96 max-w-full" data={KIBO_CODE} defaultValue="tsx">
            <CodeBlockHeader><CodeBlockFiles>{(item) => <CodeBlockFilename key={item.language} value={item.language}>{item.filename}</CodeBlockFilename>}</CodeBlockFiles><CodeBlockCopyButton /></CodeBlockHeader>
            <CodeBlockBody>{(item) => <CodeBlockItem key={item.language} value={item.language}><CodeBlockContent language="tsx">{item.code}</CodeBlockContent></CodeBlockItem>}</CodeBlockBody>
          </CodeBlock>
        </Guard>
        <Guard name="color-picker">
          <ColorPicker id="proof-kibo-color-picker" className="w-72 rounded-md border p-4">
            <ColorPickerSelection className="h-24" />
            <div className="flex items-center gap-4"><ColorPickerEyeDropper /><div className="grid w-full gap-1"><ColorPickerHue /><ColorPickerAlpha /></div></div>
            <div className="flex items-center gap-2"><ColorPickerOutput /><ColorPickerFormat /></div>
          </ColorPicker>
        </Guard>
        <Guard name="kibo-combobox">
          <KiboCombobox data={[{ label: "Neutral", value: "neutral" }, { label: "RawBlock", value: "rawblock" }]} type="preset">
            <ComboboxTrigger id="proof-kibo-combobox" />
            <KiboComboboxContent><KiboComboboxInput /><KiboComboboxEmpty /><KiboComboboxList><ComboboxGroup><KiboComboboxItem value="neutral">Neutral</KiboComboboxItem><KiboComboboxItem value="rawblock">RawBlock</KiboComboboxItem></ComboboxGroup></KiboComboboxList></KiboComboboxContent>
          </KiboCombobox>
        </Guard>
        <Guard name="contribution-graph">
          <ContributionGraph id="proof-kibo-contribution-graph" blockSize={10} data={KIBO_ACTIVITY}>
            <ContributionGraphCalendar>{({ activity, dayIndex, weekIndex }) => <ContributionGraphBlock activity={activity} dayIndex={dayIndex} key={weekIndex + "-" + dayIndex} weekIndex={weekIndex} />}</ContributionGraphCalendar>
            <ContributionGraphFooter><ContributionGraphTotalCount /><ContributionGraphLegend /></ContributionGraphFooter>
          </ContributionGraph>
        </Guard>
        <Guard name="credit-card">
          <CreditCard id="proof-kibo-credit-card">
            <CreditCardFlipper>
              <CreditCardFront><CreditCardChip /><CreditCardServiceProvider type="Visa" /><CreditCardName className="absolute bottom-0">A. HOLDER</CreditCardName></CreditCardFront>
              <CreditCardBack><CreditCardMagStripe /><CreditCardNumber className="absolute bottom-0">4242 4242 4242 4242</CreditCardNumber></CreditCardBack>
            </CreditCardFlipper>
          </CreditCard>
        </Guard>
        <Guard name="cursor"><Cursor id="proof-kibo-cursor"><CursorPointer className="text-primary" /><CursorBody><CursorName>@sam</CursorName><CursorMessage>Warmer accent?</CursorMessage></CursorBody></Cursor></Guard>
        <Guard name="deck">
          <Deck id="proof-kibo-deck" className="h-32 w-48">
            <DeckCards>{["Neutral", "RawBlock"].map((n) => <DeckItem key={n}>{n}</DeckItem>)}</DeckCards>
            <DeckEmpty />
          </Deck>
        </Guard>
        <Guard name="dialog-stack">
          <DialogStack>
            <DialogStackTrigger id="proof-kibo-dialog-stack">New theme</DialogStackTrigger>
            <DialogStackOverlay />
            <DialogStackBody aria-label="New theme">
              {["Name it", "Export it"].map((t, i) => (
                <DialogStackContent key={t}>
                  <DialogStackHeader><DialogStackTitle>{t}</DialogStackTitle><DialogStackDescription>Step {i + 1} of 2.</DialogStackDescription></DialogStackHeader>
                  <DialogStackFooter>{i === 0 ? <DialogStackNext /> : <DialogStackPrevious />}</DialogStackFooter>
                </DialogStackContent>
              ))}
            </DialogStackBody>
          </DialogStack>
        </Guard>
        <Guard name="dropzone"><div id="proof-kibo-dropzone" className="w-72"><Dropzone maxFiles={1}><DropzoneEmptyState /><DropzoneContent /></Dropzone></div></Guard>
        <Guard name="editor">
          <div id="proof-kibo-editor" className="w-96 max-w-full">
            <EditorProvider className="h-40 overflow-y-auto rounded-lg border p-4 text-sm" content="<p>Select text for the <strong>bubble</strong> menu.</p>">
              <EditorBubbleMenu><EditorFormatBold hideName /><EditorFormatItalic hideName /></EditorBubbleMenu>
            </EditorProvider>
          </div>
        </Guard>
        <Guard name="gantt">
          <div id="proof-kibo-gantt" className="h-64 w-[40rem] max-w-full overflow-hidden rounded-lg border">
            <GanttProvider className="h-full" range="monthly" zoom={50}>
              <GanttSidebar><GanttSidebarGroup name="Foundry">{KIBO_GANTT.map((f) => <GanttSidebarItem feature={f} key={f.id} />)}</GanttSidebarGroup></GanttSidebar>
              <GanttTimeline>
                <GanttHeader />
                <GanttFeatureList><GanttFeatureListGroup>{KIBO_GANTT.map((f) => <GanttFeatureItem key={f.id} {...f} />)}</GanttFeatureListGroup></GanttFeatureList>
                <GanttToday />
              </GanttTimeline>
            </GanttProvider>
          </div>
        </Guard>
        <KiboMedia />
        <Guard name="kanban">
          <div id="proof-kibo-kanban" className="w-96 max-w-full">
            <KanbanProvider columns={KIBO_STATUSES.slice(0, 2).map((s) => ({ id: s.id, name: s.name }))} data={[{ id: "kb0", name: "Contrast audit", column: KIBO_STATUSES[0].id }, { id: "kb1", name: "Rail pass", column: KIBO_STATUSES[1].id }]}>
              {(column) => (
                <KanbanBoard id={column.id} key={column.id}>
                  <KanbanHeader>{column.name}</KanbanHeader>
                  <KanbanCards id={column.id}>{(card) => <KanbanCard column={card.column} id={card.id} key={card.id} name={card.name} />}</KanbanCards>
                </KanbanBoard>
              )}
            </KanbanProvider>
          </div>
        </Guard>
        <Guard name="list">
          <div id="proof-kibo-list" className="w-96 max-w-full">
            <ListProvider className="flex-row gap-2" onDragEnd={() => undefined}>
              {KIBO_STATUSES.slice(0, 2).map((s, gi) => (
                <ListGroup className="min-w-0 flex-1" id={s.name} key={s.id}>
                  <ListHeader color={s.color} name={s.name} />
                  <ListItems><ListItem id={"li" + gi} index={0} name={gi ? "Rail pass" : "Contrast audit"} parent={s.name} /></ListItems>
                </ListGroup>
              ))}
            </ListProvider>
          </div>
        </Guard>
        <Guard name="marquee">
          <div id="proof-kibo-marquee" className="w-96 max-w-full">
            <Marquee><MarqueeFade side="left" /><MarqueeFade side="right" /><MarqueeContent>{["Neutral", "RawBlock", "VoiceBox"].map((n) => <MarqueeItem className="rounded-md border px-3 py-2 text-sm" key={n}>{n}</MarqueeItem>)}</MarqueeContent></Marquee>
          </div>
        </Guard>
        <Guard name="mini-calendar">
          <MiniCalendar id="proof-kibo-mini-calendar"><MiniCalendarNavigation direction="prev" /><MiniCalendarDays>{(date) => <MiniCalendarDay date={date} key={date.toISOString()} />}</MiniCalendarDays><MiniCalendarNavigation direction="next" /></MiniCalendar>
        </Guard>
        <Guard name="pill">
          <div id="proof-kibo-pill" className="flex flex-wrap gap-2">
            <Pill><PillAvatar fallback="SP" />@sam</Pill>
            <Pill><PillStatus><PillIndicator pulse variant="success" />Live</PillStatus>Export ready</Pill>
            <Pill><PillDelta delta={-3} />Contrast 3%</Pill>
          </div>
        </Guard>
        <Guard name="qr-code"><div id="proof-kibo-qr-code" className="size-28 rounded-md border p-2"><QRCode data="http://localhost/r/registry.json" /></div></Guard>
        <Guard name="rating"><div id="proof-kibo-rating"><Rating defaultValue={3}>{[0, 1, 2, 3, 4].map((i) => <RatingButton key={i} />)}</Rating></div></Guard>
        <Guard name="relative-time">
          <RelativeTime id="proof-kibo-relative-time" className="w-64" time={new Date(Date.UTC(2026, 9, 3, 14, 30))}>
            {[["UTC", "UTC"], ["TYO", "Asia/Tokyo"]].map(([label, zone]) => <RelativeTimeZone key={zone} zone={zone}><RelativeTimeZoneLabel>{label}</RelativeTimeZoneLabel><RelativeTimeZoneDate /><RelativeTimeZoneDisplay /></RelativeTimeZone>)}
          </RelativeTime>
        </Guard>
        <Guard name="sandbox">
          <div id="proof-kibo-sandbox" className="h-48 w-96 max-w-full overflow-hidden rounded-lg border">
            <SandboxProvider files={{ "/App.tsx": "export default function App() { return <h1>Hello</h1> }" }} options={{ autorun: false }} template="react-ts">
              <SandboxLayout><SandboxCodeEditor /></SandboxLayout>
            </SandboxProvider>
          </div>
        </Guard>
        <Guard name="snippet">
          <Snippet id="proof-kibo-snippet" className="w-96 max-w-full" defaultValue="npm">
            <SnippetHeader><SnippetTabsList><SnippetTabsTrigger value="npm">npm</SnippetTabsTrigger></SnippetTabsList><SnippetCopyButton value="npx shadcn add ./design/registry/banner.json" /></SnippetHeader>
            <SnippetTabsContent value="npm">npx shadcn add ./design/registry/banner.json</SnippetTabsContent>
          </Snippet>
        </Guard>
        <Guard name="kibo-table">
          <div id="proof-kibo-table" className="w-96 max-w-full rounded-lg border">
            <TableProvider columns={KIBO_TABLE_COLUMNS} data={KIBO_TABLE_ROWS}>
              <KiboTableHeader>{({ headerGroup }) => <TableHeaderGroup headerGroup={headerGroup} key={headerGroup.id}>{({ header }) => <KiboTableHead header={header} key={header.id} />}</TableHeaderGroup>}</KiboTableHeader>
              <KiboTableBody>{({ row }) => <KiboTableRow key={row.id} row={row}>{({ cell }) => <KiboTableCell cell={cell} key={cell.id} />}</KiboTableRow>}</KiboTableBody>
            </TableProvider>
          </div>
        </Guard>
        <Guard name="tags"><KiboTags /></Guard>
        <Guard name="theme-switcher"><div id="proof-kibo-theme-switcher"><ThemeSwitcher /></div></Guard>
        <Guard name="ticker"><Ticker id="proof-kibo-ticker"><TickerIcon symbol="FDRY" /><TickerSymbol symbol="FDRY" /><TickerPrice price={175.68} /><TickerPriceChange change={2.31} isPercent /></Ticker></Guard>
        <Guard name="tree">
          <div id="proof-kibo-tree" className="w-64 rounded-lg border">
            <TreeProvider defaultExpandedIds={["design"]}>
              <TreeView>
                <TreeNode nodeId="design">
                  <TreeNodeTrigger><TreeExpander hasChildren /><TreeIcon hasChildren /><TreeLabel>design</TreeLabel></TreeNodeTrigger>
                  <TreeNodeContent hasChildren>
                    <TreeNode isLast level={1} nodeId="theme"><TreeNodeTrigger><TreeExpander /><TreeIcon /><TreeLabel>theme.css</TreeLabel></TreeNodeTrigger></TreeNode>
                  </TreeNodeContent>
                </TreeNode>
              </TreeView>
            </TreeProvider>
          </div>
        </Guard>
        <Guard name="video-player">
          <VideoPlayer id="proof-kibo-video-player" className="aspect-video w-80 overflow-hidden rounded-lg border">
            <VideoPlayerContent muted playsInline slot="media" />
            <VideoPlayerControlBar><VideoPlayerPlayButton /><VideoPlayerTimeRange /><VideoPlayerTimeDisplay showDuration /><VideoPlayerMuteButton /></VideoPlayerControlBar>
          </VideoPlayer>
        </Guard>
      </Section>

      <Section title="Tremor">
        <Guard name="bar-chart"><BarChart className="h-56 w-[36rem]" data={VISITS} index="month" categories={CHANNELS} showLegend={false} /></Guard>
        <Guard name="donut-chart"><DonutChart className="h-40 w-40" data={SHARE} category="name" value="visits" /></Guard>
        <Guard name="bar-list"><BarList className="w-72" data={PAGES} /></Guard>
        <Guard name="tracker"><Tracker className="w-72" data={UPTIME} /></Guard>
      </Section>

      <Section title="Tremor: the whole set">
        <Guard name="area-chart"><div id="proof-tremor-area-chart" className="w-[36rem] max-w-full"><AreaChart className="h-56" data={VISITS} index="month" categories={CHANNELS} /></div></Guard>
        <Guard name="line-chart"><div id="proof-tremor-line-chart" className="w-[36rem] max-w-full"><LineChart className="h-56" data={VISITS} index="month" categories={CHANNELS} /></div></Guard>
        <Guard name="combo-chart">
          <div id="proof-tremor-combo-chart" className="w-[36rem] max-w-full">
            <ComboChart className="h-56" data={VISITS} index="month" barSeries={{ categories: ["Direct", "Search", "Social"] }} lineSeries={{ categories: ["Referral", "Email"], colors: ["chart-4", "chart-5"], showYAxis: false }} />
          </div>
        </Guard>
        <Guard name="spark-chart">
          <div id="proof-tremor-spark-chart" className="flex flex-col gap-2">
            <SparkAreaChart className="h-8 w-40" data={VISITS} index="month" categories={["Direct"]} />
            <SparkLineChart className="h-8 w-40" data={VISITS} index="month" categories={["Search"]} colors={["chart-2"]} />
            <SparkBarChart className="h-8 w-40" data={VISITS} index="month" categories={["Social"]} colors={["chart-3"]} />
          </div>
        </Guard>
        <Guard name="category-bar"><div id="proof-tremor-category-bar" className="w-72"><CategoryBar values={[40, 30, 20, 10]} marker={{ value: 68, tooltip: "68%" }} /></div></Guard>
        <Guard name="progress-bar"><div id="proof-tremor-progress-bar" className="flex w-72 flex-col gap-2"><ProgressBar value={62} label="62%" /><ProgressBar value={88} variant="success" label="88%" /><ProgressBar value={18} variant="error" label="18%" /></div></Guard>
        <Guard name="progress-circle"><div id="proof-tremor-progress-circle" className="flex gap-3"><ProgressCircle value={72} radius={28}><span className="text-xs font-medium">72%</span></ProgressCircle><ProgressCircle value={35} variant="warning" radius={28} /></div></Guard>
        <Guard name="callout"><div id="proof-tremor-callout" className="w-80"><Callout title="Contrast check passed" variant="success" icon="circle-check">Every text pair meets AA.</Callout></div></Guard>
        <Guard name="tremor-calendar"><TremorCalendarSpecimen /></Guard>
        <Guard name="date-picker">
          <div id="proof-tremor-date-picker" className="flex flex-col gap-2">
            <DatePicker defaultValue={tremorDay(0)} className="w-60" aria-label="Release date" />
            <DateRangePicker defaultValue={{ from: tremorDay(-6), to: tremorDay(0) }} className="w-72" aria-label="Report range" />
          </div>
        </Guard>
        <Guard name="radio-card-group">
          <div id="proof-tremor-radio-card-group" className="w-72">
            <RadioCardGroup defaultValue="registry" aria-label="Export">
              {[["css", "theme.css"], ["registry", "Registry"]].map(([value, label]) => (
                <RadioCardItem key={value} value={value}><span className="flex items-center gap-3"><RadioCardIndicator /><span className="text-sm font-medium">{label}</span></span></RadioCardItem>
              ))}
            </RadioCardGroup>
          </div>
        </Guard>
        <Guard name="tab-navigation">
          <div id="proof-tremor-tab-navigation" className="w-96 max-w-full">
            <TabNavigation>
              <TabNavigationLink href="#" active onClick={(e) => e.preventDefault()}>Overview</TabNavigationLink>
              <TabNavigationLink href="#" onClick={(e) => e.preventDefault()}>Tokens</TabNavigationLink>
              <TabNavigationLink href="#" disabled>History</TabNavigationLink>
            </TabNavigation>
          </div>
        </Guard>
        <Guard name="tremor-accordion">
          <div id="proof-tremor-accordion" className="w-80">
            <TremorAccordion defaultValue={["tokens"]}>
              <TremorAccordionItem value="tokens"><TremorAccordionTrigger>What is a token?</TremorAccordionTrigger><TremorAccordionContent>A named value the theme sets.</TremorAccordionContent></TremorAccordionItem>
              <TremorAccordionItem value="modes"><TremorAccordionTrigger>Can light and dark differ?</TremorAccordionTrigger><TremorAccordionContent>Yes.</TremorAccordionContent></TremorAccordionItem>
            </TremorAccordion>
          </div>
        </Guard>
        <Guard name="tremor-badge"><div id="proof-tremor-badge" className="flex gap-2"><TremorBadge>Live</TremorBadge><TremorBadge variant="neutral">Draft</TremorBadge><TremorBadge variant="success">Passing</TremorBadge><TremorBadge variant="warning">Unset</TremorBadge><TremorBadge variant="error">Failing</TremorBadge></div></Guard>
        <Guard name="tremor-button">
          <div id="proof-tremor-button" className="flex flex-wrap gap-2">
            <TremorButton>Export</TremorButton><TremorButton variant="secondary">Preview</TremorButton><TremorButton variant="light">Duplicate</TremorButton><TremorButton variant="ghost">Cancel</TremorButton><TremorButton variant="destructive">Delete</TremorButton>
          </div>
        </Guard>
        <Guard name="tremor-card"><div id="proof-tremor-card" className="w-72"><TremorCard><p className="text-sm text-muted-foreground">Exports this week</p><p className="mt-1 text-2xl font-semibold">214</p></TremorCard></div></Guard>
        <Guard name="tremor-checkbox"><div id="proof-tremor-checkbox" className="flex items-center gap-2"><TremorCheckbox defaultChecked aria-label="Light mode" /><TremorCheckbox aria-label="Dark mode" /><TremorCheckbox checked="indeterminate" aria-label="Every component" /></div></Guard>
        <Guard name="tremor-dialog">
          <div id="proof-tremor-dialog">
            <TremorDialog>
              <TremorDialogTrigger render={<TremorButton variant="secondary" />}>Publish theme</TremorDialogTrigger>
              <TremorDialogContent className="sm:max-w-md">
                <TremorDialogHeader><TremorDialogTitle>Publish the theme?</TremorDialogTitle><TremorDialogDescription>The registry is written to design/.</TremorDialogDescription></TremorDialogHeader>
                <TremorDialogFooter className="mt-6 gap-2"><TremorDialogClose render={<TremorButton variant="secondary" />}>Cancel</TremorDialogClose><TremorDialogClose render={<TremorButton />}>Publish</TremorDialogClose></TremorDialogFooter>
              </TremorDialogContent>
            </TremorDialog>
          </div>
        </Guard>
        <Guard name="divider"><div id="proof-tremor-divider" className="w-72"><Divider>then</Divider></div></Guard>
        <Guard name="tremor-drawer">
          <div id="proof-tremor-drawer">
            <TremorDrawer>
              <TremorDrawerTrigger render={<TremorButton variant="secondary" />}>Open drawer</TremorDrawerTrigger>
              <TremorDrawerContent className="sm:max-w-md">
                <TremorDrawerHeader><TremorDrawerTitle>Theme details</TremorDrawerTitle><TremorDrawerDescription>What the export writes.</TremorDrawerDescription></TremorDrawerHeader>
                <TremorDrawerBody><p className="text-sm">theme.css and the registry.</p></TremorDrawerBody>
                <TremorDrawerFooter><TremorDrawerClose render={<TremorButton variant="secondary" />}>Close</TremorDrawerClose></TremorDrawerFooter>
              </TremorDrawerContent>
            </TremorDrawer>
          </div>
        </Guard>
        <Guard name="tremor-dropdown-menu">
          <div id="proof-tremor-dropdown-menu">
            <TremorDropdownMenu>
              <TremorDropdownMenuTrigger render={<TremorButton variant="secondary" />}>Options</TremorDropdownMenuTrigger>
              <TremorDropdownMenuContent align="start"><TremorDropdownMenuLabel>Theme</TremorDropdownMenuLabel><TremorDropdownMenuItem shortcut="⌘D">Duplicate</TremorDropdownMenuItem><TremorDropdownMenuSeparator /><TremorDropdownMenuItem>Export</TremorDropdownMenuItem></TremorDropdownMenuContent>
            </TremorDropdownMenu>
          </div>
        </Guard>
        <Guard name="tremor-input"><div id="proof-tremor-input" className="flex w-64 flex-col gap-2"><TremorInput placeholder="Theme name" aria-label="Theme name" /><TremorInput type="search" placeholder="Search tokens" aria-label="Search tokens" /></div></Guard>
        <Guard name="tremor-label"><div id="proof-tremor-label" className="flex w-64 flex-col gap-1.5"><TremorLabel htmlFor="proof-tremor-label-field">Accent</TremorLabel><TremorInput id="proof-tremor-label-field" defaultValue="primary" /></div></Guard>
        <Guard name="tremor-popover">
          <div id="proof-tremor-popover">
            <TremorPopover>
              <TremorPopoverTrigger render={<TremorButton variant="secondary" />}>Contrast</TremorPopoverTrigger>
              <TremorPopoverContent className="w-64"><p className="font-medium">30 of 30 pairs pass</p></TremorPopoverContent>
            </TremorPopover>
          </div>
        </Guard>
        <Guard name="tremor-radio-group">
          <div id="proof-tremor-radio-group">
            <TremorRadioGroup defaultValue="comfortable" aria-label="Density">
              {["compact", "comfortable"].map((v) => (
                <label key={v} className="flex items-center gap-2 text-sm"><TremorRadioGroupItem value={v} />{v}</label>
              ))}
            </TremorRadioGroup>
          </div>
        </Guard>
        <Guard name="tremor-select">
          <div id="proof-tremor-select" className="w-56">
            <TremorSelect items={TREMOR_ITEMS} defaultValue="neutral">
              <TremorSelectTrigger aria-label="Preset"><TremorSelectValue /></TremorSelectTrigger>
              <TremorSelectContent>{TREMOR_ITEMS.map((i) => <TremorSelectItem key={i.value} value={i.value}>{i.label}</TremorSelectItem>)}</TremorSelectContent>
            </TremorSelect>
          </div>
        </Guard>
        <Guard name="select-native"><div id="proof-tremor-select-native" className="w-56"><SelectNative defaultValue="rawblock" aria-label="Preset">{TREMOR_ITEMS.map((i) => <option key={i.value} value={i.value}>{i.label}</option>)}</SelectNative></div></Guard>
        <Guard name="tremor-slider"><div id="proof-tremor-slider" className="w-64 py-2"><TremorSlider defaultValue={[40]} ariaLabelThumb="Density" /></div></Guard>
        <Guard name="tremor-switch"><div id="proof-tremor-switch" className="flex items-center gap-3"><TremorSwitch defaultChecked aria-label="Sync" /><TremorSwitch size="small" aria-label="Compact" /></div></Guard>
        <Guard name="tremor-table">
          <div id="proof-tremor-table" className="w-96 max-w-full">
            <TremorTableRoot>
              <TremorTable>
                <TremorTableHead><TremorTableRow><TremorTableHeaderCell>Theme</TremorTableHeaderCell><TremorTableHeaderCell className="text-right">Exports</TremorTableHeaderCell></TremorTableRow></TremorTableHead>
                <TremorTableBody>{[["Neutral", 214], ["RawBlock", 128]].map(([t, n]) => <TremorTableRow key={String(t)}><TremorTableCell>{t}</TremorTableCell><TremorTableCell className="text-right">{n}</TremorTableCell></TremorTableRow>)}</TremorTableBody>
              </TremorTable>
            </TremorTableRoot>
          </div>
        </Guard>
        <Guard name="tremor-tabs">
          <div id="proof-tremor-tabs" className="w-80">
            <TremorTabs defaultValue="tokens">
              <TremorTabsList><TremorTabsTrigger value="tokens">Tokens</TremorTabsTrigger><TremorTabsTrigger value="export">Export</TremorTabsTrigger></TremorTabsList>
              <TremorTabsContent value="tokens" className="mt-3 text-sm">Roles, radius and fonts.</TremorTabsContent>
              <TremorTabsContent value="export" className="mt-3 text-sm">The registry.</TremorTabsContent>
            </TremorTabs>
          </div>
        </Guard>
        <Guard name="tremor-textarea"><div id="proof-tremor-textarea" className="w-64"><TremorTextarea placeholder="Notes" aria-label="Notes" rows={3} /></div></Guard>
        <Guard name="tremor-toast"><TremorToastSpecimen /></Guard>
        <Guard name="tremor-toggle">
          <div id="proof-tremor-toggle" className="flex items-center gap-3">
            <TremorToggle defaultPressed aria-label="Bold">Bold</TremorToggle>
            <TremorToggleGroup defaultValue={["light"]} aria-label="Mode"><TremorToggleGroupItem value="light">Light</TremorToggleGroupItem><TremorToggleGroupItem value="dark">Dark</TremorToggleGroupItem></TremorToggleGroup>
          </div>
        </Guard>
        <Guard name="tremor-tooltip"><div id="proof-tremor-tooltip"><TremorTooltip content="Copies the registry URL" asChild><TremorButton variant="secondary">Copy URL</TremorButton></TremorTooltip></div></Guard>
      </Section>

      <Section title="assistant-ui">
        <Guard name="markdown-text"><ChatSpecimen /></Guard>
        <Guard name="approval-card"><ApprovalCard className="max-w-md" state="request" title="Run a command" subtitle="Asks before it runs" command="foundry check --url http://localhost:5173" /></Guard>
        <Guard name="code-diff"><CodeDiff filename="design/tailwind.css" additions={1} deletions={1} lines={DIFF} cycle={0} /></Guard>
        <Guard name="terminal-block"><TerminalBlock command="foundry check" lines={["0 off-token values"]} visibleCount={1} done /></Guard>
        <Guard name="tooltip-icon-button"><TooltipIconButton tooltip="Copy"><Icon icon={\`\${ICON_PREFIX}:copy\`} /></TooltipIconButton></Guard>
      </Section>
${AUI_PROOF_SECTION}
      {ADDED.length > 0 && (
        <Section title="Added with foundry add">
          <p className="max-w-xl text-sm text-muted-foreground">Installed from this registry but not drawn on this page (the export does not know their props): {ADDED.join(", ")}.</p>
        </Section>
      )}
    </main>
  )
}
`;
}

export function proofItem(b: Bundle): RegistryItem {
  return {
    $schema: REGISTRY_ITEM_SCHEMA,
    name: PROOF_ITEM,
    type: "registry:block",
    title: "Foundry export proof",
    description: `One page with every catalog component, for the export proof in a clean project (E10). Install it after the catalog items: shadcn add design/registry/*.json.`,
    dependencies: proofDependencies(),
    registryDependencies: [],
    files: [{ path: "registry/components/foundry-proof.tsx", type: "registry:component", target: "@components/foundry-proof.tsx", content: stripBeadIds(proofSource(b)) }],
    meta: { theme: str(b.name), compiledBy: "Foundry" },
  };
}
