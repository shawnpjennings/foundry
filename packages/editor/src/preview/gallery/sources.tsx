// What the Registries gallery shows (decision 20, foundry-6as): each source (a registry) in groups (its families or
// sections), each group a list of items. Built to carry a thousand items and more (coss ui's 54 primitives and 510
// particles are Origin UI's groups: Primitives, then one group per particle family, 55 in all; foundry-qwt):
// a source is a section of the gallery, a group a part that skips
// rendering while off screen, and every item beyond K4's a slot that mounts after the gallery's first paint
// (../sections/later.tsx), so the gallery is in the DOM entire, without a scroll, by the time it reads complete.
//
// K4's items (four of Origin UI, Kibo UI and Tremor each, and assistant-ui's chat thread) render with the gallery: K4's
// specs read them by test id (CONTRACT § Studio → Registries). Items `foundry add` installed (E9, foundry-sdm;
// @foundry/catalog's `added`) join their source's group, or a source of their own named for the `@name` or the host.
import type { ComponentType, ReactNode } from "react";
import { Icon, ORIGIN_PRIMITIVES, added, type AddedItem } from "@foundry/catalog";
import { AvatarStack } from "@foundry/catalog/components/kibo-ui/avatar-stack/index";
import { Announcement, AnnouncementTag, AnnouncementTitle } from "@foundry/catalog/components/kibo-ui/announcement/index";
import { Spinner } from "@foundry/catalog/components/kibo-ui/spinner/index";
import { Status, StatusIndicator, StatusLabel } from "@foundry/catalog/components/kibo-ui/status/index";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@foundry/catalog/components/origin/breadcrumb";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@foundry/catalog/components/origin/empty";
import { Kbd, KbdGroup } from "@foundry/catalog/components/origin/kbd";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "@foundry/catalog/components/origin/meter";
import { BarList } from "@foundry/catalog/components/tremor/bar-list";
import { DonutChart } from "@foundry/catalog/components/tremor/donut-chart";
import { Tracker } from "@foundry/catalog/components/tremor/tracker";
import { PAGES_VIEWED, SHARE, UPTIME, VisitsChart, thousands } from "../sections/charts";
import { KIBO_ITEMS } from "../sections/kibo";
import { TREMOR_ITEMS } from "../sections/tremor";
import { AUI_SECTIONS } from "../sections/aui";
import { ORIGIN_PARTICLE_ITEMS, ORIGIN_PRIMITIVE_ITEMS, OriginSpecimen } from "../sections/origin";
import type { Slot } from "../sections/later";
import { Motion } from "./parts";
import { K4_SOURCES } from "./index";

export interface GalleryItem {
  /** Unique within its source. */
  key: string;
  /** The caption: the component's name. */
  name: string;
  /** The registry item(s) it is drawn from. */
  item: string;
  wide?: boolean;
  /** Skips rendering while off screen on its own (a long, still specimen). */
  still?: boolean;
  /** The figure's accessible name, when the caption's would collide with a contract name. */
  label?: string;
  /** Mounted after the gallery's first paint (every item beyond K4's). */
  slot?: Slot;
  /** Rendered with the gallery (K4's items). */
  render?: () => ReactNode;
  /** A `foundry add` entry. */
  entry?: AddedItem;
}

export interface GalleryGroup {
  /** `foundry-gallery-group-<source>-<id>`. */
  id: string;
  title: string;
  /** The group's accessible name (K4's contract names assistant-ui's sections "assistant-ui: <section>"). */
  label: string;
  items: GalleryItem[];
}

