// Kibo UI, the whole set (foundry-mnp): the specimens of the Kibo items beyond K4's four, loaded with the first of them
// the sink mounts (./kibo.tsx places them and documents the set). The code block (Shiki), the editor (TipTap, lowlight)
// and the sandbox (Sandpack, CodeMirror) live in modules of their own, loaded by their own slot (foundry-p8c). Each specimen's root carries
// `foundry-kibo-<item>`; an overlay the item lets a caller name carries `foundry-kibo-<item>-popup`. Everything is
// local: images and the clip are files beside the sink (./../assets/kibo), the sandbox runs no bundler (its preview needs
// CodeSandbox's network, so its place shows a local panel), glimpse's preview is passed in rather than fetched. Nothing
// here names a colour: status colours are roles, the colour picker's starting colour is a number.
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Button, Icon } from "@foundry/catalog";
import {
  Banner, BannerAction, BannerClose, BannerIcon, BannerTitle,
} from "@foundry/catalog/components/kibo-ui/banner/index";
import {
  CalendarBody, CalendarDate, CalendarDatePagination, CalendarDatePicker, CalendarHeader, CalendarItem, CalendarMonthPicker,
  CalendarProvider, CalendarYearPicker, type Feature as CalendarFeature,
} from "@foundry/catalog/components/kibo-ui/calendar/index";
import {
  Choicebox, ChoiceboxIndicator, ChoiceboxItem, ChoiceboxItemDescription, ChoiceboxItemHeader, ChoiceboxItemSubtitle,
  ChoiceboxItemTitle,
} from "@foundry/catalog/components/kibo-ui/choicebox/index";
import {
  ColorPicker, ColorPickerAlpha, ColorPickerEyeDropper, ColorPickerFormat, ColorPickerHue, ColorPickerOutput,
  ColorPickerSelection,
} from "@foundry/catalog/components/kibo-ui/color-picker/index";
import {
  Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger,
} from "@foundry/catalog/components/kibo-ui/combobox/index";
import { Comparison, ComparisonHandle, ComparisonItem } from "@foundry/catalog/components/kibo-ui/comparison/index";
import {
  type Activity, ContributionGraph, ContributionGraphBlock, ContributionGraphCalendar, ContributionGraphFooter,
  ContributionGraphLegend, ContributionGraphTotalCount,
} from "@foundry/catalog/components/kibo-ui/contribution-graph/index";
import {
  CreditCard, CreditCardBack, CreditCardChip, CreditCardCvv, CreditCardExpiry, CreditCardFlipper, CreditCardFront,
  CreditCardMagStripe, CreditCardName, CreditCardNumber, CreditCardServiceProvider,
} from "@foundry/catalog/components/kibo-ui/credit-card/index";
import { Cursor, CursorBody, CursorMessage, CursorName, CursorPointer } from "@foundry/catalog/components/kibo-ui/cursor/index";
import { Deck, DeckCards, DeckEmpty, DeckItem } from "@foundry/catalog/components/kibo-ui/deck/index";
import {
  DialogStack, DialogStackBody, DialogStackContent, DialogStackDescription, DialogStackFooter, DialogStackHeader,
  DialogStackNext, DialogStackOverlay, DialogStackPrevious, DialogStackTitle, DialogStackTrigger,
} from "@foundry/catalog/components/kibo-ui/dialog-stack/index";
import { Dropzone, DropzoneContent, DropzoneEmptyState } from "@foundry/catalog/components/kibo-ui/dropzone/index";
import {
  type GanttFeature, GanttFeatureItem, GanttFeatureList, GanttFeatureListGroup, GanttHeader, GanttProvider, GanttSidebar,
  GanttSidebarGroup, GanttSidebarItem, GanttTimeline, GanttToday,
} from "@foundry/catalog/components/kibo-ui/gantt/index";
import {
  Glimpse, GlimpseContent, GlimpseDescription, GlimpseImage, GlimpseTitle, GlimpseTrigger,
} from "@foundry/catalog/components/kibo-ui/glimpse/index";
import { ImageCrop, ImageCropApply, ImageCropContent, ImageCropReset } from "@foundry/catalog/components/kibo-ui/image-crop/index";
import { ImageZoom } from "@foundry/catalog/components/kibo-ui/image-zoom/index";
import { KanbanBoard, KanbanCard, KanbanCards, KanbanHeader, KanbanProvider } from "@foundry/catalog/components/kibo-ui/kanban/index";
import { type DragEndEvent, ListGroup, ListHeader, ListItem, ListItems, ListProvider } from "@foundry/catalog/components/kibo-ui/list/index";
import { Marquee, MarqueeContent, MarqueeFade, MarqueeItem } from "@foundry/catalog/components/kibo-ui/marquee/index";
import {
  MiniCalendar, MiniCalendarDay, MiniCalendarDays, MiniCalendarNavigation,
} from "@foundry/catalog/components/kibo-ui/mini-calendar/index";
import {
  Pill, PillAvatar, PillAvatarGroup, PillButton, PillDelta, PillIcon, PillIndicator, PillStatus,
} from "@foundry/catalog/components/kibo-ui/pill/index";
import { QRCode } from "@foundry/catalog/components/kibo-ui/qr-code/index";
import { Rating, RatingButton } from "@foundry/catalog/components/kibo-ui/rating/index";
import {
  Reel, ReelContent, ReelControls, ReelFooter, ReelHeader, ReelImage, type ReelItem as ReelItemData, ReelItem,
  ReelMuteButton, ReelNavigation, ReelNextButton, ReelPlayButton, ReelPreviousButton, ReelProgress, ReelVideo,
} from "@foundry/catalog/components/kibo-ui/reel/index";
import {
  RelativeTime, RelativeTimeZone, RelativeTimeZoneDate, RelativeTimeZoneDisplay, RelativeTimeZoneLabel,
} from "@foundry/catalog/components/kibo-ui/relative-time/index";
import {
  Snippet, SnippetCopyButton, SnippetHeader, SnippetTabsContent, SnippetTabsList, SnippetTabsTrigger,
} from "@foundry/catalog/components/kibo-ui/snippet/index";
import {
  Stories, StoriesContent, Story, StoryAuthor, StoryAuthorImage, StoryAuthorName, StoryImage, StoryOverlay, StoryTitle,
  StoryVideo,
} from "@foundry/catalog/components/kibo-ui/stories/index";
import {
  type ColumnDef, TableBody, TableCell, TableColumnHeader, TableHead, TableHeader, TableHeaderGroup, TableProvider, TableRow,
} from "@foundry/catalog/components/kibo-ui/table/index";
import {
  Tags, TagsContent, TagsEmpty, TagsGroup, TagsInput, TagsItem, TagsList, TagsTrigger, TagsValue,
} from "@foundry/catalog/components/kibo-ui/tags/index";
import { ThemeSwitcher } from "@foundry/catalog/components/kibo-ui/theme-switcher/index";
import { Ticker, TickerIcon, TickerPrice, TickerPriceChange, TickerSymbol } from "@foundry/catalog/components/kibo-ui/ticker/index";
import {
  TreeExpander, TreeIcon, TreeLabel, TreeNode, TreeNodeContent, TreeNodeTrigger, TreeProvider, TreeView,
} from "@foundry/catalog/components/kibo-ui/tree/index";
import {
  VideoPlayer, VideoPlayerContent, VideoPlayerControlBar, VideoPlayerMuteButton, VideoPlayerPlayButton,
  VideoPlayerSeekBackwardButton, VideoPlayerSeekForwardButton, VideoPlayerTimeDisplay, VideoPlayerTimeRange,
  VideoPlayerVolumeRange,
} from "@foundry/catalog/components/kibo-ui/video-player/index";

