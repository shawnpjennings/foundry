"use client"

// Catalog icons through Iconify (U7, foundry-ldf; I-22). Every icon in the catalog and the preview is one glyph
// name from GLYPHS, drawn from the icon set the bundle chooses (`icons.library`: lucide, tabler or ph, prefix
// per Iconify) with @iconify/react, so the rendered svg carries `iconify iconify--<prefix>`. With library
// `none`, decorative icons are hidden (families.css, `[data-icons="none"]`) and functional ones keep Lucide.
//
// Call sites mark each icon `data-foundry-icon="decorative"` (sits beside text that already says it) or
// `"functional"` (carries meaning on its own); the mark is forwarded to the svg. Until the glyph's data is
// there (Iconify's API, api.iconify.design, answers asynchronously; or it is blocked), a placeholder of the same
// box stands in: an svg with the same classes, so a container's `[&_svg]` sizing applies to it too and nothing
// moves when the glyph arrives. It carries `data-foundry-icon-placeholder`.
//
// Exported (E7): the registry compiles `useCatalog()` in, so a shipped component draws from the bundle's set.
import type { ComponentProps, CSSProperties } from "react"
import { Icon as Iconify, type IconifyIconProps } from "@iconify/react"

import { useCatalog } from "@foundry/catalog/components/catalog-provider"

/** The icon sets a bundle can choose (Iconify prefixes); `none` draws functional icons from the first. */
export const ICON_SETS = ["lucide", "tabler", "ph"] as const
export type IconSet = (typeof ICON_SETS)[number]

const glyph = (lucide: string, tabler: string, ph: string) => ({ lucide, tabler, ph }) as const