export interface GallerySource {
  id: string;
  title: string;
  /** Where its items come from (the registry). */
  source: string;
  flavor: string;
  groups: GalleryGroup[];
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const noNav = (e: { preventDefault: () => void }) => e.preventDefault();

/** K4's Origin UI items (coss ui, Base UI), rendered with the gallery (each an OriginSpecimen: `foundry-origin-<name>`). */
const ORIGIN_K4_RAW: GalleryItem[] = [
  {
    key: "meter",
    name: "Meter",
    item: "@coss/meter",
    render: () => (
      <Meter value={62} className="max-w-64">
        <div className="flex items-center justify-between gap-2">
          <MeterLabel>Library storage</MeterLabel>
          <MeterValue />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    ),
  },
  {
    key: "kbd",
    name: "Kbd",
    item: "@coss/kbd",
    render: () => (
      <p className="fks-hint">
        Open the switcher with{" "}
        <KbdGroup>
          <Kbd>Ctrl</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </p>
    ),
  },
  {
    key: "breadcrumb",
    name: "Breadcrumb",
    item: "@coss/breadcrumb",
    render: () => (
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="#registries" onClick={noNav}>
              Library
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#registries" onClick={noNav}>
              Presets
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Neutral</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    ),
  },
  {
    key: "empty",
    name: "Empty",
    item: "@coss/empty",
    render: () => (
      <Empty className="px-4 py-6 md:py-6">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon name="palette" data-foundry-icon="decorative" />
          </EmptyMedia>
          <EmptyTitle>No saved themes</EmptyTitle>
          <EmptyDescription>Save an edited preset and it lands here.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    ),
  },
];

const ORIGIN_K4: GalleryItem[] = ORIGIN_K4_RAW.map((it) => ({
  ...it,
  render: () => <OriginSpecimen name={it.key}>{it.render?.()}</OriginSpecimen>,
}));

/**
 * Origin UI's 54 primitives in the snapshot's order (registries/coss/ui-2026-10-02.txt): K4's four render with the
 * gallery, the other 50 are slots (../sections/origin.tsx).
 */
function originPrimitives(): GalleryItem[] {
  const k4 = new Map(ORIGIN_K4.map((it) => [it.key, it]));
  const later = new Map(ORIGIN_PRIMITIVE_ITEMS.map((it) => [it.key, it]));
  return ORIGIN_PRIMITIVES.map(({ coss }) => {
    const mine = k4.get(coss);
    if (mine) return mine;
    const it = later.get(coss);
    if (!it) throw new Error(`no gallery specimen for the coss primitive ${coss}`);
    return { key: it.key, name: it.name, item: it.item, slot: it.slot, wide: it.wide };
  });
}

/** K4's Kibo UI items, rendered with the gallery; each specimen's root carries `foundry-kibo-<item>` (KIBO_K4 below). */
const KIBO_K4_RAW: GalleryItem[] = [
  {
    key: "status",
    name: "Status",
    item: "@kibo-ui/status",
    render: () => (
      <Motion>
        <div className="flex flex-wrap gap-2">
          {(["online", "degraded", "maintenance", "offline"] as const).map((s) => (
            <Status key={s} status={s}>
              <StatusIndicator />
              <StatusLabel />
            </Status>
          ))}
        </div>
      </Motion>
    ),
  },
  {
    key: "announcement",
    name: "Announcement",
    item: "@kibo-ui/announcement",
    render: () => (
      <Announcement>
        <AnnouncementTag>New</AnnouncementTag>
        <AnnouncementTitle>
          Registries follow your theme
          <Icon name="arrow-up-right" className="size-3.5 shrink-0" data-foundry-icon="decorative" />
        </AnnouncementTitle>
      </Announcement>
    ),
  },
  {
    key: "spinner",
    name: "Spinner",
    item: "@kibo-ui/spinner",
    render: () => (
      <Motion>
        <div className="flex items-center gap-4 text-foreground">
          <Spinner />
          <Spinner variant="throbber" />
          <Spinner variant="pinwheel" />
          <Spinner variant="circle-filled" />
        </div>
      </Motion>
    ),
  },
  {
    key: "avatar-stack",
    name: "Avatar stack",
    item: "@kibo-ui/avatar-stack",
    render: () => (
      <AvatarStack size={36}>
        {["SP", "AK", "JL", "MR"].map((who) => (
          <span key={who} className="fks-initials">
            {who}
          </span>
        ))}
      </AvatarStack>
    ),
  },
];

/**
 * K4's Kibo items with the per-item test id every other Kibo item carries (`foundry-kibo-<item>`, ../sections/kibo.tsx;
 * foundry-i7e: one id scheme for every registry item, read name by name).
 */
const KIBO_K4: GalleryItem[] = KIBO_K4_RAW.map((it) => ({
  ...it,
  render: () => <div data-testid={`foundry-kibo-${it.key}`}>{it.render?.()}</div>,
}));

/** K4's Tremor items (the bar chart first: K4 AC 6 reads the first foundry-tremor-chart in a pane). */
const TREMOR_K4: GalleryItem[] = [
  {
    key: "bar-chart",
    name: "Bar chart",
    item: "tremor/bar-chart",
    wide: true,
    render: () => (
      <div data-testid="foundry-tremor-bar-chart">
        <VisitsChart />
      </div>
    ),
  },
  {
    key: "donut-chart",
    name: "Donut chart",
    item: "tremor/donut-chart",
    render: () => (
      <div data-testid="foundry-tremor-donut-chart">
        <DonutChart className="mx-auto h-40" data={SHARE} category="name" value="visits" showLabel valueFormatter={thousands} />
      </div>
    ),
  },
  {
    key: "bar-list",
    name: "Bar list",
    item: "tremor/bar-list",
    still: true,
    render: () => (
      <div data-testid="foundry-tremor-bar-list">
        <BarList data={PAGES_VIEWED} valueFormatter={thousands} />
      </div>
    ),
  },
  {
    key: "tracker",
    name: "Tracker",
    item: "tremor/tracker",
    still: true,
    render: () => (
      <div data-testid="foundry-tremor-tracker">
        <Tracker data={UPTIME} hoverEffect />
      </div>
    ),
  },
];

const fromList = (list: readonly { name: string; item: string; slot: Slot; wide?: boolean }[]): GalleryItem[] =>
  list.map(({ name, item, slot, wide }) => ({ key: item, name, item, slot, wide }));

/** The `foundry add` entries for one source. */
const addedFor = (group: string): GalleryItem[] =>
  added.filter((a) => a.group === group).map((a) => ({ key: `added-${a.name}`, name: a.name, item: a.item, entry: a }));

/** A group holding a whole source, or what `foundry add` brought to it. */
function group(source: string, id: string, title: string, items: GalleryItem[]): GalleryGroup {
  return { id, title, label: `${source}: ${title}`, items };
}

function withAdded(src: Omit<GallerySource, "groups"> & { groups: GalleryGroup[] }): GallerySource {
  const more = addedFor(src.id);
  return more.length ? { ...src, groups: [...src.groups, group(src.title, "added", "Added with foundry add", more)] } : src;
}

const title = (id: string) => K4_SOURCES.find((s) => s.id === id)!.title;

/** Every source the gallery shows, in order: K4's four, then the sources `foundry add` brought. */
export function gallerySources(): GallerySource[] {
  const k4: GallerySource[] = [
    withAdded({
      id: "origin",
      title: title("origin"),
      source: "@coss",
      flavor: "patched",
      // Origin UI's whole set (foundry-qwt): the 54 primitives, then the 510 particles by family (54 groups).
      groups: [
        group(title("origin"), "primitives", "Primitives", originPrimitives()),
        ...ORIGIN_PARTICLE_ITEMS.map(({ family, title: t, items }) =>
          group(title("origin"), `p-${family}`, `${t} particles`, items.map(({ key, name, item, slot, wide }) => ({ key, name, item, slot, wide }))),
        ),
      ],
    }),
    withAdded({
      id: "kibo",
      title: title("kibo"),
      source: "@kibo-ui",
      flavor: "patched",
      groups: [group(title("kibo"), "components", "Components", [...KIBO_K4, ...fromList(KIBO_ITEMS)])],
    }),
    withAdded({
      id: "tremor",
      title: title("tremor"),
      source: "tremor-charts.json (local)",
      flavor: "patched",
      groups: [group(title("tremor"), "components", "Charts and components", [...TREMOR_K4, ...fromList(TREMOR_ITEMS)])],
    }),
    withAdded({
      id: "assistant",
      title: title("assistant"),
      source: "r.assistant-ui.com/styles/base-vega",
      flavor: "patched",
      // the owner's sections, in his order; K4's chat thread (under AUI connected) renders with the gallery.
      groups: AUI_SECTIONS.map((sec) => ({
        id: slug(sec.title),
        title: sec.title,
        label: `assistant-ui: ${sec.title}`,
        items: sec.items.map(({ slug: s, name, item, slot, Specimen, wide, label }) => ({
          key: s,
          name,
          item,
          wide,
          label,
          ...(slot ? { slot } : { render: () => renderComponent(Specimen) }),
        })),
      })),
    }),
  ];
  const k4ids = new Set(k4.map((s) => s.id));
  const others = [...new Set(added.map((a) => a.group))].filter((g) => !k4ids.has(g));
  const more: GallerySource[] = others.map((g) => {
    const first = added.find((a) => a.group === g)!;
    return { id: g, title: first.groupTitle, source: first.registry, flavor: "foundry add", groups: [group(first.groupTitle, "added", "Added with foundry add", addedFor(g))] };
  });
  return [...k4, ...more];
}

function renderComponent(C: ComponentType | undefined): ReactNode {
  return C ? <C /> : null;
}

/** How many items a source (or a group) holds. */
export const countItems = (groups: readonly GalleryGroup[]) => groups.reduce((n, g) => n + g.items.length, 0);
