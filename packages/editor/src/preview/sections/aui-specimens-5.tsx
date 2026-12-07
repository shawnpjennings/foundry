// assistant-ui, the owner's set (foundry-d16): the specimens of his AUI connected section (./aui.tsx places them; the
// thread itself is K4's, ./aui-thread). Each root carries `foundry-aui-<slug>`. AUI connected items read assistant-ui's
// runtime, so each runs on the static local runtime (components/assistant-ui/static-runtime: messages in memory, no
// model, no network, no keys), in assistant-ui's own thread where the thread has a slot for it (reasoning, tool calls,
// tool groups, images, files, attachments, follow-ups) and composed from assistant-ui's primitives where its page
// composes it (sources, quotes, directive text, timing, the conversation map, the composer's trigger popover). Where
// its page installs an element beside it, the element is shown too, under the connected one. Pictures are the sink's
// own files; the voice orb runs on a local voice session (no microphone); the MCP dialog's servers never connect on
// their own and point at the page's own origin. Nothing here names a colour.
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ActionBarPrimitive, ComposerPrimitive, MessagePrimitive, StaticRuntime, ThreadPrimitive, done, unstable_useMentionAdapter,
  unstable_useSlashCommandAdapter, type ThreadMessageLike, type Unstable_SlashCommand,
} from "@foundry/catalog/components/assistant-ui/static-runtime";
import { useStaticMcpConfig } from "@foundry/catalog/components/assistant-ui/static-mcp";
import { AssistantModal } from "@foundry/catalog/components/assistant-ui/elements/assistant-modal.aui";
import { AssistantSidebar } from "@foundry/catalog/components/assistant-ui/elements/assistant-sidebar.aui";
import { ThreadList as AuiThreadList } from "@foundry/catalog/components/assistant-ui/elements/thread-list.aui";
import { ThreadList } from "@foundry/catalog/components/assistant-ui/elements/thread-list";
import { VoiceOrb } from "@foundry/catalog/components/assistant-ui/elements/voice";
import { VoiceControl, VoiceOrb as AuiVoiceOrb } from "@foundry/catalog/components/assistant-ui/elements/voice.aui";
import { MessageTiming as AuiMessageTiming } from "@foundry/catalog/components/assistant-ui/elements/message-timing.aui";
import { MessageTiming } from "@foundry/catalog/components/assistant-ui/elements/message-timing";
import { ConversationMapAui } from "@foundry/catalog/components/assistant-ui/elements/conversation-map.aui";
import { ConversationMap } from "@foundry/catalog/components/assistant-ui/elements/conversation-map";
import { ContextDisplay as AuiContextDisplay } from "@foundry/catalog/components/assistant-ui/elements/context-display.aui";
import { ContextDisplay } from "@foundry/catalog/components/assistant-ui/elements/context-display";
import { McpConfigDialog } from "@foundry/catalog/components/assistant-ui/elements/mcp-config.aui";
import { MessageAttachments } from "@foundry/catalog/components/assistant-ui/elements/message-attachment";
import { Suggestions } from "@foundry/catalog/components/assistant-ui/elements/suggestions";
import { ToolGroup } from "@foundry/catalog/components/assistant-ui/elements/tool-group";
import { ComposerQuotePreview, QuoteBlock, SelectionToolbar } from "@foundry/catalog/components/assistant-ui/elements/quote.aui";
import { QuoteReply } from "@foundry/catalog/components/assistant-ui/elements/quote-reply";
import { Sources as AuiSources } from "@foundry/catalog/components/assistant-ui/elements/sources.aui";
import { Sources } from "@foundry/catalog/components/assistant-ui/elements/sources";
import { ModelSelector } from "@foundry/catalog/components/assistant-ui/elements/model-selector.aui";
import { ComposerTriggerPopover } from "@foundry/catalog/components/assistant-ui/elements/composer-trigger-popover.aui";
import { DirectiveText } from "@foundry/catalog/components/assistant-ui/elements/directive-text.aui";
import { createDirectiveText } from "@foundry/catalog/components/assistant-ui/elements/directive-text";
import { MarkdownText } from "@foundry/catalog/components/assistant-ui/elements/markdown-text";
import { ClaudeLogo, GeminiLogo, OpenAILogo } from "@foundry/catalog/components/assistant-ui/elements/logos";
import { FileTextIcon, SparklesIcon, UserIcon, WrenchIcon } from "@foundry/catalog/components/assistant-ui/utils/icons";
import { AuiThreadDemo } from "./aui-thread";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
const asset = (file: string) => new URL(`../assets/kibo/${file}`, import.meta.url).href;
const ask = (text: string, extra: Partial<ThreadMessageLike> = {}): ThreadMessageLike => ({ role: "user", content: text, ...extra });
const answer = (content: ThreadMessageLike["content"], extra: Partial<ThreadMessageLike> = {}): ThreadMessageLike => ({ role: "assistant", content, metadata: done(), ...extra });