const id = (item: string) => ({ "data-testid": `foundry-kibo-${item}` });
const noNav = (e: { preventDefault: () => void }) => e.preventDefault();

/** Local media: abstract images and a four-second clip, generated for the sink (no network, no third-party content). */
const asset = (file: string) => new URL(`../assets/kibo/${file}`, import.meta.url).href;
const LANDSCAPES = [asset("landscape-1.jpg"), asset("landscape-2.jpg"), asset("landscape-3.jpg")];
const PORTRAITS = [asset("portrait-1.jpg"), asset("portrait-2.jpg"), asset("portrait-3.jpg")];
const CLIP = asset("clip.webm");

/** Status colours are roles (CalendarItem, ListHeader and the Gantt read a status's `color` as a CSS colour). */
const STATUSES = [
  { id: "planned", name: "Planned", color: "var(--info)" },
  { id: "in-progress", name: "In progress", color: "var(--warning)" },
  { id: "done", name: "Done", color: "var(--success)" },
] as const;

const PRESETS = ["Neutral", "RawBlock", "VoiceBox", "Velvet", "Paper"];

/** Today with the day of the month set, and days from today, for the date items. */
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

// ---------------------------------------------------------------------------------------------------------------

export function BannerSpecimen() {
  const [round, setRound] = useState(0);
  const [shown, setShown] = useState(true);
  return (
    <Labelled hint="Close it with the cross; it comes back with the button below.">
      <div {...id("banner")}>
        {shown ? (
          <Banner inset key={round} onClose={() => setShown(false)}>
            <BannerIcon icon="bell" />
            <BannerTitle>Registries now follow the theme you edit.</BannerTitle>
            <BannerAction variant="secondary">See the set</BannerAction>
            <BannerClose />
          </Banner>
        ) : (
          <Button
            variant="outline"
            onClick={() => {
              setRound((r) => r + 1);
              setShown(true);
            }}
          >
            Show the banner again
          </Button>
        )}
      </div>
    </Labelled>
  );
}

