// shadcn core, the whole set (foundry-77j): the specimens below the kitchen sink's first screen, loaded with the first
// one that scrolls into view (./shadcn-core.tsx, which places them and documents the set). Each specimen's root (an
// overlay's trigger) carries `foundry-cmp-<item>`, an open overlay `foundry-cmp-<item>-popup`. Overlays portal into their
// own pane (the catalog's CatalogProvider), so each opens inside the pane it came from, themed like it. Nothing here
// names a colour.
import { useId, useState } from "react";
import { Avatar, AvatarFallback, Button, Card, CardContent, Field, FieldDescription, FieldLabel, Icon, Input } from "@foundry/catalog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@foundry/catalog/components/ui/accordion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@foundry/catalog/components/ui/alert-dialog";
import { AspectRatio } from "@foundry/catalog/components/ui/aspect-ratio";
import {
  Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle,
} from "@foundry/catalog/components/ui/attachment";
import {
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@foundry/catalog/components/ui/breadcrumb";
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from "@foundry/catalog/components/ui/bubble";
import { Calendar } from "@foundry/catalog/components/ui/calendar";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@foundry/catalog/components/ui/carousel";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@foundry/catalog/components/ui/collapsible";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList,
} from "@foundry/catalog/components/ui/combobox";
import {
  Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut,
} from "@foundry/catalog/components/ui/command";
import {
  ContextMenu, ContextMenuCheckboxItem, ContextMenuContent, ContextMenuGroup, ContextMenuItem, ContextMenuLabel,
  ContextMenuSeparator, ContextMenuShortcut, ContextMenuTrigger,
} from "@foundry/catalog/components/ui/context-menu";
import { DirectionProvider } from "@foundry/catalog/components/ui/direction";
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger,
} from "@foundry/catalog/components/ui/drawer";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@foundry/catalog/components/ui/empty";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@foundry/catalog/components/ui/hover-card";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from "@foundry/catalog/components/ui/input-group";
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from "@foundry/catalog/components/ui/input-otp";
import { Kbd, KbdGroup } from "@foundry/catalog/components/ui/kbd";
import { Marker, MarkerContent, MarkerIcon } from "@foundry/catalog/components/ui/marker";
import {
  Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut,
  MenubarTrigger,
} from "@foundry/catalog/components/ui/menubar";
import { Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from "@foundry/catalog/components/ui/message";
import {
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider,
  MessageScrollerViewport,
} from "@foundry/catalog/components/ui/message-scroller";
import { NativeSelect, NativeSelectOption } from "@foundry/catalog/components/ui/native-select";
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
} from "@foundry/catalog/components/ui/navigation-menu";
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious,
} from "@foundry/catalog/components/ui/pagination";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@foundry/catalog/components/ui/popover";
import {
  Questionnaire, QuestionnaireActions, QuestionnaireChoice, QuestionnaireChoices, QuestionnaireDescription, QuestionnaireItem,
  QuestionnaireNext, QuestionnairePrevious, QuestionnaireProgress, QuestionnaireSubmit, QuestionnaireTitle,
} from "@foundry/catalog/components/ui/questionnaire";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@foundry/catalog/components/ui/resizable";
import { ScrollArea } from "@foundry/catalog/components/ui/scroll-area";
import {
  Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "@foundry/catalog/components/ui/sheet";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset,
  SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem,
  SidebarProvider, SidebarSeparator, SidebarTrigger,
} from "@foundry/catalog/components/ui/sidebar";
import { Skeleton } from "@foundry/catalog/components/ui/skeleton";
import { SonnerToaster, toast as sonnerToast } from "@foundry/catalog/components/ui/sonner";
import { Spinner } from "@foundry/catalog/components/ui/spinner";
import { Toaster, createToastManager } from "@foundry/catalog/components/ui/toast";
import { ToggleGroup, ToggleGroupItem } from "@foundry/catalog/components/ui/toggle-group";
import { Row, StatesRow } from "./parts";
import { CORE_STATE_ROWS, Hinted, cmp, noNav } from "./shadcn-core-parts";


// ---------------------------------------------------------------------------------------------------------------
// Forms
// ---------------------------------------------------------------------------------------------------------------