/** A small thread from assistant-ui's primitives: each message as the host lays it out. */
function MiniThread({ message, footer }: { message: (role: "user" | "assistant") => ReactNode; footer?: ReactNode }) {
  return (
    <ThreadPrimitive.Root className="flex flex-col rounded-xl border border-border bg-background text-sm text-foreground">
      <ThreadPrimitive.Viewport autoScroll={false} className="relative flex flex-col gap-3 p-3">
        <ThreadPrimitive.Messages>
          {({ message: m }) => <>{message(m.role === "user" ? "user" : "assistant")}</>}
        </ThreadPrimitive.Messages>
      </ThreadPrimitive.Viewport>
      {footer}
    </ThreadPrimitive.Root>
  );
}

const USER_BUBBLE = "ms-auto max-w-[85%] rounded-2xl bg-muted px-3 py-2";

// ---------- assistant-modal, assistant-sidebar, thread-list ----------

const THREADS = [
  ["t-harbour", "Harbour dark mode"],
  ["t-rawblock", "RawBlock buttons"],
  ["t-export", "Export to Tailwind"],
] as const;
const HELLO: readonly ThreadMessageLike[] = [ask("Is the theme ready to export?"), answer("Yes: every text pair passes 4.5:1 and dark mode is designed.")];

export function AssistantModalSpecimen() {
  return (
    <div {...id("assistant-modal")} className="relative h-28 overflow-hidden rounded-xl border border-dashed border-border [transform:translateZ(0)]">
      <p className="fks-hint p-3">The launcher sits in this corner; press it for the chat.</p>
      <StaticRuntime initial={HELLO} threads={THREADS}>
        <AssistantModal />
      </StaticRuntime>
    </div>
  );
}

export function AssistantSidebarSpecimen() {
  return (
    <div {...id("assistant-sidebar")} className="h-[26rem] overflow-hidden rounded-xl border border-border">
      <StaticRuntime initial={HELLO}>
        <AssistantSidebar>
          <div className="flex h-full flex-col gap-2 bg-muted p-4 text-sm text-foreground">
            <span className="font-medium">Your app</span>
            <span className="text-muted-foreground">The assistant sits beside it; drag the handle to resize.</span>
          </div>
        </AssistantSidebar>
      </StaticRuntime>
    </div>
  );
}

const ITEMS = [
  { id: "1", title: "Harbour dark mode", time: "09:40", unread: true },
  { id: "2", title: "RawBlock buttons", time: "Yesterday" },
  { id: "3", title: "Export to Tailwind", time: "Mon" },
];

export function ThreadListSpecimen() {
  const [active, setActive] = useState(0);
  return (
    <div {...id("thread-list")} className="flex flex-col gap-3">
      <div className="rounded-xl border border-border p-2">
        <StaticRuntime initial={HELLO} threads={THREADS}>
          <AuiThreadList />
        </StaticRuntime>
      </div>
      <ThreadList threads={ITEMS} activeIndex={active} onActiveIndexChange={setActive} />
    </div>
  );
}