/** One name per meaning, and the icon each set draws for it (all checked against api.iconify.design). */
export const GLYPHS = {
  check: glyph("check", "check", "check"),
  minus: glyph("minus", "minus", "minus"),
  x: glyph("x", "x", "x"),
  "chevron-down": glyph("chevron-down", "chevron-down", "caret-down"),
  "chevron-up": glyph("chevron-up", "chevron-up", "caret-up"),
  "chevron-left": glyph("chevron-left", "chevron-left", "caret-left"),
  "chevron-right": glyph("chevron-right", "chevron-right", "caret-right"),
  more: glyph("ellipsis", "dots", "dots-three"),
  "arrow-up": glyph("arrow-up", "arrow-up", "arrow-up"),
  "arrow-up-right": glyph("arrow-up-right", "arrow-up-right", "arrow-up-right"),
  spinner: glyph("loader-circle", "loader-2", "spinner-gap"),
  throbber: glyph("loader", "loader", "spinner"),
  pinwheel: glyph("loader-pinwheel", "loader-3", "circle-notch"),
  copy: glyph("copy", "copy", "copy"),
  terminal: glyph("terminal", "terminal", "terminal"),
  download: glyph("download", "download", "download-simple"),
  palette: glyph("palette", "palette", "palette"),
  chart: glyph("chart-column", "chart-bar", "chart-bar"),
  bell: glyph("bell", "bell", "bell"),
  "folder-plus": glyph("folder-plus", "folder-plus", "folder-plus"),
  home: glyph("house", "home", "house"),
  layers: glyph("layers", "stack-2", "stack"),
  search: glyph("search", "search", "magnifying-glass"),
  settings: glyph("settings", "settings", "gear"),
  users: glyph("users", "users", "users"),
  trash: glyph("trash", "trash", "trash"),
  // shadcn core, the whole set (foundry-77j): toast and sonner status marks, the sidebar trigger, the scroller's jump
  "circle-check": glyph("circle-check", "circle-check", "check-circle"),
  info: glyph("info", "info-circle", "info"),
  "triangle-alert": glyph("triangle-alert", "alert-triangle", "warning"),
  "octagon-x": glyph("octagon-x", "alert-octagon", "warning-octagon"),
  "arrow-down": glyph("arrow-down", "arrow-down", "arrow-down"),
  "panel-left": glyph("panel-left", "layout-sidebar", "sidebar-simple"),
  // Kibo UI, the whole set (foundry-mnp): its items' lucide icons, each checked on api.iconify.design for the three sets
  "chevrons-up-down": glyph("chevrons-up-down", "selector", "caret-up-down"),
  file: glyph("file", "file", "file"),
  folder: glyph("folder", "folder", "folder"),
  "folder-open": glyph("folder-open", "folder-open", "folder-open"),
  pause: glyph("pause", "player-pause", "pause"),
  play: glyph("play", "player-play", "play"),
  volume: glyph("volume-2", "volume", "speaker-high"),
  "volume-off": glyph("volume-x", "volume-off", "speaker-x"),
  pipette: glyph("pipette", "color-picker", "eyedropper"),
  plus: glyph("plus", "plus", "plus"),
  star: glyph("star", "star", "star"),
  // a picked rating star: Lucide's outline star filled by the item's `fill-current` (Lucide has no filled star);
  // Tabler and Phosphor draw the filled one
  "star-filled": glyph("star", "star-filled", "star-fill"),
  crop: glyph("crop", "crop", "crop"),
  "rotate-ccw": glyph("rotate-ccw", "rotate", "arrow-counter-clockwise"),
  "arrow-left": glyph("arrow-left", "arrow-left", "arrow-left"),
  "arrow-right": glyph("arrow-right", "arrow-right", "arrow-right"),
  bold: glyph("bold", "bold", "text-b"),
  bolt: glyph("bolt", "bolt", "lightning"),
  "check-square": glyph("square-check", "square-check", "check-square"),
  code: glyph("code", "code", "code"),
  columns: glyph("columns-2", "columns", "columns"),
  "more-vertical": glyph("ellipsis-vertical", "dots-vertical", "dots-three-vertical"),
  "external-link": glyph("external-link", "external-link", "arrow-square-out"),
  "heading-1": glyph("heading-1", "h-1", "text-h-one"),
  "heading-2": glyph("heading-2", "h-2", "text-h-two"),
  "heading-3": glyph("heading-3", "h-3", "text-h-three"),
  italic: glyph("italic", "italic", "text-italic"),
  list: glyph("list", "list", "list-bullets"),
  "list-ordered": glyph("list-ordered", "list-numbers", "list-numbers"),
  "remove-formatting": glyph("remove-formatting", "clear-formatting", "text-t-slash"),
  rows: glyph("rows-2", "layout-rows", "rows"),
  strikethrough: glyph("strikethrough", "strikethrough", "text-strikethrough"),
  subscript: glyph("subscript", "subscript", "text-subscript"),
  superscript: glyph("superscript", "superscript", "text-superscript"),
  "table-cells-merge": glyph("table-cells-merge", "arrows-join", "arrows-merge"),
  "table-columns-split": glyph("table-columns-split", "arrows-split", "arrows-split"),
  table: glyph("table", "table", "table"),
  text: glyph("text", "letter-t", "text-t"),
  "text-quote": glyph("text-quote", "quote", "quotes"),
  underline: glyph("underline", "underline", "text-underline"),
  "grip-vertical": glyph("grip-vertical", "grip-vertical", "dots-six-vertical"),
  upload: glyph("upload", "upload", "upload-simple"),
  monitor: glyph("monitor", "device-desktop", "monitor"),
  moon: glyph("moon", "moon", "moon"),
  sun: glyph("sun", "sun", "sun"),
  // Tremor, the whole set (foundry-eh9): its Remix icons, each checked on api.iconify.design for the three sets
  calendar: glyph("calendar", "calendar", "calendar-blank"),
  "chevrons-left": glyph("chevrons-left", "chevrons-left", "caret-double-left"),
  "chevrons-right": glyph("chevrons-right", "chevrons-right", "caret-double-right"),
  circle: glyph("circle", "circle", "circle"),
  "circle-dot": glyph("circle-dot", "circle-dot", "radio-button"),
  "circle-x": glyph("circle-x", "circle-x", "x-circle"),
  "circle-alert": glyph("circle-alert", "alert-circle", "warning-circle"),
  eye: glyph("eye", "eye", "eye"),
  "eye-off": glyph("eye-off", "eye-off", "eye-slash"),
  // assistant-ui, the owner's set (foundry-d16): its items' lucide icons, each checked on api.iconify.design for the three sets
  archive: glyph("archive", "archive", "archive"),
  "audio-lines": glyph("audio-lines", "wave-sine", "waveform"),
  ban: glyph("ban", "ban", "prohibit"),
  bookmark: glyph("bookmark", "bookmark", "bookmark-simple"),
  bot: glyph("bot", "robot", "robot"),
  braces: glyph("braces", "braces", "brackets-curly"),
  brain: glyph("brain", "brain", "brain"),
  "circle-minus": glyph("circle-minus", "circle-minus", "minus-circle"),
  "circle-slash": glyph("circle-slash", "circle-off", "prohibit-inset"),
  clock: glyph("clock", "clock", "clock"),
  "cloud-off": glyph("cloud-off", "cloud-off", "cloud-slash"),
  database: glyph("database", "database", "database"),
  "file-archive": glyph("file-archive", "file-zip", "file-zip"),
  "file-image": glyph("file-image", "file-type-jpg", "file-image"),
  "file-text": glyph("file-text", "file-text", "file-text"),
  history: glyph("rotate-ccw-clock", "history", "clock-counter-clockwise"),
  image: glyph("image", "photo", "image"),
  "image-off": glyph("image-off", "photo-off", "image-broken"),
  key: glyph("key-round", "key", "key"),
  link: glyph("link", "link", "link"),
  maximize: glyph("maximize", "maximize", "corners-out"),
  "maximize-2": glyph("maximize-2", "arrows-maximize", "arrows-out"),
  "message-circle": glyph("message-circle", "message-circle", "chat-circle"),
  mic: glyph("mic", "microphone", "microphone"),
  "mic-off": glyph("mic-off", "microphone-off", "microphone-slash"),
  pointer: glyph("mouse-pointer-2", "pointer", "cursor"),
  music: glyph("music", "music", "music-note"),
  paperclip: glyph("paperclip", "paperclip", "paperclip"),
  pencil: glyph("pencil", "pencil", "pencil-simple"),
  "pencil-line": glyph("pencil-line", "pencil-minus", "pencil-line"),
  phone: glyph("phone", "phone", "phone"),
  "phone-off": glyph("phone-off", "phone-off", "phone-x"),
  pin: glyph("pin", "pin", "push-pin"),
  plug: glyph("plug", "plug", "plug"),
  "plug-zap": glyph("plug-zap", "plug-connected", "plugs-connected"),
  quote: glyph("quote", "quote", "quotes"),
  refresh: glyph("refresh-cw", "refresh", "arrows-clockwise"),
  "rotate-cw": glyph("rotate-cw", "rotate-clockwise", "arrow-clockwise"),
  server: glyph("server", "server", "hard-drives"),
  shield: glyph("shield", "shield", "shield"),
  "shield-alert": glyph("shield-alert", "shield-exclamation", "shield-warning"),
  sparkles: glyph("sparkles", "sparkles", "sparkle"),
  square: glyph("square", "square", "square"),
  "thumbs-down": glyph("thumbs-down", "thumb-down", "thumbs-down"),
  "thumbs-up": glyph("thumbs-up", "thumb-up", "thumbs-up"),
  user: glyph("user", "user", "user"),
  video: glyph("video", "video", "video-camera"),
  wrench: glyph("wrench", "tool", "wrench"),
  // Origin UI, the whole set (foundry-qwt): its primitives' and particles' lucide icons, each checked on
  // api.iconify.design for the three sets (2026-10-04)
  "align-center": glyph("align-center", "align-center", "text-align-center"),
  "align-left": glyph("align-left", "align-left", "text-align-left"),
  "align-right": glyph("align-right", "align-right", "text-align-right"),
  book: glyph("book", "book", "book"),
  box: glyph("box", "box", "cube"),
  cable: glyph("cable", "plug-connected", "plugs"),
  "circle-help": glyph("circle-question-mark", "help-circle", "question"),
  component: glyph("component", "components", "puzzle-piece"),
  "corner-down-left": glyph("corner-down-left", "corner-down-left", "arrow-elbow-down-left"),
  "corner-up-left": glyph("corner-up-left", "corner-up-left", "arrow-bend-up-left"),
  "dollar-sign": glyph("dollar-sign", "currency-dollar", "currency-dollar"),
  edit: glyph("square-pen", "edit", "note-pencil"),
  files: glyph("files", "files", "files"),
  film: glyph("film", "movie", "film-strip"),
  folders: glyph("folders", "folders", "folders"),
  funnel: glyph("funnel", "filter", "funnel"),
  "git-fork": glyph("git-fork", "git-fork", "git-fork"),
  globe: glyph("globe", "world", "globe"),
  inbox: glyph("inbox", "inbox", "tray"),
  mail: glyph("mail", "mail", "envelope"),
  "map-pin": glyph("map-pin", "map-pin", "map-pin"),
  "panels-top-left": glyph("panels-top-left", "layout-dashboard", "layout"),
  percent: glyph("percent", "percentage", "percent"),
  "plane-takeoff": glyph("plane-takeoff", "plane-departure", "airplane-takeoff"),
  printer: glyph("printer", "printer", "printer"),
  "qr-code": glyph("qr-code", "qrcode", "qr-code"),
  route: glyph("route", "route", "path"),
  save: glyph("save", "device-floppy", "floppy-disk"),
  share: glyph("share", "share-2", "export"),
  "share-network": glyph("share-2", "share", "share-network"),
  "skip-back": glyph("skip-back", "player-skip-back", "skip-back"),
  "skip-forward": glyph("skip-forward", "player-skip-forward", "skip-forward"),
  "user-plus": glyph("user-round-plus", "user-plus", "user-plus"),
  zap: glyph("zap", "bolt", "lightning"),
  "zoom-in": glyph("zoom-in", "zoom-in", "magnifying-glass-plus"),
  "zoom-out": glyph("zoom-out", "zoom-out", "magnifying-glass-minus"),
} as const
export type IconGlyph = keyof typeof GLYPHS