export function InputGroupSpecimen() {
  return (
    <div className="fks-grid-2">
      <InputGroup {...cmp("input-group")}>
        <InputGroupAddon>
          <Icon name="search" data-foundry-icon="decorative" />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search tokens" aria-label="Search tokens" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>12 results</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput defaultValue="neutral-copy" aria-label="Theme slug" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton aria-label="Copy" size="icon-xs">
            <Icon name="copy" data-foundry-icon="functional" />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

export function InputGroupStates() {
  return (
    <StatesRow
      row={CORE_STATE_ROWS.inputGroup}
      render={(s, p) => (
        <InputGroup {...p} className="w-44">
          <InputGroupAddon>
            <Icon name="search" data-foundry-icon="decorative" />
          </InputGroupAddon>
          <InputGroupInput placeholder="Search" aria-label={`Input group, ${s}`} disabled={s === "disabled"} />
        </InputGroup>
      )}
    />
  );
}

export function InputOtpSpecimen() {
  // Controlled: input-otp holds the value itself and hands every other prop to its input, so a defaultValue would
  // reach the input beside its value (React warns).
  const [code, setCode] = useState("1205");
  return (
    <Hinted hint="Type six digits; the active slot takes the ring.">
      <div {...cmp("input-otp")}>
        <InputOTP maxLength={6} value={code} onChange={setCode} aria-label="One-time code">
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
          </InputOTPGroup>
          <InputOTPSeparator />
          <InputOTPGroup>
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>
      </div>
    </Hinted>
  );
}

export function NativeSelectSpecimen() {
  return (
    <Row>
      <NativeSelect defaultValue="weekly" aria-label="Digest" {...cmp("native-select")}>
        <NativeSelectOption value="daily">Daily</NativeSelectOption>
        <NativeSelectOption value="weekly">Weekly</NativeSelectOption>
        <NativeSelectOption value="never">Never</NativeSelectOption>
      </NativeSelect>
      <NativeSelect disabled aria-label="Plan">
        <NativeSelectOption>Team (locked)</NativeSelectOption>
      </NativeSelect>
    </Row>
  );
}

export function NativeSelectStates() {
  return (
    <StatesRow
      row={CORE_STATE_ROWS.nativeSelect}
      render={(s, p) => (
        <NativeSelect aria-label={`Native select, ${s}`} disabled={s === "disabled"} {...p}>
          <NativeSelectOption>Weekly</NativeSelectOption>
        </NativeSelect>
      )}
    />
  );
}

const FRUIT = ["Apple", "Pear", "Quince", "Plum", "Fig"];

export function ComboboxSpecimen() {
  return (
    <Hinted hint="Type to filter; the list opens inside this pane.">
      <Combobox items={FRUIT} defaultValue="Pear">
        <ComboboxInput placeholder="Pick a fruit" aria-label="Fruit" {...cmp("combobox")} />
        <ComboboxContent {...cmp("combobox-popup")}>
          <ComboboxEmpty>No fruit matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </Hinted>
  );
}

export function CalendarSpecimen() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 9, 2));
  return (
    <div className="w-fit" {...cmp("calendar")}>
      <Calendar mode="single" defaultMonth={new Date(2026, 9, 1)} selected={date} onSelect={setDate} className="rounded-lg border" />
    </div>
  );
}

const QUESTIONS = [
  { name: "export", required: true, choices: [{ value: "registry" }, { value: "tailwind" }, { value: "designmd" }] },
  { name: "modes", choices: [{ value: "light" }, { value: "dark" }] },
] as const;

export function QuestionnaireSpecimen() {
  return (
    <div className="max-w-md" {...cmp("questionnaire")}>
      <Questionnaire defaultItem="export" items={QUESTIONS} shortcuts="numbers" onSubmit={noNav}>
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
  );
}