// ---------- orb ----------

const SPOKEN = [
  { role: "user" as const, text: "Make the accent warmer." },
  { role: "assistant" as const, text: "Done: primary moved toward orange and kept its contrast." },
];

export function OrbSpecimen() {
  return (
    <div {...id("orb")} className="flex flex-col gap-3">
      <StaticRuntime initial={[]} voice={SPOKEN}>
        <div className="flex items-center gap-3 rounded-xl border border-border">
          <AuiVoiceOrb className="size-14" />
          <VoiceControl className="flex-1 border-b-0" />
        </div>
      </StaticRuntime>
      <div className="flex flex-wrap items-center gap-3">
        <VoiceOrb state="idle" />
        <VoiceOrb state="listening" variant="blue" volume={0.4} />
        <VoiceOrb state="speaking" variant="violet" volume={0.6} />
        <VoiceOrb state="muted" variant="emerald" />
      </div>
    </div>
  );
}

// ---------- reasoning ----------

const REASONING: readonly ThreadMessageLike[] = [
  ask("Should dark mode reuse the light primary?"),
  answer([
    { type: "reasoning", text: "The light primary is a dark blue. On the dark canvas it would fall to about 2.8:1, under the 4.5:1 a label needs. A lighter step of the same hue keeps the brand and passes." },
    { type: "text", text: "No: use a lighter step of the same blue in dark mode. It keeps the brand and passes 4.5:1." },
  ]),
];

export function ReasoningSpecimen() {
  return <AuiThreadDemo slug="reasoning" initial={REASONING} />;
}

// ---------- message-timing ----------

const TIMED: readonly ThreadMessageLike[] = [ask("Summarize the export."), answer("172 items written to design/registry/, a proof page and HANDOFF.md.")];

export function MessageTimingSpecimen() {
  return (
    <div {...id("message-timing")} className="flex flex-col gap-3">
      <StaticRuntime initial={TIMED}>
        <MiniThread
          message={(role) =>
            role === "user" ? (
              <MessagePrimitive.Root className={USER_BUBBLE}>
                <MessagePrimitive.Parts />
              </MessagePrimitive.Root>
            ) : (
              <MessagePrimitive.Root className="flex flex-col gap-1">
                <MessagePrimitive.Parts />
                <ActionBarPrimitive.Root className="flex items-center gap-2 text-xs text-muted-foreground">
                  <AuiMessageTiming className="rounded-md px-1.5 py-0.5 hover:bg-muted" side="bottom" />
                </ActionBarPrimitive.Root>
              </MessagePrimitive.Root>
            )
          }
        />
      </StaticRuntime>
      <MessageTiming stats={[{ label: "First token", value: "420ms" }, { label: "Total", value: "2.40s" }, { label: "Speed", value: "76 tok/s" }]} />
    </div>
  );
}

// ---------- conversation-map ----------

const LONG: readonly ThreadMessageLike[] = [
  ask("Start a theme from RawBlock."),
  answer("Loaded RawBlock: square corners, heavy lines."),
  ask("Soften the corners a little."),
  answer("Radius is 4px now; the lines stay heavy."),
  ask("Now design dark mode."),
  answer("Dark mode designed: the canvas is near black and primary is one step lighter."),
];