export function CalendarSpecimen() {
  const features = useMemo<CalendarFeature[]>(
    () =>
      [
        ["Ship the export", 0, 2],
        ["Theme review", 1, 0],
        ["Rail menu pass", 2, 1],
        ["Type scale", 5, 0],
        ["Contrast audit", 9, 2],
      ].map(([name, offset, status], i) => ({
        id: `cal-${i}`,
        name: String(name),
        startAt: day(Number(offset) - 1),
        endAt: day(Number(offset)),
        status: STATUSES[Number(status)]!,
      })),
    []
  );
  const year = new Date().getFullYear();
  return (
    <div className="overflow-hidden rounded-lg border" {...id("calendar")}>
      <CalendarProvider>
        <CalendarDate>
          <CalendarDatePicker>
            <CalendarMonthPicker />
            <CalendarYearPicker start={year - 2} end={year + 2} />
          </CalendarDatePicker>
          <CalendarDatePagination />
        </CalendarDate>
        <CalendarHeader />
        <CalendarBody features={features}>{({ feature }) => <CalendarItem feature={feature} key={feature.id} />}</CalendarBody>
      </CalendarProvider>
    </div>
  );
}

export function ChoiceboxSpecimen() {
  // Per instance: the two panes each render this specimen, and a label's htmlFor must name its own pane's radio.
  const base = useId();
  const plans = [
    { id: "pane", label: "Preview pane", subtitle: "Both modes", description: "Edits land in the light and dark panes." },
    { id: "export", label: "Export", subtitle: "design/", description: "Writes the registry and DESIGN.md beside the project." },
  ];
  return (
    <div {...id("choicebox")}>
      <Choicebox defaultValue="pane" aria-label="Where to look">
        {plans.map((p) => (
          <ChoiceboxItem id={`${base}-${p.id}`} key={p.id} value={p.id}>
            <ChoiceboxItemHeader>
              <ChoiceboxItemTitle>
                {p.label}
                <ChoiceboxItemSubtitle>{p.subtitle}</ChoiceboxItemSubtitle>
              </ChoiceboxItemTitle>
              <ChoiceboxItemDescription>{p.description}</ChoiceboxItemDescription>
            </ChoiceboxItemHeader>
            <ChoiceboxIndicator />
          </ChoiceboxItem>
        ))}
      </Choicebox>
    </div>
  );
}

/** The picker's starting colour: what is being picked (content), given as one 24-bit RGB number. */
const PICKER_START = 0x3b82f6;

export function ColorPickerSpecimen() {
  return (
    <div {...id("color-picker")}>
      <ColorPicker className="max-w-sm rounded-md border bg-background p-4 shadow-(--shadow-sm)" defaultValue={PICKER_START}>
        <ColorPickerSelection className="h-28" />
        <div className="flex items-center gap-4">
          <ColorPickerEyeDropper />
          <div className="grid w-full gap-1">
            <ColorPickerHue />
            <ColorPickerAlpha />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ColorPickerOutput />
          <ColorPickerFormat className="flex-1" />
        </div>
      </ColorPicker>
    </div>
  );
}