export function AttachmentSpecimen() {
  return (
    <div className="flex max-w-sm flex-col gap-3" {...cmp("attachment")}>
      <Attachment state="uploading" className="w-full">
        <AttachmentMedia>
          <Spinner />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>velvet-design.zip</AttachmentTitle>
          <AttachmentDescription>Uploading · 64%</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Cancel upload">
            <Icon name="x" data-foundry-icon="functional" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment className="w-full">
        <AttachmentMedia>
          <Icon name="terminal" data-foundry-icon="decorative" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>bundle.foundry.json</AttachmentTitle>
          <AttachmentDescription>JSON · 14 KB</AttachmentDescription>
        </AttachmentContent>
        <AttachmentActions>
          <AttachmentAction aria-label="Remove bundle.foundry.json">
            <Icon name="x" data-foundry-icon="functional" />
          </AttachmentAction>
        </AttachmentActions>
      </Attachment>
      <Attachment state="error" className="w-full">
        <AttachmentMedia>
          <Icon name="octagon-x" data-foundry-icon="decorative" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>tokens.yaml</AttachmentTitle>
          <AttachmentDescription>Could not read line 12</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Status
// ---------------------------------------------------------------------------------------------------------------

export function SpinnerSpecimen() {
  return (
    <Row>
      <Spinner {...cmp("spinner")} />
      <Spinner className="size-6" />
      <Button disabled>
        <Spinner />
        Saving
      </Button>
    </Row>
  );
}

export function SkeletonSpecimen() {
  return (
    <div className="flex items-center gap-4" {...cmp("skeleton")}>
      <Skeleton className="size-12 rounded-[var(--cmp-avatar-radius,9999px)]" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-4 w-40" />
      </div>
    </div>
  );
}

export function EmptySpecimen() {
  return (
    <Empty className="max-w-md border" {...cmp("empty")}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon name="folder-plus" data-foundry-icon="decorative" />
        </EmptyMedia>
        <EmptyTitle>No themes yet</EmptyTitle>
        <EmptyDescription>Import a DESIGN.md or start from a preset.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>New theme</Button>
      </EmptyContent>
    </Empty>
  );
}

/** Base UI's toasts, one manager per pane, so a toast shows in the pane whose button raised it. */
export function ToastSpecimen() {
  const [manager] = useState(() => createToastManager());
  return (
    <Hinted hint="Each pane has its own toasts; they stack in this pane's corner.">
      <Button
        variant="outline"
        onClick={() => manager.add({ title: "Theme exported", description: "design/ holds eight files and the registry.", type: "success" })}
        {...cmp("toast")}
      >
        Show a toast
      </Button>
      <Toaster toastManager={manager} />
    </Hinted>
  );
}

/** sonner's toasts, one toaster per pane (`id` / `toasterId`), for the same reason. */
export function SonnerSpecimen() {
  const id = useId();
  return (
    <Hinted hint="sonner's toaster: the popover roles, the radius token.">
      <Button
        variant="outline"
        onClick={() => sonnerToast("Theme saved", { description: "Saved to your library.", toasterId: id })}
        {...cmp("sonner")}
      >
        Show a Sonner toast
      </Button>
      <SonnerToaster id={id} />
    </Hinted>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Surfaces
// ---------------------------------------------------------------------------------------------------------------

export function AccordionSpecimen() {
  return (
    <Accordion defaultValue={["tokens"]} className="max-w-md" {...cmp("accordion")}>
      <AccordionItem value="tokens">
        <AccordionTrigger>What is a token?</AccordionTrigger>
        <AccordionContent>One named value, a colour, a size or a font, that every component reads the same way.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="variants">
        <AccordionTrigger>What is a variant?</AccordionTrigger>
        <AccordionContent>How a family behaves: hover, press, focus and disabled, picked once for the whole theme.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="rules">
        <AccordionTrigger>What are rules?</AccordionTrigger>
        <AccordionContent>What the code cannot enforce, written down for the next person.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

export function CollapsibleSpecimen() {
  return (
    <Collapsible className="flex max-w-sm flex-col gap-2" {...cmp("collapsible")}>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">3 custom tokens</span>
        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>Show</CollapsibleTrigger>
      </div>
      <CollapsibleContent className="flex flex-col gap-1 text-sm">
        <code className="fks-key">--brand-glow</code>
        <code className="fks-key">--panel-gap</code>
        <code className="fks-key">--hero-size</code>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function AspectRatioSpecimen() {
  return (
    <div className="w-64" {...cmp("aspect-ratio")}>
      <AspectRatio ratio={16 / 9} className="flex items-center justify-center rounded-lg bg-muted text-sm text-muted-foreground">
        16 : 9
      </AspectRatio>
    </div>
  );
}

const TOKENS = ["background", "card", "popover", "muted", "accent", "secondary", "foreground", "primary", "highlight", "link", "border", "input", "ring", "destructive", "success", "warning", "info"];

export function ScrollAreaSpecimen() {
  return (
    <ScrollArea className="h-48 w-56 rounded-md border" {...cmp("scroll-area")}>
      <ul className="flex flex-col gap-2 p-3 text-sm">
        {TOKENS.map((t) => (
          <li key={t}>
            <code className="fks-key">{t}</code>
          </li>
        ))}
      </ul>
    </ScrollArea>
  );
}

export function ResizableSpecimen() {
  return (
    <div className="h-40 max-w-md" {...cmp("resizable")}>
      <ResizablePanelGroup orientation="horizontal" className="rounded-lg border">
        <ResizablePanel defaultSize="40%">
          <div className="flex h-full items-center justify-center p-4 text-sm">Controls</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="60%">
          <div className="flex h-full items-center justify-center p-4 text-sm">Preview</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

export function CarouselSpecimen() {
  return (
    <div className="px-12" {...cmp("carousel")}>
      <Carousel className="w-full max-w-xs">
        <CarouselContent>
          {["Neutral", "RawBlock", "VoiceBox"].map((name) => (
            <CarouselItem key={name}>
              <Card>
                <CardContent className="flex aspect-[3/2] items-center justify-center text-lg font-semibold">{name}</CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  );
}

export function BubbleSpecimen() {
  return (
    <div className="flex max-w-md flex-col gap-6" {...cmp("bubble")}>
      <Bubble align="end">
        <BubbleContent>Can the export carry dark mode too?</BubbleContent>
      </Bubble>
      <BubbleGroup>
        <Bubble variant="muted">
          <BubbleContent>Yes, once dark is designed: an unset mode stays out.</BubbleContent>
        </Bubble>
        <Bubble variant="muted">
          <BubbleContent>Open the Dark pane and set its roles.</BubbleContent>
          <BubbleReactions aria-label="Reaction: thumbs up">
            <span>+1</span>
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>
      <Row>
        <Bubble variant="secondary">
          <BubbleContent>Secondary</BubbleContent>
        </Bubble>
        <Bubble variant="tinted">
          <BubbleContent>Tinted</BubbleContent>
        </Bubble>
        <Bubble variant="outline">
          <BubbleContent>Outline</BubbleContent>
        </Bubble>
        <Bubble variant="destructive">
          <BubbleContent>Destructive</BubbleContent>
        </Bubble>
      </Row>
    </div>
  );
}

export function MessageSpecimen() {
  return (
    <div className="flex max-w-md flex-col gap-4" {...cmp("message")}>
      <Message align="end">
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>ME</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <Bubble>
            <BubbleContent>Swap the accent for the brand red.</BubbleContent>
          </Bubble>
          <MessageFooter>Delivered</MessageFooter>
        </MessageContent>
      </Message>
      <Message>
        <MessageAvatar>
          <Avatar>
            <AvatarFallback>AI</AvatarFallback>
          </Avatar>
        </MessageAvatar>
        <MessageContent>
          <MessageHeader>Assistant</MessageHeader>
          <Bubble variant="muted">
            <BubbleContent>Done: Accent is the red, and every component that reads it follows.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    </div>
  );
}

export function MarkerSpecimen() {
  return (
    <div className="flex max-w-md flex-col gap-4" {...cmp("marker")}>
      <Marker>
        <MarkerIcon>
          <Icon name="palette" data-foundry-icon="decorative" />
        </MarkerIcon>
        <MarkerContent>Switched to RawBlock</MarkerContent>
      </Marker>
      <Marker role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent>Checking contrast</MarkerContent>
      </Marker>
      <Marker variant="separator">
        <MarkerContent>Today</MarkerContent>
      </Marker>
      <Marker variant="border">
        <MarkerContent>3 tokens changed</MarkerContent>
      </Marker>
    </div>
  );
}

const THREAD = [
  { me: true, text: "Which presets ship with the studio?" },
  { me: false, text: "Three: Neutral, RawBlock and VoiceBox." },
  { me: true, text: "And can I start from my own DESIGN.md?" },
  { me: false, text: "Yes: import it, and the report says what it understood." },
  { me: true, text: "What does the export hold?" },
  { me: false, text: "design/: DESIGN.md, theme.css, tailwind.css, tokens.json, HANDOFF.md, LICENSES.md, fonts.css and the registry." },
];

export function MessageScrollerSpecimen() {
  return (
    <div className="h-64 max-w-md rounded-lg border" {...cmp("message-scroller")}>
      <MessageScrollerProvider>
        <MessageScroller>
          {/* overscroll-auto: a wheel that reaches the end of the thread goes on to scroll the kitchen sink. */}
          <MessageScrollerViewport className="overscroll-auto">
            <MessageScrollerContent className="gap-4 p-4">
              {THREAD.map((m, i) => (
                <MessageScrollerItem key={i} className="[content-visibility:visible]">
                  <Message align={m.me ? "end" : "start"}>
                    <MessageContent>
                      <Bubble variant={m.me ? "default" : "muted"}>
                        <BubbleContent>{m.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------------------------------------------

export function BreadcrumbSpecimen() {
  return (
    <Breadcrumb {...cmp("breadcrumb")}>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="#navigation" onClick={noNav}>
            Library
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbEllipsis />
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbLink href="#navigation" onClick={noNav}>
            Themes
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Neutral</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function PaginationSpecimen() {
  return (
    <Pagination className="justify-start" {...cmp("pagination")}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="#navigation" onClick={noNav} />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#navigation" onClick={noNav}>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#navigation" onClick={noNav} isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="#navigation" onClick={noNav}>
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="#navigation" onClick={noNav} />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export function PaginationStates() {
  return (
    <StatesRow
      row={CORE_STATE_ROWS.paginationLink}
      render={(s, p) => (
        <PaginationLink href="#navigation" onClick={noNav} aria-label={`Pagination link, ${s}`} aria-disabled={s === "disabled" ? true : undefined} {...p}>
          2
        </PaginationLink>
      )}
    />
  );
}

export function NavigationMenuSpecimen() {
  return (
    <Hinted hint="Hover or click a trigger; the panel opens inside this pane.">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger {...cmp("navigation-menu")}>Themes</NavigationMenuTrigger>
            <NavigationMenuContent {...cmp("navigation-menu-popup")}>
              <ul className="grid w-72 gap-1">
                {[
                  ["Neutral", "shadcn's defaults, light and dark."],
                  ["RawBlock", "Square, thick-bordered, black on white."],
                  ["VoiceBox", "Quiet greys with one red."],
                ].map(([name, text]) => (
                  <li key={name}>
                    <NavigationMenuLink href="#navigation" onClick={noNav} className="flex-col items-start gap-0.5">
                      <span className="font-medium">{name}</span>
                      <span className="text-muted-foreground">{text}</span>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Export</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-56 gap-1">
                {["DESIGN.md", "theme.css", "tailwind.css", "Registry"].map((f) => (
                  <li key={f}>
                    <NavigationMenuLink href="#navigation" onClick={noNav}>
                      {f}
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#navigation" onClick={noNav}>
              Docs
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </Hinted>
  );
}

export function MenubarSpecimen() {
  return (
    <Hinted hint="Open a menu, then move along the bar with the arrow keys.">
      <Menubar className="w-fit" {...cmp("menubar")}>
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent {...cmp("menubar-popup")}>
            <MenubarGroup>
              <MenubarItem>
                New theme <MenubarShortcut>Ctrl N</MenubarShortcut>
              </MenubarItem>
              <MenubarItem>
                Import DESIGN.md <MenubarShortcut>Ctrl O</MenubarShortcut>
              </MenubarItem>
              <MenubarItem disabled>Publish</MenubarItem>
            </MenubarGroup>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Delete theme</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem defaultChecked>Show states rows</MenubarCheckboxItem>
            <MenubarCheckboxItem>Show role keys</MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </Hinted>
  );
}

const RAIL: { name: string; icon: "home" | "chart" | "users" | "layers" | "settings"; active?: boolean; badge?: string }[] = [
  { name: "Overview", icon: "home", active: true },
  { name: "Traffic", icon: "chart", badge: "4" },
  { name: "Audience", icon: "users" },
  { name: "Themes", icon: "layers" },
  { name: "Settings", icon: "settings" },
];

/**
 * shadcn's sidebar in a frame of its own: the provider fills the frame instead of the window (min-h-svh → the frame's
 * height) and the rail sits in it (fixed → absolute), so it shows as one piece of the pane. Its width is the theme's
 * Rail width.
 */
export function SidebarSpecimen() {
  return (
    <div className="relative h-80 max-w-2xl overflow-hidden rounded-lg border" {...cmp("sidebar")}>
      <SidebarProvider className="h-full min-h-0">
        <Sidebar collapsible="icon" className="absolute h-full">
          <SidebarHeader>
            <span className="px-2 text-sm font-semibold">Northwind</span>
          </SidebarHeader>
          <SidebarSeparator />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {RAIL.map((it) => (
                    <SidebarMenuItem key={it.name}>
                      <SidebarMenuButton isActive={it.active} tooltip={it.name}>
                        <Icon name={it.icon} data-foundry-icon="decorative" />
                        <span>{it.name}</span>
                      </SidebarMenuButton>
                      {it.badge && <SidebarMenuBadge>{it.badge}</SidebarMenuBadge>}
                      {it.name === "Themes" && (
                        <SidebarMenuSub>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#navigation" onClick={noNav} isActive>
                              <span>Neutral</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                          <SidebarMenuSubItem>
                            <SidebarMenuSubButton href="#navigation" onClick={noNav}>
                              <span>RawBlock</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        </SidebarMenuSub>
                      )}
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter>
            <span className="px-2 text-xs text-sidebar-foreground/70">Free plan · 3 of 5 themes</span>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="min-w-0">
          <header className="flex h-12 items-center gap-2 border-b px-3">
            <SidebarTrigger />
            <span className="text-sm font-medium">Overview</span>
          </header>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-24 w-full" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

export function SidebarMenuStates() {
  return (
    <SidebarProvider className="min-h-0 w-auto">
      <StatesRow
        row={CORE_STATE_ROWS.sidebarMenuButton}
        render={(s, p) => (
          <SidebarMenu className="w-36">
            <SidebarMenuItem>
              <SidebarMenuButton isActive={s === "selected"} aria-label={`Sidebar menu button, ${s}`} {...p}>
                <Icon name="home" data-foundry-icon="decorative" />
                <span>Overview</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        )}
      />
    </SidebarProvider>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Overlays
// ---------------------------------------------------------------------------------------------------------------

export function PopoverSpecimen() {
  const id = useId();
  return (
    <Hinted hint="Click to open; Escape or a click outside closes it.">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />} {...cmp("popover")}>
          Share theme
        </PopoverTrigger>
        <PopoverContent {...cmp("popover-popup")}>
          <PopoverHeader>
            <PopoverTitle>Share Neutral</PopoverTitle>
            <PopoverDescription>Anyone with the link can open a copy.</PopoverDescription>
          </PopoverHeader>
          <Field>
            <FieldLabel htmlFor={id}>Link</FieldLabel>
            <Input id={id} readOnly defaultValue="foundry.local/t/neutral" />
            <FieldDescription>Copies keep their own history.</FieldDescription>
          </Field>
        </PopoverContent>
      </Popover>
    </Hinted>
  );
}

export function HoverCardSpecimen() {
  return (
    <Hinted hint="Hover the handle; the card opens inside this pane.">
      <HoverCard>
        <HoverCardTrigger href="#overlays" onClick={noNav} className="text-sm font-medium underline underline-offset-4" {...cmp("hover-card")}>
          @neutral
        </HoverCardTrigger>
        <HoverCardContent className="flex gap-3" {...cmp("hover-card-popup")}>
          <Avatar>
            <AvatarFallback>N</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-semibold">Neutral</span>
            <span className="text-sm text-muted-foreground">shadcn's defaults: light and dark, the ring focus, a soft shadow.</span>
          </div>
        </HoverCardContent>
      </HoverCard>
    </Hinted>
  );
}

export function AlertDialogSpecimen() {
  return (
    <Hinted hint="Opens over this pane only; Cancel or Escape closes it.">
      <AlertDialog>
        <AlertDialogTrigger render={<Button variant="destructive" />} {...cmp("alert-dialog")}>
          Delete theme
        </AlertDialogTrigger>
        <AlertDialogContent {...cmp("alert-dialog-popup")}>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Neutral copy?</AlertDialogTitle>
            <AlertDialogDescription>It leaves your library; exported files stay where they are.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Hinted>
  );
}

export function SheetSpecimen() {
  const id = useId();
  return (
    <Hinted hint="Slides in from this pane's right edge.">
      <Sheet>
        <SheetTrigger render={<Button variant="outline" />} {...cmp("sheet")}>
          Edit details
        </SheetTrigger>
        <SheetContent {...cmp("sheet-popup")}>
          <SheetHeader>
            <SheetTitle>Theme details</SheetTitle>
            <SheetDescription>The name and description head the exported DESIGN.md.</SheetDescription>
          </SheetHeader>
          <div className="px-4">
            <Field>
              <FieldLabel htmlFor={id}>Name</FieldLabel>
              <Input id={id} defaultValue="Neutral copy" />
            </Field>
          </div>
          <SheetFooter>
            <SheetClose render={<Button />}>Save</SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </Hinted>
  );
}

export function DrawerSpecimen() {
  return (
    <Hinted hint="Rises from this pane's bottom edge; swipe it down or press Escape.">
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />} {...cmp("drawer")}>
          Export options
        </DrawerTrigger>
        <DrawerContent {...cmp("drawer-popup")}>
          <DrawerHeader>
            <DrawerTitle>Export</DrawerTitle>
            <DrawerDescription>Writes design/ next to your project.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Export bundle</DrawerClose>
            <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Hinted>
  );
}

export function ContextMenuSpecimen() {
  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-28 w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm" {...cmp("context-menu")}>
        Right-click here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52" {...cmp("context-menu-popup")}>
        <ContextMenuGroup>
          <ContextMenuLabel>Theme</ContextMenuLabel>
          <ContextMenuItem>
            Duplicate
            <ContextMenuShortcut>Ctrl D</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>Export bundle</ContextMenuItem>
          <ContextMenuItem disabled>Publish</ContextMenuItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuCheckboxItem defaultChecked>Show states rows</ContextMenuCheckboxItem>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">Delete theme</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

function CommandBody() {
  return (
    <>
      <CommandInput placeholder="Type a command or search" />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>
        <CommandGroup heading="Themes">
          <CommandItem>
            <Icon name="palette" data-foundry-icon="decorative" />
            <span>Switch to RawBlock</span>
          </CommandItem>
          <CommandItem>
            <Icon name="download" data-foundry-icon="decorative" />
            <span>Export bundle</span>
            <CommandShortcut>Ctrl E</CommandShortcut>
          </CommandItem>
          <CommandItem disabled>
            <Icon name="users" data-foundry-icon="decorative" />
            <span>Share with team</span>
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem>
            <Icon name="settings" data-foundry-icon="decorative" />
            <span>Preferences</span>
            <CommandShortcut>Ctrl ,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </>
  );
}

export function CommandSpecimen() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Command className="max-w-sm rounded-lg border" {...cmp("command")}>
        <CommandBody />
      </Command>
      <Hinted hint="The palette as a dialog, over this pane only.">
        <Button variant="outline" onClick={() => setOpen(true)} {...cmp("command-dialog")}>
          Open the command palette
        </Button>
        <CommandDialog open={open} onOpenChange={setOpen}>
          <Command>
            <CommandBody />
          </Command>
        </CommandDialog>
      </Hinted>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Type
// ---------------------------------------------------------------------------------------------------------------

export function KbdSpecimen() {
  return (
    <Row>
      <KbdGroup {...cmp("kbd")}>
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
      <span className="fks-hint">
        Press <Kbd>Esc</Kbd> to close a popup.
      </span>
    </Row>
  );
}

/** The direction provider: Base UI components under it read right-to-left (arrow keys, sides), the layout with dir. */
export function DirectionSpecimen() {
  return (
    <DirectionProvider direction="rtl">
      <div dir="rtl" className="flex flex-col items-start gap-3" {...cmp("direction")}>
        <ToggleGroup defaultValue={["right"]} aria-label="Alignment, right to left">
          <ToggleGroupItem value="right">يمين</ToggleGroupItem>
          <ToggleGroupItem value="center">وسط</ToggleGroupItem>
          <ToggleGroupItem value="left">يسار</ToggleGroupItem>
        </ToggleGroup>
        <p className="text-sm">النص يقرأ من اليمين إلى اليسار.</p>
      </div>
    </DirectionProvider>
  );
}
