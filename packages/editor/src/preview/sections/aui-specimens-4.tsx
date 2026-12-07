// assistant-ui, the owner's set (foundry-d16): the specimens of his Observability, Composer, Voice and Thread sections
// (./aui.tsx places them). Each root carries `foundry-aui-<slug>`. The six composer pages after "Composer" are modes of
// one item, elements-composer (their pages install it): slash commands, mentions, attachments, models, dictation and
// context, each composed here from the item's parts the way its page composes them, with its menu open where it has one
// (the menu sits above the composer, inside the figure). The voice conversation is shown twice, as its page installs it:
// the element, and the AUI connected version on the static runtime with a local voice session (no microphone, nothing
// sent). Nothing here names a colour.
import { useState } from "react";
import { TraceWaterfall } from "@foundry/catalog/components/assistant-ui/elements/trace-waterfall";
import { CostMeter } from "@foundry/catalog/components/assistant-ui/elements/cost-meter";
import { QuotaBanner } from "@foundry/catalog/components/assistant-ui/elements/quota-banner";
import {
  Composer, ComposerActions, ComposerAttachButton, ComposerAttachmentChip, ComposerAttachments, ComposerBar, ComposerCommandItem,
  ComposerContext, ComposerInput, ComposerMenu, ComposerModelItem, ComposerModelTrigger, ComposerPersonItem, ComposerSend,
  ComposerToolbar, ComposerVoice, ComposerVoiceButton, applyMention, useMentionMatches, useSlashMatches,
  type ComposerAttachment, type ComposerCommand, type ComposerPerson,
} from "@foundry/catalog/components/assistant-ui/elements/composer";
import { DraftRestore } from "@foundry/catalog/components/assistant-ui/elements/draft-restore";
import { ContextBreakdown } from "@foundry/catalog/components/assistant-ui/elements/context-breakdown";
import { PromptLibrary } from "@foundry/catalog/components/assistant-ui/elements/prompt-library";
import { CommandPalette } from "@foundry/catalog/components/assistant-ui/elements/command-palette";
import { VoiceConversation } from "@foundry/catalog/components/assistant-ui/elements/voice-conversation";
import { VoiceConversation as AuiVoiceConversation } from "@foundry/catalog/components/assistant-ui/elements/voice-conversation.aui";
import { ReadAloud } from "@foundry/catalog/components/assistant-ui/elements/read-aloud";
import {
  ChatPanel, ChatPanelAssistantMessage, ChatPanelComposer, ChatPanelMessages, ChatPanelTyping, ChatPanelUserMessage,
} from "@foundry/catalog/components/assistant-ui/elements/chat-panel";
import {
  EmptyState, EmptyStateComposer, EmptyStateGreeting, EmptyStateSuggestion, EmptyStateSuggestions,
} from "@foundry/catalog/components/assistant-ui/elements/empty-state";
import { ScrollAnchor } from "@foundry/catalog/components/assistant-ui/elements/scroll-anchor";
import {
  CanvasSplit, CanvasSplitBody, CanvasSplitDocument, CanvasSplitHeader, CanvasSplitLine, CanvasSplitMessage, CanvasSplitThread,
} from "@foundry/catalog/components/assistant-ui/elements/canvas-split";
import { ConnectionState, type ConnectionPhase } from "@foundry/catalog/components/assistant-ui/elements/connection-state";
import { SharedConversation } from "@foundry/catalog/components/assistant-ui/elements/shared-conversation";
import { ConversationSearch } from "@foundry/catalog/components/assistant-ui/elements/conversation-search";
import { ThreadSearch } from "@foundry/catalog/components/assistant-ui/elements/thread-search";
import { LauncherBubble } from "@foundry/catalog/components/assistant-ui/elements/launcher-bubble";
import { SettingsPanel } from "@foundry/catalog/components/assistant-ui/elements/settings-panel";
import { Onboarding } from "@foundry/catalog/components/assistant-ui/elements/onboarding";
import { MobileComposer } from "@foundry/catalog/components/assistant-ui/elements/mobile-composer";
import { FileTextIcon, SparklesIcon, WrenchIcon } from "@foundry/catalog/components/assistant-ui/utils/icons";
import { StaticRuntime } from "@foundry/catalog/components/assistant-ui/static-runtime";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });

/** Room above a composer for its menu, which opens upward. */
const ABOVE = "relative flex min-h-[17rem] flex-col justify-end pt-2";

// ---------- Observability ----------

const SPANS = [
  { id: "s1", name: "export", depth: 0, startMs: 0, durationMs: 4100, status: "completed" as const },
  { id: "s2", name: "compile components", depth: 1, startMs: 80, durationMs: 1900, status: "completed" as const },
  { id: "s3", name: "write registry", depth: 1, startMs: 2000, durationMs: 700, status: "completed" as const },
  { id: "s4", name: "contrast check", depth: 1, startMs: 2750, durationMs: 1300, status: "failed" as const },
  { id: "s5", name: "proof page", depth: 2, startMs: 2800, durationMs: 900, status: "running" as const },
];

export function TraceWaterfallSpecimen() {
  return (
    <div {...id("trace-waterfall")}>
      <TraceWaterfall spans={SPANS} totalMs={4100} visibleCount={SPANS.length} />
    </div>
  );
}

const COST = [
  { model: "large", inputTokens: 18_400, outputTokens: 1_200, cost: "$0.072", share: 0.71 },
  { model: "small", inputTokens: 42_000, outputTokens: 3_100, cost: "$0.029", share: 0.29 },
];

export function CostMeterSpecimen() {
  return (
    <div {...id("cost-meter")}>
      <CostMeter runCost="$0.101" sessionCost="$0.84" lines={COST} />
    </div>
  );
}

export function QuotaBannerSpecimen() {
  return (
    <div {...id("quota-banner")}>
      <QuotaBanner used={41} limit={50} unit="exports" resetsIn="6 days" upgradeLabel="Raise the limit" onUpgrade={() => {}} />
    </div>
  );
}

// ---------- Composer (elements-composer and its six modes) ----------

export function ComposerSpecimen() {
  const [text, setText] = useState("Make the sidebar inverted");
  const [sent, setSent] = useState<string | null>(null);
  const send = () => {
    if (!text.trim()) return;
    setSent(text);
    setText("");
  };
  return (
    <div {...id("composer")} className="flex flex-col gap-2">
      <Composer>
        <ComposerBar>
          <ComposerInput value={text} onChange={(e) => setText(e.target.value)} onSubmit={send} placeholder="Message..." aria-label="Message" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerSend streaming={false} idle={text.trim().length === 0} onClick={send} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
      {sent && <p className="fks-hint">Sent (nowhere): {sent}</p>}
    </div>
  );
}

const COMMANDS: ComposerCommand[] = [
  { name: "summarize", description: "Summarize this thread", icon: FileTextIcon },
  { name: "suggest", description: "Suggest a palette", icon: SparklesIcon },
  { name: "fix", description: "Fix contrast problems", icon: WrenchIcon },
];