export function ComboboxSpecimen() {
  const data = PRESETS.map((p) => ({ label: p, value: p.toLowerCase() }));
  return (
    <div {...id("combobox")}>
      <Combobox data={data} type="preset">
        <ComboboxTrigger />
        <ComboboxContent popoverOptions={{ "data-testid": "foundry-kibo-combobox-popup" } as object}>
          <ComboboxInput />
          <ComboboxEmpty />
          <ComboboxList>
            <ComboboxGroup>
              {data.map((p) => (
                <ComboboxItem key={p.value} value={p.value}>
                  {p.label}
                </ComboboxItem>
              ))}
            </ComboboxGroup>
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

export function ComparisonSpecimen() {
  return (
    <Labelled hint="Drag the handle to compare.">
      <div {...id("comparison")}>
        <Comparison className="aspect-[3/2] w-full max-w-sm rounded-lg">
          <ComparisonItem position="left">
            <img alt="Before" className="size-full object-cover" draggable={false} src={LANDSCAPES[0]} />
          </ComparisonItem>
          <ComparisonItem position="right">
            <img alt="After" className="size-full object-cover" draggable={false} src={LANDSCAPES[1]} />
          </ComparisonItem>
          <ComparisonHandle />
        </Comparison>
      </div>
    </Labelled>
  );
}

/** Twenty weeks of activity ending today, deterministic (a fixed hash of the day, no Math.random). */
function activities(): Activity[] {
  const out: Activity[] = [];
  for (let i = 139; i >= 0; i--) {
    const d = day(-i);
    const n = (i * 2654435761) % 97;
    const count = n % 5 === 0 ? 0 : n % 13;
    out.push({ date: d.toISOString().slice(0, 10), count, level: Math.min(4, Math.ceil(count / 3)) });
  }
  return out;
}

export function ContributionGraphSpecimen() {
  const data = useMemo(activities, []);
  return (
    <div {...id("contribution-graph")}>
      <ContributionGraph blockSize={11} data={data}>
        <ContributionGraphCalendar>
          {({ activity, dayIndex, weekIndex }) => (
            <ContributionGraphBlock activity={activity} dayIndex={dayIndex} key={`${weekIndex}-${dayIndex}`} weekIndex={weekIndex} />
          )}
        </ContributionGraphCalendar>
        <ContributionGraphFooter>
          <ContributionGraphTotalCount />
          <ContributionGraphLegend />
        </ContributionGraphFooter>
      </ContributionGraph>
    </div>
  );
}

export function CreditCardSpecimen() {
  return (
    <Labelled hint="Hover to turn it over.">
      <div {...id("credit-card")}>
        <CreditCard>
          <CreditCardFlipper>
            <CreditCardFront>
              <CreditCardChip />
              <CreditCardServiceProvider type="Visa" />
              <CreditCardName className="absolute bottom-0">A. HOLDER</CreditCardName>
            </CreditCardFront>
            <CreditCardBack>
              <CreditCardMagStripe />
              <div className="absolute bottom-0 left-0 flex w-full flex-col gap-2">
                <CreditCardNumber>4242 4242 4242 4242</CreditCardNumber>
                <div className="flex justify-between">
                  <CreditCardExpiry>12/30</CreditCardExpiry>
                  <CreditCardCvv>123</CreditCardCvv>
                </div>
              </div>
            </CreditCardBack>
          </CreditCardFlipper>
        </CreditCard>
      </div>
    </Labelled>
  );
}

export function CursorSpecimen() {
  return (
    <div className="flex flex-col gap-6 py-2" {...id("cursor")}>
      <Cursor>
        <CursorPointer className="text-primary" />
        <CursorBody className="bg-primary text-primary-foreground">
          <CursorName>@sam</CursorName>
          <CursorMessage>Warmer accent?</CursorMessage>
        </CursorBody>
      </Cursor>
      <Cursor>
        <CursorPointer className="text-highlight" />
        <CursorBody>
          <CursorName>@ana</CursorName>
        </CursorBody>
      </Cursor>
    </div>
  );
}

export function DeckSpecimen() {
  const [round, setRound] = useState(0);
  return (
    <Labelled hint="Drag the top card left or right.">
      <div className="flex flex-col gap-3" {...id("deck")}>
        <Deck className="h-40 w-56" key={round}>
          <DeckCards>
            {PRESETS.slice(0, 3).map((p) => (
              <DeckItem className="flex-col gap-1" key={p}>
                <span className="font-heading text-lg">{p}</span>
                <span className="fks-hint">A preset</span>
              </DeckItem>
            ))}
          </DeckCards>
          <DeckEmpty>
            <Button size="sm" variant="outline" onClick={() => setRound((r) => r + 1)}>
              Deal again
            </Button>
          </DeckEmpty>
        </Deck>
      </div>
    </Labelled>
  );
}

export function DialogStackSpecimen() {
  const steps = [
    ["Name the theme", "The name heads the exported DESIGN.md."],
    ["Pick the modes", "Light, dark, or both."],
    ["Export", "Writes design/ next to your project."],
  ];
  return (
    <Labelled hint="Opens over this pane; Next and Previous move through the stack.">
      <div {...id("dialog-stack")}>
        <DialogStack>
          <DialogStackTrigger>New theme</DialogStackTrigger>
          <DialogStackOverlay />
          <DialogStackBody aria-label="New theme" data-testid="foundry-kibo-dialog-stack-popup">
            {steps.map(([title, text], i) => (
              <DialogStackContent key={title}>
                <DialogStackHeader>
                  <DialogStackTitle>{title}</DialogStackTitle>
                  <DialogStackDescription>{text}</DialogStackDescription>
                </DialogStackHeader>
                <DialogStackFooter className="gap-2">
                  {i > 0 && <DialogStackPrevious />}
                  {i < steps.length - 1 && <DialogStackNext />}
                </DialogStackFooter>
              </DialogStackContent>
            ))}
          </DialogStackBody>
        </DialogStack>
      </div>
    </Labelled>
  );
}

export function DropzoneSpecimen() {
  const [files, setFiles] = useState<File[] | undefined>();
  return (
    <div {...id("dropzone")}>
      <Dropzone accept={{ "image/*": [] }} maxFiles={1} onDrop={(f) => setFiles(f)} src={files}>
        <DropzoneEmptyState />
        <DropzoneContent />
      </Dropzone>
    </div>
  );
}

export function GanttSpecimen() {
  // The chart opens scrolled near the middle of its three years (spring of this one), so the work spans March to September.
  const features = useMemo<GanttFeature[]>(() => {
    const y = new Date().getFullYear();
    return (
      [
        ["Token schema", [2, 1], [4, 20], 2],
        ["Registry export", [3, 10], [6, 1], 1],
        ["Kibo whole set", [4, 1], [7, 15], 1],
        ["Tremor whole set", [5, 1], [8, 30], 0],
      ] as const
    ).map(([name, [m1, d1], [m2, d2], status], i) => ({
      id: `gantt-${i}`,
      name,
      startAt: new Date(y, m1, d1),
      endAt: new Date(y, m2, d2),
      status: STATUSES[status]!,
    }));
  }, []);
  return (
    <div className="h-72 overflow-hidden rounded-lg border" {...id("gantt")}>
      <GanttProvider className="h-full" range="monthly" zoom={50}>
        <GanttSidebar>
          <GanttSidebarGroup name="Foundry v1">
            {features.map((f) => (
              <GanttSidebarItem feature={f} key={f.id} />
            ))}
          </GanttSidebarGroup>
        </GanttSidebar>
        <GanttTimeline>
          <GanttHeader />
          <GanttFeatureList>
            <GanttFeatureListGroup>
              {features.map((f) => (
                <GanttFeatureItem key={f.id} {...f} />
              ))}
            </GanttFeatureListGroup>
          </GanttFeatureList>
          <GanttToday />
        </GanttTimeline>
      </GanttProvider>
    </div>
  );
}

export function GlimpseSpecimen() {
  return (
    <Labelled hint="Hover the link: its preview is passed in, not fetched.">
      <p className="text-sm" {...id("glimpse")}>
        Built with{" "}
        <Glimpse>
          <GlimpseTrigger className="font-medium underline underline-offset-4" href="#registries" onClick={noNav}>
            Foundry
          </GlimpseTrigger>
          <GlimpseContent className="w-72" data-testid="foundry-kibo-glimpse-popup">
            <GlimpseImage alt="" src={LANDSCAPES[2]} />
            <GlimpseTitle>Foundry</GlimpseTitle>
            <GlimpseDescription>A theme editor for one component catalog, every registry read through the same tokens.</GlimpseDescription>
          </GlimpseContent>
        </Glimpse>
        .
      </p>
    </Labelled>
  );
}

/** The picture to crop, as a File (the item reads a File): fetched once, when this module loads. */
const CROP_FILE: Promise<File | null> = fetch(LANDSCAPES[1]!)
  .then((r) => r.blob())
  .then((b) => new File([b], "landscape.jpg", { type: b.type || "image/jpeg" }))
  .catch(() => null);

/** The crop area at the picture's shape (3:2, at most its 480 px and the item's 277 px cap), reserved before it loads. */
const CROP_AREA = "flex aspect-[3/2] w-full max-w-[415px]";

export function ImageCropSpecimen() {
  const [file, setFile] = useState<File | null>(null);
  const [cropped, setCropped] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    CROP_FILE.then((f) => {
      if (live) setFile(f);
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <div className="flex flex-col gap-2" {...id("image-crop")}>
      {cropped ? (
        <>
          <img alt="Cropped" className="size-32 rounded-md object-cover" src={cropped} />
          <Button className="w-fit" size="sm" variant="outline" onClick={() => setCropped(null)}>
            Crop again
          </Button>
        </>
      ) : file ? (
        <ImageCrop aspect={1} file={file} onCrop={setCropped}>
          <div className={CROP_AREA}>
            <ImageCropContent className="max-w-full" />
          </div>
          <div className="flex items-center gap-2">
            <ImageCropApply />
            <ImageCropReset />
          </div>
        </ImageCrop>
      ) : (
        <>
          <div className={CROP_AREA} />
          <div className="h-9" />
        </>
      )}
    </div>
  );
}

export function ImageZoomSpecimen() {
  return (
    <Labelled hint="Click the picture to zoom; click again or press Escape to close.">
      <div {...id("image-zoom")}>
        <ImageZoom>
          <img alt="An abstract field of colour" className="h-auto w-56 rounded-md" src={LANDSCAPES[0]} />
        </ImageZoom>
      </div>
    </Labelled>
  );
}

type KanbanFeature = { id: string; name: string; column: string; owner: string };

/** Kibo's Kanban (foundry-mnp; decision 19): three columns of cards a person drags between them, or moves with the keyboard (dnd-kit's sensors). */
export function KanbanSpecimen() {
  const [features, setFeatures] = useState<KanbanFeature[]>([
    { id: "k1", name: "Contrast audit", column: "planned", owner: "SP" },
    { id: "k2", name: "Rail menu pass", column: "in-progress", owner: "AK" },
    { id: "k3", name: "Export proof", column: "in-progress", owner: "JL" },
    { id: "k4", name: "Token schema", column: "done", owner: "MR" },
  ]);
  return (
    <Labelled hint="Drag a card to another column.">
      <div {...id("kanban")}>
        <KanbanProvider columns={STATUSES.map((s) => ({ id: s.id, name: s.name }))} data={features} onDataChange={setFeatures} className="gap-2">
          {(column) => (
            <KanbanBoard id={column.id} key={column.id}>
              <KanbanHeader>{column.name}</KanbanHeader>
              <KanbanCards id={column.id}>
                {(f: KanbanFeature) => (
                  <KanbanCard column={f.column} id={f.id} key={f.id} name={f.name}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="m-0 text-sm font-medium">{f.name}</p>
                      <span className="fks-initials">{f.owner}</span>
                    </div>
                  </KanbanCard>
                )}
              </KanbanCards>
            </KanbanBoard>
          )}
        </KanbanProvider>
      </div>
    </Labelled>
  );
}

type ListFeature = { id: string; name: string; status: string };

export function ListSpecimen() {
  const [features, setFeatures] = useState<ListFeature[]>([
    { id: "l1", name: "Contrast audit", status: "planned" },
    { id: "l2", name: "Rail menu pass", status: "in-progress" },
    { id: "l3", name: "Export proof", status: "in-progress" },
    { id: "l4", name: "Token schema", status: "done" },
  ]);
  const onDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    const status = STATUSES.find((s) => s.name === over.id);
    if (!status) return;
    setFeatures((all) => all.map((f) => (f.id === active.id ? { ...f, status: status.id } : f)));
  };
  return (
    <Labelled hint="Drag a card into another group.">
      <div {...id("list")}>
        <ListProvider className="flex-row gap-2" onDragEnd={onDragEnd}>
          {STATUSES.map((s) => (
            <ListGroup className="min-w-0 flex-1" id={s.name} key={s.id}>
              <ListHeader color={s.color} name={s.name} />
              <ListItems>
                {features
                  .filter((f) => f.status === s.id)
                  .map((f, i) => (
                    <ListItem id={f.id} index={i} key={f.id} name={f.name} parent={s.name} />
                  ))}
              </ListItems>
            </ListGroup>
          ))}
        </ListProvider>
      </div>
    </Labelled>
  );
}

export function MarqueeSpecimen() {
  return (
    <div className="fks-motion" {...id("marquee")}>
      <Marquee>
        <MarqueeFade side="left" />
        <MarqueeFade side="right" />
        <MarqueeContent speed={30}>
          {PRESETS.map((p, i) => (
            <MarqueeItem className="flex items-center gap-2 rounded-md border px-3 py-2 text-sm" key={p}>
              <img alt="" className="size-6 rounded-sm object-cover" src={LANDSCAPES[i % 3]} />
              {p}
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </div>
  );
}

export function MiniCalendarSpecimen() {
  return (
    <div {...id("mini-calendar")}>
      <MiniCalendar className="w-fit">
        <MiniCalendarNavigation direction="prev" />
        <MiniCalendarDays>{(date) => <MiniCalendarDay date={date} key={date.toISOString()} />}</MiniCalendarDays>
        <MiniCalendarNavigation direction="next" />
      </MiniCalendar>
    </div>
  );
}

export function PillSpecimen() {
  return (
    <div className="flex flex-wrap items-center gap-2" {...id("pill")}>
      <Pill>
        <PillAvatar fallback="SP" />
        @sam
      </Pill>
      <Pill>
        <PillStatus>
          <PillIndicator pulse variant="success" />
          Live
        </PillStatus>
        Export ready
      </Pill>
      <Pill>
        <PillDelta delta={12} />
        Coverage 12%
      </Pill>
      <Pill>
        <PillIcon icon="palette" />
        Neutral
        <PillButton aria-label="Remove">
          <Icon name="x" data-foundry-icon="functional" />
        </PillButton>
      </Pill>
      <Pill>
        <PillAvatarGroup>
          <PillAvatar fallback="SP" />
          <PillAvatar fallback="AK" />
          <PillAvatar fallback="JL" />
        </PillAvatarGroup>
        3 editors
      </Pill>
    </div>
  );
}

export function QRCodeSpecimen() {
  return (
    <div className="size-32 rounded-md border bg-background p-2" {...id("qr-code")}>
      <QRCode aria-label="QR code for the Neutral registry" data="http://localhost:5190/r/neutral/registry.json" />
    </div>
  );
}

export function RatingSpecimen() {
  return (
    <div className="flex flex-col gap-2" {...id("rating")}>
      <Rating defaultValue={3}>
        {Array.from({ length: 5 }, (_, i) => (
          <RatingButton key={i} />
        ))}
      </Rating>
      <Rating defaultValue={4} readOnly>
        {Array.from({ length: 5 }, (_, i) => (
          <RatingButton className="text-warning" key={i} />
        ))}
      </Rating>
    </div>
  );
}

const REEL: ReelItemData[] = [
  { id: "r1", type: "video", src: CLIP, duration: 4, title: "Gradients", description: "A four-second clip" },
  { id: "r2", type: "image", src: PORTRAITS[0]!, duration: 4, alt: "An abstract field", title: "Field", description: "Still one" },
  { id: "r3", type: "image", src: PORTRAITS[1]!, duration: 4, alt: "Another abstract field", title: "Field two", description: "Still two" },
];

export function ReelSpecimen() {
  return (
    <Labelled hint="Press play; tap either half to step.">
      <div {...id("reel")}>
        <Reel autoPlay={false} className="aspect-[9/16] w-44 rounded-lg" data={REEL}>
          <ReelProgress />
          <ReelContent>
            {(item) => (
              <ReelItem key={item.id}>
                {item.type === "video" ? <ReelVideo src={item.src} /> : <ReelImage alt={item.alt ?? ""} src={item.src} />}
              </ReelItem>
            )}
          </ReelContent>
          <ReelNavigation />
          <ReelHeader>
            <span className="text-sm font-medium">Foundry</span>
          </ReelHeader>
          <ReelFooter>
            <ReelControls>
              <ReelPreviousButton />
              <ReelPlayButton />
              <ReelMuteButton />
              <ReelNextButton />
            </ReelControls>
          </ReelFooter>
        </Reel>
      </div>
    </Labelled>
  );
}

/** A fixed moment, so the clocks hold still in the sink (a live clock re-renders every second). */
const MOMENT = new Date(Date.UTC(2026, 9, 3, 14, 30, 0));

export function RelativeTimeSpecimen() {
  const zones = [
    { label: "UTC", zone: "UTC" },
    { label: "CHI", zone: "America/Chicago" },
    { label: "TYO", zone: "Asia/Tokyo" },
  ];
  return (
    <div className="w-64" {...id("relative-time")}>
      <RelativeTime time={MOMENT}>
        {zones.map(({ label, zone }) => (
          <RelativeTimeZone key={zone} zone={zone}>
            <RelativeTimeZoneLabel>{label}</RelativeTimeZoneLabel>
            <RelativeTimeZoneDate />
            <RelativeTimeZoneDisplay />
          </RelativeTimeZone>
        ))}
      </RelativeTime>
    </div>
  );
}

const COMMANDS = [
  { label: "bun", code: "bunx --bun shadcn@latest add ./design/registry/banner.json" },
  { label: "npm", code: "npx shadcn@latest add ./design/registry/banner.json" },
  { label: "pnpm", code: "pnpm dlx shadcn@latest add ./design/registry/banner.json" },
];

export function SnippetSpecimen() {
  const [value, setValue] = useState("bun");
  const active = COMMANDS.find((c) => c.label === value) ?? COMMANDS[0]!;
  return (
    <div {...id("snippet")}>
      <Snippet onValueChange={(v) => setValue(String(v))} value={value}>
        <SnippetHeader>
          <SnippetTabsList>
            {COMMANDS.map((c) => (
              <SnippetTabsTrigger key={c.label} value={c.label}>
                <Icon name="terminal" data-foundry-icon="decorative" size={14} />
                {c.label}
              </SnippetTabsTrigger>
            ))}
          </SnippetTabsList>
          <SnippetCopyButton value={active.code} />
        </SnippetHeader>
        {COMMANDS.map((c) => (
          <SnippetTabsContent key={c.label} value={c.label}>
            {c.code}
          </SnippetTabsContent>
        ))}
      </Snippet>
    </div>
  );
}

export function StoriesSpecimen() {
  const people = ["Sam", "Ana", "Jo", "Mo"];
  return (
    <Labelled hint="Swipe or drag the row; a video story plays on hover.">
      <div {...id("stories")}>
        <Stories>
          <StoriesContent>
            {people.map((name, i) => (
              <Story className="aspect-[3/4] w-32" key={name}>
                {i === 0 ? <StoryVideo src={CLIP} /> : <StoryImage alt={`${name}'s story`} src={PORTRAITS[i % 3]} />}
                <StoryTitle>
                  <span className="text-xs font-medium">{["Clip", "Fields", "Grain", "Haze"][i]}</span>
                </StoryTitle>
                <StoryAuthor>
                  <StoryAuthorImage fallback={name.slice(0, 2)} name={name} />
                  <StoryAuthorName>{name}</StoryAuthorName>
                </StoryAuthor>
                <StoryOverlay />
              </Story>
            ))}
          </StoriesContent>
        </Stories>
      </div>
    </Labelled>
  );
}

type Row = { id: string; name: string; owner: string; items: number };

const ROWS: Row[] = [
  { id: "t1", name: "Neutral", owner: "shadcn", items: 63 },
  { id: "t2", name: "RawBlock", owner: "Foundry", items: 128 },
  { id: "t3", name: "VoiceBox", owner: "Foundry", items: 128 },
  { id: "t4", name: "Velvet", owner: "Import", items: 41 },
];

const COLUMNS: ColumnDef<Row>[] = [
  { accessorKey: "name", header: ({ column }) => <TableColumnHeader column={column} title="Theme" /> },
  { accessorKey: "owner", header: ({ column }) => <TableColumnHeader column={column} title="From" /> },
  { accessorKey: "items", header: ({ column }) => <TableColumnHeader column={column} title="Items" /> },
];

export function TableSpecimen() {
  return (
    <div className="rounded-lg border" {...id("table")}>
      <TableProvider columns={COLUMNS} data={ROWS}>
        <TableHeader>
          {({ headerGroup }) => (
            <TableHeaderGroup headerGroup={headerGroup} key={headerGroup.id}>
              {({ header }) => <TableHead header={header} key={header.id} />}
            </TableHeaderGroup>
          )}
        </TableHeader>
        <TableBody>
          {({ row }) => (
            <TableRow key={row.id} row={row}>
              {({ cell }) => <TableCell cell={cell} key={cell.id} />}
            </TableRow>
          )}
        </TableBody>
      </TableProvider>
    </div>
  );
}

const TAGS = [
  { id: "tokens", label: "Tokens" },
  { id: "registry", label: "Registry" },
  { id: "export", label: "Export" },
  { id: "contrast", label: "Contrast" },
];

export function TagsSpecimen() {
  const [selected, setSelected] = useState<string[]>(["tokens"]);
  const toggle = (value: string) =>
    setSelected((all) => (all.includes(value) ? all.filter((v) => v !== value) : [...all, value]));
  return (
    <div className="max-w-sm" {...id("tags")}>
      <Tags>
        <TagsTrigger>
          {selected.map((t) => (
            <TagsValue key={t} onRemove={() => toggle(t)}>
              {TAGS.find((x) => x.id === t)?.label}
            </TagsValue>
          ))}
        </TagsTrigger>
        <TagsContent data-testid="foundry-kibo-tags-popup">
          <TagsInput placeholder="Search tags…" />
          <TagsList>
            <TagsEmpty />
            <TagsGroup>
              {TAGS.map((t) => (
                <TagsItem key={t.id} onSelect={() => toggle(t.id)} value={t.id}>
                  {t.label}
                  {selected.includes(t.id) && <Icon name="check" data-foundry-icon="functional" size={14} />}
                </TagsItem>
              ))}
            </TagsGroup>
          </TagsList>
        </TagsContent>
      </Tags>
    </div>
  );
}

export function ThemeSwitcherSpecimen() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("system");
  return (
    <div className="flex items-center gap-3" {...id("theme-switcher")}>
      <ThemeSwitcher onChange={setTheme} value={theme} />
      <span className="fks-hint">{theme}</span>
    </div>
  );
}

export function TickerSpecimen() {
  return (
    <div className="flex flex-col gap-2" {...id("ticker")}>
      <Ticker>
        <TickerIcon symbol="FDRY" />
        <TickerSymbol symbol="FDRY" />
        <TickerPrice price={175.68} />
        <TickerPriceChange change={2.31} isPercent />
      </Ticker>
      <Ticker>
        <TickerIcon symbol="KIBO" />
        <TickerSymbol symbol="KIBO" />
        <TickerPrice price={42.1} />
        <TickerPriceChange change={-0.84} />
      </Ticker>
    </div>
  );
}

export function TreeSpecimen() {
  return (
    <div className="max-w-xs rounded-lg border" {...id("tree")}>
      <TreeProvider defaultExpandedIds={["design", "registry"]}>
        <TreeView>
          <TreeNode nodeId="design">
            <TreeNodeTrigger>
              <TreeExpander hasChildren />
              <TreeIcon hasChildren />
              <TreeLabel>design</TreeLabel>
            </TreeNodeTrigger>
            <TreeNodeContent hasChildren>
              <TreeNode level={1} nodeId="registry">
                <TreeNodeTrigger>
                  <TreeExpander hasChildren />
                  <TreeIcon hasChildren />
                  <TreeLabel>registry</TreeLabel>
                </TreeNodeTrigger>
                <TreeNodeContent hasChildren>
                  <TreeNode level={2} nodeId="banner">
                    <TreeNodeTrigger>
                      <TreeExpander />
                      <TreeIcon />
                      <TreeLabel>banner.json</TreeLabel>
                    </TreeNodeTrigger>
                  </TreeNode>
                  <TreeNode isLast level={2} nodeId="theme">
                    <TreeNodeTrigger>
                      <TreeExpander />
                      <TreeIcon />
                      <TreeLabel>theme.json</TreeLabel>
                    </TreeNodeTrigger>
                  </TreeNode>
                </TreeNodeContent>
              </TreeNode>
              <TreeNode isLast level={1} nodeId="design-md">
                <TreeNodeTrigger>
                  <TreeExpander />
                  <TreeIcon />
                  <TreeLabel>DESIGN.md</TreeLabel>
                </TreeNodeTrigger>
              </TreeNode>
            </TreeNodeContent>
          </TreeNode>
        </TreeView>
      </TreeProvider>
    </div>
  );
}

export function VideoPlayerSpecimen() {
  return (
    <div {...id("video-player")}>
      <VideoPlayer className="aspect-video w-full overflow-hidden rounded-lg border">
        <VideoPlayerContent muted playsInline preload="auto" slot="media" src={CLIP} />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerSeekBackwardButton />
          <VideoPlayerSeekForwardButton />
          <VideoPlayerTimeRange />
          <VideoPlayerTimeDisplay showDuration />
          <VideoPlayerMuteButton />
          <VideoPlayerVolumeRange />
        </VideoPlayerControlBar>
      </VideoPlayer>
    </div>
  );
}