export function ConversationMapSpecimen() {
  const [active, setActive] = useState("c2");
  return (
    <div {...id("conversation-map")} className="flex flex-col gap-3">
      <StaticRuntime initial={LONG}>
        <ThreadPrimitive.Root className="rounded-xl border border-border bg-background text-sm text-foreground">
          <ThreadPrimitive.Viewport autoScroll={false} className="relative flex max-h-64 flex-col overflow-y-auto p-3 pe-10">
            <ConversationMapAui side="right" />
            <div className="flex flex-col gap-3">
              <ThreadPrimitive.Messages>
                {({ message }) => (
                  <MessagePrimitive.Root className={message.role === "user" ? USER_BUBBLE : ""}>
                    <MessagePrimitive.Parts />
                  </MessagePrimitive.Root>
                )}
              </ThreadPrimitive.Messages>
            </div>
          </ThreadPrimitive.Viewport>
        </ThreadPrimitive.Root>
      </StaticRuntime>
      <ConversationMap
        entries={[
          { id: "c1", title: "Start from RawBlock", preview: "Square corners, heavy lines" },
          { id: "c2", title: "Soften the corners", preview: "Radius 4px" },
          { id: "c3", title: "Design dark mode", preview: "Near-black canvas" },
        ]}
        activeId={active}
        visibleIds={[active]}
        onSelect={setActive}
        side="left"
      />
    </div>
  );
}

// ---------- context-display ----------

export function ContextDisplaySpecimen() {
  return (
    <div {...id("context-display")} className="flex flex-col gap-3">
      <StaticRuntime initial={TIMED}>
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border px-3 py-2">
          <AuiContextDisplay.Ring modelContextWindow={128_000} side="bottom" />
          <AuiContextDisplay.Bar modelContextWindow={128_000} side="bottom" />
          <AuiContextDisplay.Text modelContextWindow={128_000} side="bottom" />
        </div>
      </StaticRuntime>
      <div className="flex flex-wrap items-center gap-4">
        <ContextDisplay.Bar modelContextWindow={128_000} usage={{ totalTokens: 96_000, inputTokens: 88_000, outputTokens: 8_000 }} side="bottom" />
        <ContextDisplay.Ring modelContextWindow={128_000} usage={{ totalTokens: 120_000, inputTokens: 112_000, outputTokens: 8_000 }} side="bottom" />
      </div>
    </div>
  );
}

// ---------- mcp-config ----------

const MCP = [
  { id: "foundry", name: "Foundry" },
  { id: "design-files", name: "Design files" },
];

export function McpConfigSpecimen() {
  const config = useStaticMcpConfig(MCP);
  return (
    <div {...id("mcp-config")}>
      <StaticRuntime initial={[]} config={config}>
        <McpConfigDialog />
      </StaticRuntime>
    </div>
  );
}

// ---------- attachment ----------

const ATTACHED: readonly ThreadMessageLike[] = [
  ask("Build a theme from this picture and the brief.", {
    attachments: [
      { id: "a-pic", type: "image", name: "mood.jpg", contentType: "image/jpeg", status: { type: "complete" }, content: [{ type: "image", image: asset("landscape-2.jpg") }] },
      { id: "a-doc", type: "document", name: "brief.txt", contentType: "text/plain", status: { type: "complete" }, content: [{ type: "text", text: "Calm, one strong accent." }] },
    ],
  }),
  answer("I took the accent from the warm band at the horizon and kept the surfaces calm."),
];

export function AttachmentSpecimen() {
  return (
    <div {...id("attachment")} className="flex flex-col gap-3">
      <AuiThreadDemo initial={ATTACHED} attachments />
      <MessageAttachments
        attachments={[
          { id: "1", name: "mood.jpg", size: "240 KB", kind: "image", swatch: `url(${asset("landscape-2.jpg")})` },
          { id: "2", name: "brief.pdf", size: "88 KB", kind: "document", pages: 3 },
          { id: "3", name: "fonts.zip", size: "1.2 MB", kind: "file" },
        ]}
      />
    </div>
  );
}

// ---------- follow-up-suggestions ----------

const FOLLOW = ["Design dark mode next", "Check contrast", "Export the registry"];

export function FollowUpSuggestionsSpecimen() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div {...id("follow-up-suggestions")} className="flex flex-col gap-3">
      <AuiThreadDemo initial={HELLO} suggestions={FOLLOW} />
      <Suggestions suggestions={FOLLOW} selectedSuggestion={picked} cycle={0} onSuggestion={setPicked} />
    </div>
  );
}

