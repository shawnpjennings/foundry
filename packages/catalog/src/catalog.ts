// The catalog as data (CONTRACT § Catalog): one entry per component in packages/catalog, with the
// family it belongs to (ACCEPTANCE K1 scope, kebab case), where it came from and its license.
// E7 compares the registry export to this list. K1: shadcn@4.21.0, style base-vega (Base UI).
// It imports data only (./added.json, ./origin-items.ts: Origin UI's whole set, generated from the coss snapshots).
//
// Items installed with `foundry add` (E9, foundry-sdm) are ./added.json, written by the CLI: each is a catalog
// entry (so the registry export ships it) plus what the kitchen sink's Registries section shows for it (its
// source's group, the address it came from, flavor, patch, date). Hand-installed items stay in the list below.
import addedItems from "./added.json";
import { ORIGIN_PARTICLES, ORIGIN_PRIMITIVES, particleFamily } from "./origin-items";

/** Where a component came from: shadcn core, one of K4's registries, or a source `foundry add` named (its group). */
export type CatalogSource = "core" | "origin" | "kibo" | "tremor" | "assistant-ui" | (string & {});

export interface CatalogEntry {
  /** Component name = its shadcn registry item name (and, for core items, its file under src/components/ui). */
  name: string;
  family: string;
  source: CatalogSource;
  license: string;
  /** Source file under src/components, for items outside ui/ (registry installs, K4). */
  path?: string;
}

/** An item `foundry add` installed (E9): its catalog entry plus its kitchen-sink entry. */
export interface AddedItem extends CatalogEntry {
  path: string;
  /** What was asked for: `@name/item`, a registry item URL or a file. */
  item: string;
  /** The kitchen sink's Registries group (`foundry-reg-<group>`): K4's own for its sources, else `@name` or the host. */
  group: string;
  /** The group's heading and its source line, for a group K4 does not show. */
  groupTitle: string;
  registry: string;
  /** Base UI · patched · Radix (docs/registries.md's flavor column). */
  flavor: string;
  /** What Foundry changed (docs/registries.md's patch column). */
  patch: string;
  /** Installed files, repo-relative. */
  files: string[];
  /** YYYY-MM-DD. */
  date: string;
}

/** Items added with `foundry add`, in the order they were added (./added.json). */
export const added: readonly AddedItem[] = addedItems as AddedItem[];

const core = (name: string, family: string): CatalogEntry => ({ name, family, source: "core", license: "MIT" });
const from = (source: Exclude<CatalogSource, "core">, license: string) => (name: string, family: string, path: string): CatalogEntry =>
  ({ name, family, source, license, path });
// coss ui (Origin UI's home): the repo defaults to AGPL-3.0, but apps/ui (the registry these come from) is
// MIT per its LICENSING.md. Kibo UI (now shadcnblocks/kibo) and assistant-ui are MIT; Tremor Raw is Apache-2.0.
const origin = from("origin", "MIT");
/** K4's four Origin items, listed by hand below (their names and order predate the whole set). */
const K4_ORIGIN = new Set(["meter", "kbd", "breadcrumb", "empty"]);
const kibo = from("kibo", "MIT");
const tremor = from("tremor", "Apache-2.0");
const assistant = from("assistant-ui", "MIT");