export function ComposerSlashCommandsSpecimen() {
  const [text, setText] = useState("/s");
  const [active, setActive] = useState(0);
  const matches = useSlashMatches(text, COMMANDS);
  return (
    <div {...id("composer-slash-commands")} className={ABOVE}>
      <Composer>
        <ComposerMenu open={matches.length > 0}>
          {matches.map((c, i) => (
            <ComposerCommandItem key={c.name} command={c} active={i === active} onMouseEnter={() => setActive(i)} onClick={() => setText(`/${c.name} `)} />
          ))}
        </ComposerMenu>
        <ComposerBar>
          <ComposerInput value={text} onChange={(e) => setText(e.target.value)} placeholder="Message, or / for commands..." aria-label="Message with commands" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerSend streaming={false} idle={text.trim().length === 0} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

const PEOPLE: ComposerPerson[] = [
  { name: "Contrast", role: "agent" },
  { name: "Registry", role: "agent" },
  { name: "Robin", role: "human" },
];

export function ComposerMentionsSpecimen() {
  const [text, setText] = useState("Ask @");
  const matches = useMentionMatches(text, PEOPLE);
  return (
    <div {...id("composer-mentions")} className={ABOVE}>
      <Composer>
        <ComposerMenu open={matches.length > 0}>
          {matches.map((p, i) => (
            <ComposerPersonItem key={p.name} person={p} active={i === 0} onClick={() => setText(applyMention(text, p.name))} />
          ))}
        </ComposerMenu>
        <ComposerBar>
          <ComposerInput value={text} onChange={(e) => setText(e.target.value)} placeholder="Message, @ to mention..." aria-label="Message with mentions" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerSend streaming={false} idle={text.trim().length === 0} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

export function ComposerAttachmentsSpecimen() {
  const [files, setFiles] = useState<ComposerAttachment[]>([
    { name: "brand.png", meta: "PNG · 240 KB", state: "done", kind: "image" },
    { name: "DESIGN.md", meta: "Markdown · 8 KB", state: "done", kind: "text" },
    { name: "fonts.zip", meta: "ZIP · 1.2 MB", state: "uploading", progress: 0.6, kind: "archive" },
  ]);
  return (
    <div {...id("composer-attachments")}>
      <Composer>
        <ComposerBar>
          <ComposerAttachments>
            {files.map((f) => (
              <ComposerAttachmentChip key={f.name} attachment={f} onRemove={(n) => setFiles((fs) => fs.filter((x) => x.name !== n))} />
            ))}
          </ComposerAttachments>
          <ComposerInput defaultValue="Build a theme from these" aria-label="Message with attachments" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerSend streaming={false} idle={false} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

const MODELS = [
  { name: "Large", meta: "Best for whole themes" },
  { name: "Small", meta: "Fast edits" },
  { name: "Local", meta: "Runs on this machine" },
];

export function ComposerModelPickerSpecimen() {
  const [open, setOpen] = useState(true);
  const [model, setModel] = useState("Large");
  return (
    <div {...id("composer-model-picker")} className={ABOVE}>
      <Composer>
        <ComposerMenu open={open} align="end">
          {MODELS.map((m) => (
            <ComposerModelItem key={m.name} entry={m} selected={m.name === model} onClick={() => (setModel(m.name), setOpen(false))} />
          ))}
        </ComposerMenu>
        <ComposerBar>
          <ComposerInput defaultValue="" placeholder="Message..." aria-label="Message with a model" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerModelTrigger model={model} open={open} onClick={() => setOpen((o) => !o)} />
              <ComposerSend streaming={false} idle />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

export function ComposerVoiceSpecimen() {
  const [recording, setRecording] = useState(true);
  return (
    <div {...id("composer-voice")}>
      <Composer>
        <ComposerBar>
          {recording ? <ComposerVoice recording seconds={7} /> : <ComposerInput defaultValue="" placeholder="Message..." aria-label="Message by voice" />}
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerVoiceButton active={recording} onClick={() => setRecording((r) => !r)} />
              <ComposerSend streaming={false} idle={recording} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

export function ComposerContextSpecimen() {
  return (
    <div {...id("composer-context")}>
      <Composer>
        <ComposerBar>
          <ComposerInput defaultValue="Summarize what changed today" aria-label="Message with context" />
          <ComposerToolbar>
            <ComposerAttachButton />
            <ComposerActions>
              <ComposerContext usage={{ system: 1_400, tools: 3_100, messages: 42_000, total: 128_000 }} />
              <ComposerSend streaming={false} idle={false} />
            </ComposerActions>
          </ComposerToolbar>
        </ComposerBar>
      </Composer>
    </div>
  );
}

export function DraftRestoreSpecimen() {
  const [state, setState] = useState<"draft" | "restored" | "discarded">("draft");
  return (
    <div {...id("draft-restore")} className="flex flex-col gap-2">
      {state === "draft" ? (
        <DraftRestore draft="Make the badges square and the chips round" savedAt="2 minutes ago" onRestore={() => setState("restored")} onDiscard={() => setState("discarded")} />
      ) : (
        <p className="fks-hint">{state === "restored" ? "Draft restored to the composer." : "Draft discarded."}</p>
      )}
    </div>
  );
}

const SEGMENTS = [
  { label: "System prompt", tokens: 1_400, tint: "bg-foreground/20" },
  { label: "Tools", tokens: 3_100, tint: "bg-foreground/35" },
  { label: "Conversation", tokens: 42_000, tint: "bg-highlight/70" },
];

export function ContextBreakdownSpecimen() {
  return (
    <div {...id("context-breakdown")}>
      <ContextBreakdown segments={SEGMENTS} limit={128_000} />
    </div>
  );
}

const PROMPTS = [
  { id: "p1", name: "Theme from a brand", body: "Build a theme from {{logo}} with {{primary}} as the accent.", variables: ["logo", "primary"] },
  { id: "p2", name: "Contrast audit", body: "List every pair under {{ratio}}:1 in {{mode}} mode.", variables: ["ratio", "mode"] },
  { id: "p3", name: "Dark mode pass", body: "Design dark mode for {{theme}}.", variables: ["theme"] },
];

export function PromptLibrarySpecimen() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("p2");
  return (
    <div {...id("prompt-library")}>
      <PromptLibrary prompts={PROMPTS} query={query} selectedId={selected} onQueryChange={setQuery} onSelect={setSelected} onInsert={setSelected} />
    </div>
  );
}

const PALETTE = [
  { id: "c1", label: "New theme", group: "Theme", keys: ["⌘", "N"] },
  { id: "c2", label: "Export", group: "Theme", keys: ["⌘", "E"] },
  { id: "c3", label: "Check contrast", group: "Tools", keys: ["⌘", "K"] },
  { id: "c4", label: "Toggle dark mode", group: "View", keys: ["⌘", "D"] },
];

export function CommandPaletteSpecimen() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("c2");
  return (
    <div {...id("command-palette")}>
      <CommandPalette commands={PALETTE} query={query} activeId={active} onQueryChange={setQuery} onActiveChange={setActive} onRun={setActive} />
    </div>
  );
}

// ---------- Voice ----------

const TRANSCRIPT = [
  { id: "v1", role: "user" as const, text: "Make the accent warmer." },
  { id: "v2", role: "assistant" as const, text: "Warmer it is: I moved primary toward orange and kept its contrast." },
];

export function VoiceConversationSpecimen() {
  const [muted, setMuted] = useState(false);
  return (
    <div {...id("voice-conversation")} className="flex flex-col gap-3">
      <VoiceConversation mode="speaking" amplitude={0.55} transcript={TRANSCRIPT} muted={muted} onToggleMute={() => setMuted((m) => !m)} onInterrupt={() => {}} onEnd={() => {}} />
      <StaticRuntime initial={[]} voice={TRANSCRIPT}>
        <AuiVoiceConversation />
      </StaticRuntime>
    </div>
  );
}

const SPOKEN = "Your theme is ready. Primary passes on both canvases and the dark mode was designed, not inverted.".split(" ");

export function ReadAloudSpecimen() {
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  return (
    <div {...id("read-aloud")}>
      <ReadAloud words={SPOKEN} spokenIndex={6} playing={playing} rate={rate} elapsed="0:03" duration="0:07" onToggle={() => setPlaying((p) => !p)} onRateChange={() => setRate((r) => (r >= 2 ? 1 : r + 0.5))} />
    </div>
  );
}

// ---------- Thread ----------

export function ChatPanelSpecimen() {
  return (
    <div {...id("chat-panel")}>
      <ChatPanel>
        <ChatPanelMessages>
          <ChatPanelUserMessage>Can the rail be darker than the canvas?</ChatPanelUserMessage>
          <ChatPanelAssistantMessage>Yes: set the sidebar background, or choose the inverted menu style.</ChatPanelAssistantMessage>
          <ChatPanelTyping />
        </ChatPanelMessages>
        <ChatPanelComposer placeholder="Ask about the theme..." onSend={() => {}} />
      </ChatPanel>
    </div>
  );
}

const STARTERS = ["Start from my brand colours", "Design a dark mode", "Check contrast"];

export function EmptyStateSpecimen() {
  return (
    <div {...id("empty-state")}>
      <EmptyState>
        <EmptyStateGreeting>What are we theming today?</EmptyStateGreeting>
        <EmptyStateSuggestions>
          {STARTERS.map((s, i) => (
            <EmptyStateSuggestion key={s} index={i}>
              {s}
            </EmptyStateSuggestion>
          ))}
        </EmptyStateSuggestions>
        <EmptyStateComposer placeholder="Describe the theme..." onSend={() => {}} />
      </EmptyState>
    </div>
  );
}

const ANCHOR = [
  { role: "user" as const, text: "Why does the focus ring look different in RawBlock?" },
  { role: "assistant" as const, text: "RawBlock draws focus as a thicker line instead of a ring: its focus variant is `line`, so a focused input grows its border to 5px." },
  { role: "user" as const, text: "And VoiceBox?" },
  { role: "assistant" as const, text: "VoiceBox uses a ring: a 4px outline in the ring colour, outside the border." },
];

export function ScrollAnchorSpecimen() {
  return (
    <div {...id("scroll-anchor")}>
      <ScrollAnchor messages={ANCHOR} paused />
    </div>
  );
}

export function CanvasSplitSpecimen() {
  const [saved, setSaved] = useState(true);
  return (
    <div {...id("canvas-split")}>
      <CanvasSplit>
        <CanvasSplitThread>
          <CanvasSplitMessage speaker="user">Draft the handoff for Harbour.</CanvasSplitMessage>
          <CanvasSplitMessage speaker="assistant">Here is a first draft; edit it on the right.</CanvasSplitMessage>
        </CanvasSplitThread>
        <CanvasSplitDocument>
          <CanvasSplitHeader title="HANDOFF.md" version={2} saved={saved} onCopy={() => setSaved(true)} onClose={() => setSaved(false)} />
          <CanvasSplitBody>
            <CanvasSplitLine heading>Harbour</CanvasSplitLine>
            <CanvasSplitLine>Import theme.css before tailwind.css.</CanvasSplitLine>
            <CanvasSplitLine>Install the registry with the shadcn CLI.</CanvasSplitLine>
          </CanvasSplitBody>
        </CanvasSplitDocument>
      </CanvasSplit>
    </div>
  );
}

const PHASES: ConnectionPhase[] = ["online", "dropped", "reconnecting", "resumed"];

export function ConnectionStateSpecimen() {
  const [phase, setPhase] = useState<ConnectionPhase>("reconnecting");
  return (
    <div {...id("connection-state")} className="flex flex-col gap-2">
      <ConnectionState phase={phase} attempt={2} resumedTokens={148} onRetry={() => setPhase(PHASES[(PHASES.indexOf(phase) + 1) % PHASES.length]!)} />
      <ConnectionState phase="dropped" attempt={1} onRetry={() => {}} />
    </div>
  );
}

const SHARED = [
  { id: "sh1", role: "user" as const, text: "Make the theme calmer." },
  { id: "sh2", role: "assistant" as const, text: "I lowered the accent's chroma and lightened the borders." },
];

export function SharedConversationSpecimen() {
  return (
    <div {...id("shared-conversation")}>
      <SharedConversation title="A calmer Harbour" sharedBy="Robin" sharedAt="Today, 09:40" turns={SHARED} onContinue={() => {}} />
    </div>
  );
}

const HITS = [
  { id: "h1", before: "set the ", match: "primary", after: " to the brand blue", position: 0.12 },
  { id: "h2", before: "the send button reads ", match: "primary", after: ", like every action", position: 0.48 },
  { id: "h3", before: "dark ", match: "primary", after: " is lighter by one step", position: 0.86 },
];

export function ConversationSearchSpecimen() {
  const [query, setQuery] = useState("primary");
  const [active, setActive] = useState(1);
  return (
    <div {...id("conversation-search")}>
      <ConversationSearch query={query} hits={HITS} activeIndex={active} onQueryChange={setQuery} onStep={(d) => setActive((a) => (a + d + HITS.length) % HITS.length)} />
    </div>
  );
}

const THREADS = [
  { id: "t1", title: "Harbour dark mode", group: "Pinned", preview: "Muted text is 4.6:1 now", pinned: true },
  { id: "t2", title: "RawBlock buttons", group: "Today", preview: "Square, uppercase, heavy" },
  { id: "t3", title: "Export to Tailwind", group: "Yesterday", preview: "design/tailwind.css" },
  { id: "t4", title: "Brand colours", group: "Last week", preview: "Two blues and a coral" },
];

export function ThreadSearchSpecimen() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("t1");
  return (
    <div {...id("thread-search")}>
      <ThreadSearch threads={THREADS} query={query} activeId={active} onQueryChange={setQuery} onSelect={setActive} />
    </div>
  );
}

export function LauncherBubbleSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <div {...id("launcher-bubble")}>
      <LauncherBubble open={open} unread={2} greeting="Hi! Ask me about this theme." prompts={["What changed?", "Export it"]} onToggle={() => setOpen((o) => !o)} onPick={() => {}} onStart={() => {}} />
    </div>
  );
}

export function SettingsPanelSpecimen() {
  const [model, setModel] = useState("Large");
  const [prompt, setPrompt] = useState("You edit Foundry themes. Keep contrast at 4.5:1.");
  const [temperature, setTemperature] = useState(0.4);
  const [toggles, setToggles] = useState([
    { key: "memory", label: "Memory", detail: "Remember preferences between chats", on: true },
    { key: "tools", label: "Tools", detail: "Let the assistant run foundry check", on: false },
  ]);
  return (
    <div {...id("settings-panel")}>
      <SettingsPanel
        model={model}
        models={["Large", "Small", "Local"]}
        systemPrompt={prompt}
        temperature={temperature}
        toggles={toggles}
        onModelChange={setModel}
        onSystemPromptChange={setPrompt}
        onTemperatureChange={setTemperature}
        onToggle={(k) => setToggles((t) => t.map((x) => (x.key === k ? { ...x, on: !x.on } : x)))}
      />
    </div>
  );
}

const TOUR = [
  { title: "Pick a preset", body: "Start from Neutral, RawBlock or VoiceBox.", example: "Start from RawBlock" },
  { title: "Edit the tokens", body: "Every change shows in both previews.", example: "Make the radius 4px" },
  { title: "Export", body: "A registry your app installs with the shadcn CLI.", example: "Export to design/" },
];

export function OnboardingSpecimen() {
  const [index, setIndex] = useState(1);
  return (
    <div {...id("onboarding")}>
      <Onboarding steps={TOUR} index={index} onNext={() => setIndex((i) => Math.min(TOUR.length - 1, i + 1))} onSkip={() => setIndex(TOUR.length - 1)} />
    </div>
  );
}

export function MobileComposerSpecimen() {
  const [value, setValue] = useState("Darker rail please");
  return (
    <div {...id("mobile-composer")}>
      <MobileComposer
        value={value}
        keyboardOpen={false}
        running={false}
        actions={["Photo", "File", "Voice"]}
        onAction={() => {}}
        onAttach={() => {}}
        onValueChange={setValue}
        onSend={() => setValue("")}
        onStop={() => {}}
        onFocus={() => {}}
      />
    </div>
  );
}