// ---------- tool-fallback, tool-group ----------

const TOOL_CALL = (id: string, name: string, args: Record<string, string>, result?: unknown) => ({
  type: "tool-call" as const,
  toolCallId: id,
  toolName: name,
  args,
  argsText: JSON.stringify(args),
  ...(result === undefined ? {} : { result }),
});

const FALLBACK: readonly ThreadMessageLike[] = [
  ask("Check the theme."),
  answer([TOOL_CALL("c1", "check_contrast", { mode: "dark", min: "4.5" }, { failing: [], checked: 31 }), { type: "text", text: "Every pair passes in dark mode." }]),
];

/** The tool call on its own: the thread's tool group is skipped, so the fallback shows directly. */
const Ungrouped = ({ children }: { children?: ReactNode }) => <>{children}</>;

export function ToolFallbackSpecimen() {
  return <AuiThreadDemo slug="tool-fallback" initial={FALLBACK} components={{ ToolGroup: Ungrouped }} />;
}

const GROUPED: readonly ThreadMessageLike[] = [
  ask("Get the theme ready to ship."),
  answer([
    TOOL_CALL("g1", "check_contrast", { mode: "light" }, { failing: [] }),
    TOOL_CALL("g2", "check_contrast", { mode: "dark" }, { failing: [] }),
    TOOL_CALL("g3", "export_registry", { out: "design/" }, { items: 172 }),
    { type: "text", text: "Both modes pass and the registry is written." },
  ]),
];

export function ToolGroupSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <div {...id("tool-group")} className="flex flex-col gap-3">
      <AuiThreadDemo initial={GROUPED} />
      <ToolGroup
        label="Ran 3 tools"
        tools={[
          { id: "1", name: "check_contrast", target: "light", state: "done", durationMs: 820 },
          { id: "2", name: "check_contrast", target: "dark", state: "done", durationMs: 790 },
          { id: "3", name: "export_registry", target: "design/", state: "running" },
        ]}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}

// ---------- quote ----------

const QUOTED: readonly ThreadMessageLike[] = [
  answer("Primary is the fill of every primary action. Accent is the quieter tint behind selected rows."),
  ask("Can accent be warmer than primary?", { metadata: { custom: { quote: { text: "Accent is the quieter tint behind selected rows.", messageId: "q-a1" } } } }),
];

export function QuoteSpecimen() {
  return (
    <div {...id("quote")} className="flex flex-col gap-3">
      <StaticRuntime initial={QUOTED}>
        <MiniThread
          message={(role) => (
            <MessagePrimitive.Root className={role === "user" ? `${USER_BUBBLE} flex flex-col gap-1` : ""}>
              <MessagePrimitive.Quote>{(q) => <QuoteBlock {...q} />}</MessagePrimitive.Quote>
              <MessagePrimitive.Parts />
            </MessagePrimitive.Root>
          )}
          footer={
            <ComposerPrimitive.Root className="flex flex-col gap-1 border-t border-border p-2">
              <ComposerQuotePreview />
              <ComposerPrimitive.Input aria-label="Reply to a quote" placeholder="Select text above to quote it..." className="bg-transparent px-1 text-sm outline-none" />
            </ComposerPrimitive.Root>
          }
        />
        <SelectionToolbar />
      </StaticRuntime>
      <QuoteReply
        before="Primary is the fill of every primary action. "
        selection="Accent is the quieter tint"
        after=" behind selected rows."
        actions={[
          { key: "quote", label: "Quote", icon: "quote" },
          { key: "explain", label: "Explain", icon: "explain" },
          { key: "rewrite", label: "Rewrite", icon: "rewrite" },
        ]}
        toolbarVisible
      />
    </div>
  );
}

// ---------- sources ----------