export const catalog: CatalogEntry[] = [
  core("button", "button"),
  core("card", "card"),
  core("input", "input"),
  core("label", "input"),
  core("field", "input"),
  core("textarea", "textarea"),
  core("select", "select"),
  core("checkbox", "checkbox"),
  core("radio-group", "radio"),
  core("switch", "switch"),
  core("slider", "slider"),
  core("toggle", "chip"),
  core("badge", "badge"),
  core("alert", "alert"),
  core("tooltip", "tooltip"),
  core("item", "list"),
  core("separator", "separator"),
  // K2 — catalog extended (foundry-uzl): shadcn@4.21.0 base-vega, plus Foundry's own Blockquote. The List
  // family is `item` above (ItemGroup is the list, Item its rows).
  core("tabs", "tabs"),
  core("table", "table"),
  core("dialog", "dialog"),
  core("dropdown-menu", "dropdown-menu"),
  core("chart", "chart"),
  core("avatar", "avatar"),
  core("progress", "progress"),
  core("blockquote", "blockquote"),
  // shadcn core, the whole set (foundry-77j, 2026-10-02): every other registry:ui item of the base-vega index
  // (registries/shadcn/items-2026-10-02.txt, 63 names), installed with shadcn@4.21.0 and adapted to the tokens
  // (docs/registries.md § shadcn core). `form` is the one name with nothing to install: its base-vega item has no files.
  core("accordion", "accordion"),
  core("alert-dialog", "dialog"),
  core("aspect-ratio", "aspect-ratio"),
  core("breadcrumb", "breadcrumb"),
  core("button-group", "button"),
  core("calendar", "calendar"),
  core("carousel", "carousel"),
  core("collapsible", "collapsible"),
  core("combobox", "combobox"),
  core("command", "command"),
  core("context-menu", "dropdown-menu"),
  core("direction", "direction"),
  core("drawer", "sheet"),
  core("empty", "empty"),
  core("hover-card", "popover"),
  core("input-group", "input"),
  core("input-otp", "input"),
  core("kbd", "kbd"),
  core("menubar", "dropdown-menu"),
  core("native-select", "select"),
  core("navigation-menu", "navigation-menu"),
  core("pagination", "pagination"),
  core("popover", "popover"),
  core("resizable", "resizable"),
  core("scroll-area", "scroll-area"),
  core("sheet", "sheet"),
  core("sidebar", "sidebar"),
  core("skeleton", "skeleton"),
  core("sonner", "toast"),
  core("spinner", "spinner"),
  core("toast", "toast"),
  core("toggle-group", "chip"),
  // shadcn's chat set (base-vega)
  core("attachment", "chat"),
  core("bubble", "chat"),
  core("marker", "chat"),
  core("message", "chat"),
  core("message-scroller", "chat"),
  core("questionnaire", "chat"),

  // K4 — Origin UI via coss ui (@coss, Base UI), components/origin. Since foundry-77j shadcn core has its own kbd,
  // breadcrumb, empty and spinner (above), so these four take their source's prefix, as `foundry add` names a taken
  // name (`<group>-<name>`): an item's name is its file in design/registry/, and two items cannot share one.
  origin("meter", "meter", "origin/meter.tsx"),
  origin("origin-kbd", "kbd", "origin/kbd.tsx"),
  origin("origin-breadcrumb", "breadcrumb", "origin/breadcrumb.tsx"),
  origin("origin-empty", "empty", "origin/empty.tsx"),
  // Origin UI, the whole set (foundry-qwt, 2026-10-04; the owner: all 510 particles): coss ui's other 50 primitives and its
  // 510 particles (Origin's comps), name by name from registries/coss/*.txt (./origin-items.ts, generated), installed with
  // shadcn@4.21.0 into components/origin and adapted to the tokens (docs/registries.md § Origin UI). A primitive whose name
  // shadcn core has takes its source's prefix; a particle keeps its coss name.
  ...ORIGIN_PRIMITIVES.filter((p) => !K4_ORIGIN.has(p.coss)).map((p) => origin(p.name, p.family, `origin/${p.coss}.tsx`)),
  ...ORIGIN_PARTICLES.map((n) => origin(n, particleFamily(n), `origin/particles/${n}.tsx`)),
  // K4 — Kibo UI (@kibo-ui), components/kibo-ui
  kibo("status", "chip-status", "kibo-ui/status/index.tsx"),
  kibo("announcement", "badge", "kibo-ui/announcement/index.tsx"),
  kibo("kibo-spinner", "spinner", "kibo-ui/spinner/index.tsx"),
  kibo("avatar-stack", "avatar", "kibo-ui/avatar-stack/index.tsx"),
  // Kibo UI, the whole set (foundry-mnp, 2026-10-03): every other registry:ui item of www.kibo-ui.com/r/registry.json
  // (registries/kibo/items-2026-10-02.txt, 40 names), installed with shadcn@4.21.0 and adapted to the tokens; the 13
  // that used Radix are ported to Base UI (docs/registries.md § Kibo UI). calendar, combobox and table take their
  // source's prefix: shadcn core has those names (an item's name is its file in design/registry/). kanban joined after
  // E9's test took a local fixture item instead of @kibo-ui/kanban (decision 19).
  kibo("banner", "alert", "kibo-ui/banner/index.tsx"),
  kibo("kibo-calendar", "calendar", "kibo-ui/calendar/index.tsx"),
  kibo("choicebox", "radio", "kibo-ui/choicebox/index.tsx"),
  kibo("code-block", "code", "kibo-ui/code-block/index.tsx"),
  kibo("color-picker", "color-picker", "kibo-ui/color-picker/index.tsx"),
  kibo("kibo-combobox", "combobox", "kibo-ui/combobox/index.tsx"),
  kibo("comparison", "media", "kibo-ui/comparison/index.tsx"),
  kibo("contribution-graph", "chart", "kibo-ui/contribution-graph/index.tsx"),
  kibo("credit-card", "card", "kibo-ui/credit-card/index.tsx"),
  kibo("cursor", "cursor", "kibo-ui/cursor/index.tsx"),
  kibo("deck", "card", "kibo-ui/deck/index.tsx"),
  kibo("dialog-stack", "dialog", "kibo-ui/dialog-stack/index.tsx"),
  kibo("dropzone", "input", "kibo-ui/dropzone/index.tsx"),
  kibo("editor", "editor", "kibo-ui/editor/index.tsx"),
  kibo("gantt", "timeline", "kibo-ui/gantt/index.tsx"),
  kibo("glimpse", "popover", "kibo-ui/glimpse/index.tsx"),
  kibo("image-crop", "media", "kibo-ui/image-crop/index.tsx"),
  kibo("image-zoom", "media", "kibo-ui/image-zoom/index.tsx"),
  kibo("kanban", "board", "kibo-ui/kanban/index.tsx"),
  kibo("list", "board", "kibo-ui/list/index.tsx"),
  kibo("marquee", "marquee", "kibo-ui/marquee/index.tsx"),
  kibo("mini-calendar", "calendar", "kibo-ui/mini-calendar/index.tsx"),
  kibo("pill", "badge", "kibo-ui/pill/index.tsx"),
  kibo("qr-code", "media", "kibo-ui/qr-code/index.tsx"),
  kibo("rating", "rating", "kibo-ui/rating/index.tsx"),
  kibo("reel", "media", "kibo-ui/reel/index.tsx"),
  kibo("relative-time", "time", "kibo-ui/relative-time/index.tsx"),
  kibo("sandbox", "code", "kibo-ui/sandbox/index.tsx"),
  kibo("snippet", "code", "kibo-ui/snippet/index.tsx"),
  kibo("stories", "media", "kibo-ui/stories/index.tsx"),
  kibo("kibo-table", "table", "kibo-ui/table/index.tsx"),
  kibo("tags", "combobox", "kibo-ui/tags/index.tsx"),
  kibo("theme-switcher", "chip", "kibo-ui/theme-switcher/index.tsx"),
  kibo("ticker", "list", "kibo-ui/ticker/index.tsx"),
  kibo("tree", "list", "kibo-ui/tree/index.tsx"),
  kibo("video-player", "media", "kibo-ui/video-player/index.tsx"),
  // K4 — Tremor Raw (local registry item registries/tremor/tremor-charts.json), components/tremor
  tremor("bar-chart", "chart", "tremor/bar-chart.tsx"),
  tremor("donut-chart", "chart", "tremor/donut-chart.tsx"),
  tremor("bar-list", "chart", "tremor/bar-list.tsx"),
  tremor("tracker", "chart", "tremor/tracker.tsx"),
  // Tremor, the whole set (foundry-eh9, 2026-10-03): every other component of Tremor Raw's src/components at ca4d588
  // (registries/tremor/components-ca4d588.txt, 39 names), in the same local item, adapted to the tokens; the Radix ones
  // ported to Base UI (docs/registries.md § Tremor). The 22 whose names shadcn core has take their source's prefix (an
  // item's name is its file in design/registry/); their files are components/tremor/<name>.tsx all the same. Toast's
  // item starts at the toaster, which imports the toast and its hook, so the export ships all three.
  tremor("area-chart", "chart", "tremor/area-chart.tsx"),
  tremor("line-chart", "chart", "tremor/line-chart.tsx"),
  tremor("combo-chart", "chart", "tremor/combo-chart.tsx"),
  tremor("spark-chart", "chart", "tremor/spark-chart.tsx"),
  tremor("category-bar", "chart", "tremor/category-bar.tsx"),
  tremor("progress-bar", "progress", "tremor/progress-bar.tsx"),
  tremor("progress-circle", "progress", "tremor/progress-circle.tsx"),
  tremor("callout", "alert", "tremor/callout.tsx"),
  tremor("tremor-calendar", "calendar", "tremor/calendar.tsx"),
  tremor("date-picker", "calendar", "tremor/date-picker.tsx"),
  tremor("radio-card-group", "radio", "tremor/radio-card-group.tsx"),
  tremor("tab-navigation", "tabs", "tremor/tab-navigation.tsx"),
  tremor("tremor-accordion", "accordion", "tremor/accordion.tsx"),
  tremor("tremor-badge", "badge", "tremor/badge.tsx"),
  tremor("tremor-button", "button", "tremor/button.tsx"),
  tremor("tremor-card", "card", "tremor/card.tsx"),
  tremor("tremor-checkbox", "checkbox", "tremor/checkbox.tsx"),
  tremor("tremor-dialog", "dialog", "tremor/dialog.tsx"),
  tremor("divider", "separator", "tremor/divider.tsx"),
  tremor("tremor-drawer", "sheet", "tremor/drawer.tsx"),
  tremor("tremor-dropdown-menu", "dropdown-menu", "tremor/dropdown-menu.tsx"),
  tremor("tremor-input", "input", "tremor/input.tsx"),
  tremor("tremor-label", "input", "tremor/label.tsx"),
  tremor("tremor-popover", "popover", "tremor/popover.tsx"),
  tremor("tremor-radio-group", "radio", "tremor/radio-group.tsx"),
  tremor("tremor-select", "select", "tremor/select.tsx"),
  tremor("select-native", "select", "tremor/select-native.tsx"),
  tremor("tremor-slider", "slider", "tremor/slider.tsx"),
  tremor("tremor-switch", "switch", "tremor/switch.tsx"),
  tremor("tremor-table", "table", "tremor/table.tsx"),
  tremor("tremor-tabs", "tabs", "tremor/tabs.tsx"),
  tremor("tremor-textarea", "textarea", "tremor/textarea.tsx"),
  tremor("tremor-toast", "toast", "tremor/toaster.tsx"),
  tremor("tremor-toggle", "chip", "tremor/toggle.tsx"),
  tremor("tremor-tooltip", "tooltip", "tremor/tooltip.tsx"),
  // K4 — assistant-ui (r.assistant-ui.com/styles/base-vega), components/assistant-ui
  assistant("markdown-text", "chat", "assistant-ui/elements/markdown-text.tsx"),
  assistant("approval-card", "chat", "assistant-ui/elements/approval-card.tsx"),
  assistant("code-diff", "chat", "assistant-ui/elements/code-diff.tsx"),
  assistant("terminal-block", "chat", "assistant-ui/elements/terminal-block.tsx"),
  assistant("tooltip-icon-button", "button-ghost", "assistant-ui/elements/tooltip-icon-button.tsx"),
  // assistant-ui, the owner's set (foundry-d16, 2026-10-03): every registry item his 149 elements install
  // (registries/assistant-ui/chosen-elements-2026-10-02.txt; the map: registries/assistant-ui/chosen-elements-map.md), from
  // r.assistant-ui.com/styles/base-vega, adapted to the tokens (docs/registries.md § assistant-ui). An item's name is its
  // registry name (an item's name is its file in design/registry/); `attachment` takes its source's prefix, as
  // `foundry add` names a taken name: shadcn core has an attachment.
  assistant("agent-status", "chat", "assistant-ui/elements/agent-status.aui.tsx"),
  assistant("assistant-modal", "chat", "assistant-ui/elements/assistant-modal.aui.tsx"),
  assistant("assistant-sidebar", "chat", "assistant-ui/elements/assistant-sidebar.aui.tsx"),
  assistant("assistant-attachment", "chat", "assistant-ui/elements/attachment.aui.tsx"),
  assistant("composer-trigger-popover", "chat", "assistant-ui/elements/composer-trigger-popover.aui.tsx"),
  assistant("context-display", "chat", "assistant-ui/elements/context-display.aui.tsx"),
  assistant("conversation-map", "chat", "assistant-ui/elements/conversation-map.aui.tsx"),
  assistant("directive-text", "chat", "assistant-ui/elements/directive-text.aui.tsx"),
  assistant("elements-activity-graph", "chat", "assistant-ui/elements/activity-graph.tsx"),
  assistant("elements-agent-card", "chat", "assistant-ui/elements/agent-card.tsx"),
  assistant("elements-agent-handoff", "chat", "assistant-ui/elements/agent-handoff.tsx"),
  assistant("elements-agent-plan", "chat", "assistant-ui/elements/agent-plan.tsx"),
  assistant("elements-agent-status", "chat", "assistant-ui/elements/agent-status.tsx"),
  assistant("elements-artifact-card", "chat", "assistant-ui/elements/artifact-card.tsx"),
  assistant("elements-background-inbox", "chat", "assistant-ui/elements/background-inbox.tsx"),
  assistant("elements-canvas-split", "chat", "assistant-ui/elements/canvas-split.tsx"),
  assistant("elements-chart", "chat", "assistant-ui/elements/chart.tsx"),
  assistant("elements-chat-panel", "chat", "assistant-ui/elements/chat-panel.tsx"),
  assistant("elements-checkpoint-history", "chat", "assistant-ui/elements/checkpoint-history.tsx"),
  assistant("elements-code-runner", "chat", "assistant-ui/elements/code-runner.tsx"),
  assistant("elements-command-palette", "chat", "assistant-ui/elements/command-palette.tsx"),
  assistant("elements-comparison-card", "chat", "assistant-ui/elements/comparison-card.tsx"),
  assistant("elements-composer", "chat", "assistant-ui/elements/composer.tsx"),
  assistant("elements-computer-use", "chat", "assistant-ui/elements/computer-use.tsx"),
  assistant("elements-confidence-marker", "chat", "assistant-ui/elements/confidence-marker.tsx"),
  assistant("elements-connection-state", "chat", "assistant-ui/elements/connection-state.tsx"),
  assistant("elements-context-breakdown", "chat", "assistant-ui/elements/context-breakdown.tsx"),
  assistant("elements-context-display", "chat", "assistant-ui/elements/context-display.tsx"),
  assistant("elements-conversation-map", "chat", "assistant-ui/elements/conversation-map.tsx"),
  assistant("elements-conversation-search", "chat", "assistant-ui/elements/conversation-search.tsx"),
  assistant("elements-cost-meter", "chat", "assistant-ui/elements/cost-meter.tsx"),
  assistant("elements-data-table", "chat", "assistant-ui/elements/data-table.tsx"),
  assistant("elements-day-separator", "chat", "assistant-ui/elements/day-separator.tsx"),
  assistant("elements-diagram", "chat", "assistant-ui/elements/diagram.tsx"),
  assistant("elements-directive-text", "chat", "assistant-ui/elements/directive-text.tsx"),
  assistant("elements-document-reference", "chat", "assistant-ui/elements/document-reference.tsx"),
  assistant("elements-draft-restore", "chat", "assistant-ui/elements/draft-restore.tsx"),
  assistant("elements-edit-message", "chat", "assistant-ui/elements/edit-message.tsx"),
  assistant("elements-elicitation-form", "chat", "assistant-ui/elements/elicitation-form.tsx"),
  assistant("elements-empty-state", "chat", "assistant-ui/elements/empty-state.tsx"),
  assistant("elements-error-state", "chat", "assistant-ui/elements/error-state.tsx"),
  assistant("elements-feedback-dialog", "chat", "assistant-ui/elements/feedback-dialog.tsx"),
  assistant("elements-file-tree", "chat", "assistant-ui/elements/file-tree.tsx"),
  assistant("elements-flow-graph", "chat", "assistant-ui/elements/flow-graph.tsx"),
  assistant("elements-geo-map", "chat", "assistant-ui/elements/geo-map.tsx"),
  assistant("elements-guardrail-notice", "chat", "assistant-ui/elements/guardrail-notice.tsx"),
  assistant("elements-image-gallery", "chat", "assistant-ui/elements/image-gallery.tsx"),
  assistant("elements-image-generation", "chat", "assistant-ui/elements/image-generation.tsx"),
  assistant("elements-inline-citation", "chat", "assistant-ui/elements/inline-citation.tsx"),
  assistant("elements-job-progress", "chat", "assistant-ui/elements/job-progress.tsx"),
  assistant("elements-launcher-bubble", "chat", "assistant-ui/elements/launcher-bubble.tsx"),
  assistant("elements-link-preview", "chat", "assistant-ui/elements/link-preview.tsx"),
  assistant("elements-loading-state", "chat", "assistant-ui/elements/loading-state.tsx"),
  assistant("elements-map-answer", "chat", "assistant-ui/elements/map-answer.tsx"),
  assistant("elements-math-block", "chat", "assistant-ui/elements/math-block.tsx"),
  assistant("elements-mcp-server-panel", "chat", "assistant-ui/elements/mcp-server-panel.tsx"),
  assistant("elements-media-player", "chat", "assistant-ui/elements/media-player.tsx"),
  assistant("elements-memory-chips", "chat", "assistant-ui/elements/memory-chips.tsx"),
  assistant("elements-mermaid-diagram", "chat", "assistant-ui/elements/mermaid-diagram.tsx"),
  assistant("elements-message-actions", "chat", "assistant-ui/elements/message-actions.tsx"),
  assistant("elements-message-attachment", "chat", "assistant-ui/elements/message-attachment.tsx"),
  assistant("elements-message-branches", "chat", "assistant-ui/elements/message-branches.tsx"),
  assistant("elements-message-pair", "chat", "assistant-ui/elements/message-pair.tsx"),
  assistant("elements-message-queue", "chat", "assistant-ui/elements/message-queue.tsx"),
  assistant("elements-message-timing", "chat", "assistant-ui/elements/message-timing.tsx"),
  assistant("elements-mobile-composer", "chat", "assistant-ui/elements/mobile-composer.tsx"),
  assistant("elements-model-selector", "chat", "assistant-ui/elements/model-selector.tsx"),
  assistant("elements-number-ticker", "chat", "assistant-ui/elements/number-ticker.tsx"),
  assistant("elements-onboarding", "chat", "assistant-ui/elements/onboarding.tsx"),
  assistant("elements-option-list", "chat", "assistant-ui/elements/option-list.tsx"),
  assistant("elements-permission-grant", "chat", "assistant-ui/elements/permission-grant.tsx"),
  assistant("elements-prompt-library", "chat", "assistant-ui/elements/prompt-library.tsx"),
  assistant("elements-question-flow", "chat", "assistant-ui/elements/question-flow.tsx"),
  assistant("elements-quota-banner", "chat", "assistant-ui/elements/quota-banner.tsx"),
  assistant("elements-quote-reply", "chat", "assistant-ui/elements/quote-reply.tsx"),
  assistant("elements-read-aloud", "chat", "assistant-ui/elements/read-aloud.tsx"),
  assistant("elements-reasoning", "chat", "assistant-ui/elements/reasoning.tsx"),
  assistant("elements-reasoning-effort", "chat", "assistant-ui/elements/reasoning-effort.tsx"),
  assistant("elements-recommendation-card", "chat", "assistant-ui/elements/recommendation-card.tsx"),
  assistant("elements-regenerate-menu", "chat", "assistant-ui/elements/regenerate-menu.tsx"),
  assistant("elements-research-report", "chat", "assistant-ui/elements/research-report.tsx"),
  assistant("elements-retrieval-chunks", "chat", "assistant-ui/elements/retrieval-chunks.tsx"),
  assistant("elements-reviewable-diff", "chat", "assistant-ui/elements/reviewable-diff.tsx"),
  assistant("elements-schedule-card", "chat", "assistant-ui/elements/schedule-card.tsx"),
  assistant("elements-score-breakdown", "chat", "assistant-ui/elements/score-breakdown.tsx"),
  assistant("elements-scroll-anchor", "chat", "assistant-ui/elements/scroll-anchor.tsx"),
  assistant("elements-settings-panel", "chat", "assistant-ui/elements/settings-panel.tsx"),
  assistant("elements-shared-conversation", "chat", "assistant-ui/elements/shared-conversation.tsx"),
  assistant("elements-shiki-highlighter", "chat", "assistant-ui/elements/shiki-highlighter.tsx"),
  assistant("elements-sources", "chat", "assistant-ui/elements/sources.tsx"),
  assistant("elements-speaker-identity", "chat", "assistant-ui/elements/speaker-identity.tsx"),
  assistant("elements-spec-sheet", "chat", "assistant-ui/elements/spec-sheet.tsx"),
  assistant("elements-stopped-run", "chat", "assistant-ui/elements/stopped-run.tsx"),
  assistant("elements-streaming-text", "chat", "assistant-ui/elements/streaming-text.tsx"),
  assistant("elements-subagent-list", "chat", "assistant-ui/elements/subagent-list.tsx"),
  assistant("elements-suggestions", "chat", "assistant-ui/elements/suggestions.tsx"),
  assistant("elements-task-card", "chat", "assistant-ui/elements/task-card.tsx"),
  assistant("elements-thinking-indicator", "chat", "assistant-ui/elements/thinking-indicator.tsx"),
  assistant("elements-thread-list", "chat", "assistant-ui/elements/thread-list.tsx"),
  assistant("elements-thread-search", "chat", "assistant-ui/elements/thread-search.tsx"),
  assistant("elements-timeline", "chat", "assistant-ui/elements/timeline.tsx"),
  assistant("elements-todo-list", "chat", "assistant-ui/elements/todo-list.tsx"),
  assistant("elements-tool-call", "chat", "assistant-ui/elements/tool-call.tsx"),
  assistant("elements-tool-error", "chat", "assistant-ui/elements/tool-error.tsx"),
  assistant("elements-tool-group", "chat", "assistant-ui/elements/tool-group.tsx"),
  assistant("elements-tool-timeline", "chat", "assistant-ui/elements/tool-timeline.tsx"),
  assistant("elements-trace-waterfall", "chat", "assistant-ui/elements/trace-waterfall.tsx"),
  assistant("elements-typing-indicator", "chat", "assistant-ui/elements/typing-indicator.tsx"),
  assistant("elements-voice", "chat", "assistant-ui/elements/voice.tsx"),
  assistant("elements-voice-conversation", "chat", "assistant-ui/elements/voice-conversation.tsx"),
  assistant("elements-web-preview", "chat", "assistant-ui/elements/web-preview.tsx"),
  assistant("elements-web-search", "chat", "assistant-ui/elements/web-search.tsx"),
  assistant("file", "chat", "assistant-ui/elements/file.tsx"),
  assistant("follow-up-suggestions", "chat", "assistant-ui/elements/follow-up-suggestions.aui.tsx"),
  assistant("generative-ui", "chat", "assistant-ui/elements/generative-ui.tsx"),
  assistant("heat-graph", "chat", "assistant-ui/elements/heat-graph.tsx"),
  assistant("image", "chat", "assistant-ui/elements/image.tsx"),
  assistant("logos", "chat", "assistant-ui/elements/logos.tsx"),
  assistant("mcp-config", "chat", "assistant-ui/elements/mcp-config.aui.tsx"),
  assistant("mermaid-diagram", "chat", "assistant-ui/elements/mermaid-diagram.aui.tsx"),
  assistant("message-timing", "chat", "assistant-ui/elements/message-timing.aui.tsx"),
  assistant("model-selector", "chat", "assistant-ui/elements/model-selector.aui.tsx"),
  assistant("quote", "chat", "assistant-ui/elements/quote.aui.tsx"),
  assistant("reasoning", "chat", "assistant-ui/elements/reasoning.aui.tsx"),
  assistant("shiki-highlighter", "chat", "assistant-ui/elements/shiki-highlighter.aui.tsx"),
  assistant("sources", "chat", "assistant-ui/elements/sources.aui.tsx"),
  assistant("syntax-highlighter", "chat", "assistant-ui/elements/syntax-highlighter.tsx"),
  assistant("task-card", "chat", "assistant-ui/elements/task-card.aui.tsx"),
  assistant("thread", "chat", "assistant-ui/elements/thread.aui.tsx"),
  assistant("thread-list", "chat", "assistant-ui/elements/thread-list.aui.tsx"),
  assistant("tool-fallback", "chat", "assistant-ui/elements/tool-fallback.aui.tsx"),
  assistant("tool-group", "chat", "assistant-ui/elements/tool-group.aui.tsx"),
  assistant("voice", "chat", "assistant-ui/elements/voice.aui.tsx"),
  assistant("voice-conversation", "chat", "assistant-ui/elements/voice-conversation.aui.tsx"),

  // E9 — `foundry add` (./added.json)
  ...added.map(({ name, family, source, license, path }): CatalogEntry => ({ name, family, source, license, path })),
];