/** The set a library setting draws from: the set itself, or Lucide for `none` and anything unknown. */
export function iconSet(library: string | undefined): IconSet {
  return (ICON_SETS as readonly string[]).includes(library ?? "") ? (library as IconSet) : "lucide"
}

/** `<prefix>:<name>` for a glyph in a library. */
export function iconName(glyphName: IconGlyph, library: string | undefined): string {
  const set = iconSet(library)
  return `${set}:${GLYPHS[glyphName][set]}`
}

/** SVG props, minus the ones Iconify reads as its own (mode, rotate, flip, inline, …). */
type SvgProps = Omit<ComponentProps<"svg">, "ref" | "name" | keyof IconifyIconProps>

export interface IconProps extends SvgProps {
  name: IconGlyph
  /** Width and height (px, or any CSS length); 24 by default, and a class or a container rule wins. */
  size?: number | string
  /**
   * The svg's id. Iconify's props include `id` (it also prefixes the ids inside the glyph with it), so SvgProps left it
   * out and an icon or a spinner could not be given one in TypeScript (foundry-sak: the proof page's
   * `<Spinner id="proof-spinner" />`).
   */
  id?: string
  /**
   * Hidden (an svg attribute here, not React's SVG typing): the export marks every decorative icon `hidden` when the
   * bundle's icon library is `none` (registry/transform.ts); an exported RawBlock project reported a type error for each
   * such icon (182 errors outside the proof page against 35 for Neutral; foundry-sak's run).
   */
  hidden?: boolean
}

export function Icon({ name, size = 24, style, ...props }: IconProps) {
  const { icons } = useCatalog()
  const labelled = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined
  const a11y = labelled ? { "aria-hidden": false as const } : {}
  return (
    <Iconify
      ssr
      icon={iconName(name, icons)}
      width={size}
      height={size}
      style={style}
      {...a11y}
      {...props}
      fallback={<Placeholder size={size} style={style} {...props} />}
    />
  )
}

/** The glyph's box while its data is not there: a faint dashed square, same classes and size. */
function Placeholder({ size, ...props }: Omit<IconProps, "name"> & { style?: CSSProperties }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      data-foundry-icon-placeholder=""
      {...props}
    >
      <rect x="4" y="4" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" opacity="0.45" />
    </svg>
  )
}

/**
 * Register icon data up front (Iconify's `addCollection`): a host that ships a set with the page (the studio ships
 * Lucide, the default set) draws it without asking the API. Same Iconify instance as the icons above.
 */
export { addCollection as addIconData } from "@iconify/react"