const SOURCED: readonly ThreadMessageLike[] = [
  ask("How much contrast does body text need?"),
  answer([
    { type: "text", text: "4.5:1 for body text, 3:1 for large text." },
    { type: "source", sourceType: "url", id: "s1", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum", title: "Contrast (Minimum)" },
    { type: "source", sourceType: "url", id: "s2", url: "https://webaim.org/articles/contrast/", title: "WebAIM: Contrast" },
  ]),
];

export function SourcesSpecimen() {
  const [open, setOpen] = useState(false);
  return (
    <div {...id("sources")} className="flex flex-col gap-3">
      <StaticRuntime initial={SOURCED}>
        <MiniThread
          message={(role) =>
            role === "user" ? (
              <MessagePrimitive.Root className={USER_BUBBLE}>
                <MessagePrimitive.Parts />
              </MessagePrimitive.Root>
            ) : (
              <MessagePrimitive.Root className="flex flex-col items-start gap-2">
                <MessagePrimitive.Parts components={{ Source: AuiSources }} />
              </MessagePrimitive.Root>
            )
          }
        />
      </StaticRuntime>
      <Sources
        sources={[
          { domain: "w3.org", title: "Contrast (Minimum)", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum", snippet: "At least 4.5:1 for body text.", author: "W3C", publishedAt: "2023-10-05" },
          { domain: "webaim.org", title: "Contrast and color accessibility", snippet: "How to test contrast.", author: "WebAIM" },
        ]}
        open={open}
        onOpenChange={setOpen}
        locale="en-US"
      />
    </div>
  );
}

// ---------- image, file ----------

/**
 * The picture as a blob: URL. assistant-ui keeps an image part only when it is a data:, https: or blob: URL (the dev
 * server's own http: address is dropped with a warning), so the sink's file is read once, here, and handed over as a
 * blob. One promise for every pane, so both panes mount the specimen in the same tick (foundry-e9t).
 */
let moodBoard: string | null = null;
const moodBoardReady = fetch(asset("landscape-3.jpg"))
  .then((r) => r.blob())
  .then((b) => (moodBoard = URL.createObjectURL(b)));

function useMoodBoard() {
  const [url, setUrl] = useState(moodBoard);
  useEffect(() => {
    if (!url) void moodBoardReady.then(setUrl);
  }, [url]);
  return url;
}

export function ImageSpecimen() {
  const url = useMoodBoard();
  const initial = useMemo<readonly ThreadMessageLike[] | null>(
    () => (url ? [ask("Show me the mood board."), answer([{ type: "text", text: "Here it is." }, { type: "image", image: url, filename: "mood-board.jpg" }])] : null),
    [url],
  );
  if (!initial) return <div className="h-8" aria-hidden="true" />;
  return <AuiThreadDemo slug="image" initial={initial} />;
}

/** A small text file, carried in the message itself (base64), so nothing is fetched. */
const HANDOFF = typeof btoa === "undefined" ? "" : btoa("# Harbour\n\nImport theme.css before tailwind.css.\n");
const FILED: readonly ThreadMessageLike[] = [
  ask("Write the handoff as a file."),
  answer([{ type: "text", text: "Here is HANDOFF.md." }, { type: "file", data: HANDOFF, mimeType: "text/markdown", filename: "HANDOFF.md" }]),
];

export function FileSpecimen() {
  return <AuiThreadDemo slug="file" initial={FILED} />;
}

// ---------- model-selector ----------

const MODELS = [
  { id: "claude", name: "Claude", description: "Careful with whole themes", icon: <ClaudeLogo className="size-4" />, efforts: true as const },
  { id: "gpt", name: "GPT", description: "Fast edits", icon: <OpenAILogo className="size-4" /> },
  { id: "gemini", name: "Gemini", description: "Good with pictures", icon: <GeminiLogo className="size-4" /> },
];

export function ModelSelectorSpecimen() {
  return (
    <div {...id("model-selector")} className="flex flex-wrap items-center gap-3">
      <StaticRuntime initial={[]}>
        <ModelSelector models={MODELS} defaultValue="claude" defaultEffort="medium" size="sm" />
      </StaticRuntime>
      <StaticRuntime initial={[]}>
        <ModelSelector models={MODELS} defaultValue="gpt" searchable variant="ghost" />
      </StaticRuntime>
    </div>
  );
}

// ---------- composer-trigger-popover ----------

const SLASH: readonly Unstable_SlashCommand[] = [
  { id: "summarize", description: "Summarize this thread", icon: "FileText", execute: () => {} },
  { id: "fix", description: "Fix contrast problems", icon: "Wrench", execute: () => {} },
  { id: "suggest", description: "Suggest a palette", icon: "Sparkles", execute: () => {} },
];

function Triggers() {
  const slash = unstable_useSlashCommandAdapter({ commands: SLASH });
  const mention = unstable_useMentionAdapter();
  return (
    <>
      <ComposerTriggerPopover char="/" {...slash} iconMap={{ FileText: FileTextIcon, Wrench: WrenchIcon, Sparkles: SparklesIcon }} fallbackIcon={SparklesIcon} />
      <ComposerTriggerPopover char="@" {...mention} fallbackIcon={UserIcon} />
    </>
  );
}

export function ComposerTriggerPopoverSpecimen() {
  return (
    <div {...id("composer-trigger-popover")} className="relative flex min-h-[14rem] flex-col justify-end gap-2">
      <p className="fks-hint">Type / for commands or @ to mention: the popover opens above the box.</p>
      <StaticRuntime initial={[]}>
        <ComposerPrimitive.Unstable_TriggerPopoverRoot>
          <ComposerPrimitive.Root className="relative flex flex-col gap-2 rounded-2xl border border-border bg-background p-2">
            <ComposerPrimitive.Input aria-label="Message with commands and mentions" placeholder="Type / for commands, @ to mention..." className="min-h-9 resize-none bg-transparent px-2 text-sm outline-none" />
            <Triggers />
          </ComposerPrimitive.Root>
        </ComposerPrimitive.Unstable_TriggerPopoverRoot>
      </StaticRuntime>
    </div>
  );
}

// ---------- directive-text ----------

const DIRECTED: readonly ThreadMessageLike[] = [
  ask("Ask :mention[Contrast]{name=contrast} to check :mention[harbour.foundry.json]{name=bundle} before export."),
  answer("I asked the Contrast agent; it will read harbour.foundry.json."),
];

const BracketText = createDirectiveText({
  parse(text) {
    const out: ({ kind: "text"; text: string } | { kind: "mention"; type: string; label: string; id: string })[] = [];
    let last = 0;
    for (const m of text.matchAll(/@\[([^\]]+)\]\(([^)]+)\)/g)) {
      if (m.index! > last) out.push({ kind: "text", text: text.slice(last, m.index) });
      out.push({ kind: "mention", type: "user", label: m[1]!, id: m[2]! });
      last = m.index! + m[0].length;
    }
    if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
    return out;
  },
});

export function DirectiveTextSpecimen() {
  return (
    <div {...id("directive-text")} className="flex flex-col gap-3">
      <StaticRuntime initial={DIRECTED}>
        <MiniThread
          message={(role) =>
            role === "user" ? (
              <MessagePrimitive.Root className={USER_BUBBLE}>
                <MessagePrimitive.Parts components={{ Text: DirectiveText }} />
              </MessagePrimitive.Root>
            ) : (
              <MessagePrimitive.Root>
                <MessagePrimitive.Parts components={{ Text: MarkdownText }} />
              </MessagePrimitive.Root>
            )
          }
        />
      </StaticRuntime>
      <p className="text-sm text-foreground">
        <BracketText text="Hand it to @[Robin](u-robin) for review." />
      </p>
    </div>
  );
}
