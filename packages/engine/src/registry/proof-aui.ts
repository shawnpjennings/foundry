// The export proof page's assistant-ui section (foundry-d16): every catalog entry of the owner's set, drawn from where its
// registry item installs it (the project's aliases), each specimen's root `proof-aui-<entry>`. ./proof.ts writes these
// into design/registry/foundry-proof.json's page.
//
// The page reaches npm only through @assistant-ui/react, @iconify/react and recharts (proofDependencies, pinned by the
// proof-coverage test), so everything here is drawn from the installed items plus assistant-ui's own runtime: a small
// local runtime (`AuiRuntime`: messages in React state, no model, no network, no keys; a local voice session with no
// microphone; attachments read in the page), pictures drawn on a canvas in the theme's chart colours (useThemePicture,
// ./proof.ts), the map with a transparent local tile, the MCP dialog closed (its manager is the app's to mount).
//
// As in ./proof.ts, imports are data ([bindings, module]) and the code is text without import statements:
// apps/studio/vite.config.ts pre-bundles every bare import it finds in packages/engine/src. The code below is written
// without template literals (it sits inside one), so it carries no `${`.

const E = "@/components/assistant-ui/elements/";

/** [bindings, module] for every assistant-ui entry beyond K4's five (which ./proof.ts already imports). */
export const AUI_PROOF_IMPORTS: readonly [string, string][] = [
  ["{ AgentStatus, TaskTray }", `${E}agent-status.aui`],
  ["{ AssistantModal }", `${E}assistant-modal.aui`],
  ["{ AssistantSidebar }", `${E}assistant-sidebar.aui`],
  ["{ ComposerAddAttachment, ComposerAttachments, UserMessageAttachments }", `${E}attachment.aui`],
  ["{ ComposerTriggerPopover }", `${E}composer-trigger-popover.aui`],
  ["{ ContextDisplayBar, ContextDisplayRing, ContextDisplayText }", `${E}context-display.aui`],
  ["{ ConversationMapAui }", `${E}conversation-map.aui`],
  ["{ DirectiveText }", `${E}directive-text.aui`],
  ["{ ActivityGraph }", `${E}activity-graph`],
  ["{ AgentCard }", `${E}agent-card`],
  ["{ AgentHandoff }", `${E}agent-handoff`],
  ["{ AgentPlan }", `${E}agent-plan`],
  ["{ ElementsAgentStatus }", `${E}agent-status`],
  ["{ ArtifactCard }", `${E}artifact-card`],
  ["{ BackgroundInbox }", `${E}background-inbox`],
  ["{ CanvasSplit, CanvasSplitBody, CanvasSplitDocument, CanvasSplitHeader, CanvasSplitLine, CanvasSplitMessage, CanvasSplitThread }", `${E}canvas-split`],
  ["{ Chart }", `${E}chart`],
  ["{ ChatPanel, ChatPanelAssistantMessage, ChatPanelComposer, ChatPanelMessages, ChatPanelTyping, ChatPanelUserMessage }", `${E}chat-panel`],
  ["{ CheckpointHistory }", `${E}checkpoint-history`],
  ["{ CodeRunner }", `${E}code-runner`],
  ["{ CommandPalette }", `${E}command-palette`],
  ["{ ComparisonCard }", `${E}comparison-card`],
  ["{ Composer, ComposerActions, ComposerAttachButton, ComposerAttachmentChip, ComposerAttachments as ElementsComposerAttachments, ComposerBar, ComposerCommandItem, ComposerContext, ComposerInput, ComposerMenu, ComposerModelItem, ComposerModelTrigger, ComposerPersonItem, ComposerSend, ComposerToolbar, ComposerVoice, ComposerVoiceButton }", `${E}composer`],
  ["{ ComputerUse }", `${E}computer-use`],
  ["{ ConfidenceMarker }", `${E}confidence-marker`],
  ["{ ConnectionState }", `${E}connection-state`],
  ["{ ContextBreakdown }", `${E}context-breakdown`],
  ["{ ElementsContextDisplayBar, ElementsContextDisplayRing }", `${E}context-display`],
  ["{ ConversationMap }", `${E}conversation-map`],
  ["{ ConversationSearch }", `${E}conversation-search`],
  ["{ CostMeter }", `${E}cost-meter`],
  ["{ DataTable }", `${E}data-table`],
  ["{ DaySeparator }", `${E}day-separator`],
  ["{ Diagram }", `${E}diagram`],
  ["{ DirectiveTextView }", `${E}directive-text`],
  ["{ DocumentReference }", `${E}document-reference`],
  ["{ DraftRestore }", `${E}draft-restore`],
  ["{ EditMessage }", `${E}edit-message`],
  ["{ ElicitationForm }", `${E}elicitation-form`],
  ["{ EmptyState, EmptyStateComposer, EmptyStateGreeting, EmptyStateSuggestion, EmptyStateSuggestions }", `${E}empty-state`],
  ["{ ErrorState }", `${E}error-state`],
  ["{ FeedbackDialog }", `${E}feedback-dialog`],
  ["{ FileTree }", `${E}file-tree`],
  ["{ FlowGraph }", `${E}flow-graph`],
  ["{ GeoMap }", `${E}geo-map`],
  ["{ GuardrailNotice }", `${E}guardrail-notice`],
  ["{ ImageGallery }", `${E}image-gallery`],
  ["{ ImageGeneration }", `${E}image-generation`],
  ["{ Citation, InlineCitation }", `${E}inline-citation`],
  ["{ JobProgress }", `${E}job-progress`],
  ["{ LauncherBubble }", `${E}launcher-bubble`],
  ["{ LinkPreview }", `${E}link-preview`],
  ["{ GenerationLoader }", `${E}loading-state`],
  ["{ MapAnswer }", `${E}map-answer`],
  ["{ Frac, MathBlock, Sup }", `${E}math-block`],
  ["{ McpServerPanel }", `${E}mcp-server-panel`],
  ["{ AudioPlayer, ElementsVideoPlayer }", `${E}media-player`],
  ["{ MemoryChips }", `${E}memory-chips`],
  ["{ ElementsMermaidDiagram }", `${E}mermaid-diagram`],
  ["{ MessageActions }", `${E}message-actions`],
  ["{ MessageAttachments }", `${E}message-attachment`],
  ["{ MessageBranches }", `${E}message-branches`],
  ["{ MessagePair }", `${E}message-pair`],
  ["{ MessageQueue }", `${E}message-queue`],
  ["{ ElementsMessageTiming }", `${E}message-timing`],
  ["{ MobileComposer }", `${E}mobile-composer`],
  ["{ ElementsModelSelectorContent, ElementsModelSelectorRoot, ElementsModelSelectorTrigger, ElementsModelSelectorValue }", `${E}model-selector`],
  ["{ NumberTicker }", `${E}number-ticker`],
  ["{ Onboarding }", `${E}onboarding`],
  ["{ OptionList }", `${E}option-list`],
  ["{ PermissionGrant }", `${E}permission-grant`],
  ["{ PromptLibrary }", `${E}prompt-library`],
  ["{ QuestionFlow }", `${E}question-flow`],
  ["{ QuotaBanner }", `${E}quota-banner`],
  ["{ QuoteReply }", `${E}quote-reply`],
  ["{ ReadAloud }", `${E}read-aloud`],
  ["{ ElementsReasoningContent, ElementsReasoningRoot, ElementsReasoningText, ElementsReasoningTrigger }", `${E}reasoning`],
  ["{ ReasoningEffort }", `${E}reasoning-effort`],
  ["{ RecommendationCard }", `${E}recommendation-card`],
  ["{ RegenerateMenu }", `${E}regenerate-menu`],
  ["{ ResearchReport }", `${E}research-report`],
  ["{ RetrievalChunks }", `${E}retrieval-chunks`],
  ["{ ReviewableDiff }", `${E}reviewable-diff`],
  ["{ ScheduleCard }", `${E}schedule-card`],
  ["{ ScoreBreakdown }", `${E}score-breakdown`],
  ["{ ScrollAnchor }", `${E}scroll-anchor`],
  ["{ SettingsPanel }", `${E}settings-panel`],
  ["{ SharedConversation }", `${E}shared-conversation`],
  ["{ ShikiSyntaxHighlighter }", `${E}shiki-highlighter`],
  ["{ ElementsSources }", `${E}sources`],
  ["{ SpeakerIdentity }", `${E}speaker-identity`],
  ["{ SpecSheet }", `${E}spec-sheet`],
  ["{ StoppedRun }", `${E}stopped-run`],
  ["{ StreamingText }", `${E}streaming-text`],
  ["{ SubagentList }", `${E}subagent-list`],
  ["{ Suggestions }", `${E}suggestions`],
  ["{ TaskCard as ElementsTaskCard, TaskStateIcon }", `${E}task-card`],
  ["{ ThinkingIndicator }", `${E}thinking-indicator`],
  ["{ ElementsThreadList }", `${E}thread-list`],
  ["{ ThreadSearch }", `${E}thread-search`],
  ["{ Timeline }", `${E}timeline`],
  ["{ TodoList }", `${E}todo-list`],
  ["{ ToolCall }", `${E}tool-call`],
  ["{ ToolError }", `${E}tool-error`],
  ["{ ElementsToolGroup }", `${E}tool-group`],
  ["{ ToolTimeline }", `${E}tool-timeline`],
  ["{ TraceWaterfall }", `${E}trace-waterfall`],
  ["{ TypingIndicator }", `${E}typing-indicator`],
  ["{ ElementsVoiceOrb }", `${E}voice`],
  ["{ ElementsVoiceConversation }", `${E}voice-conversation`],
  ["{ WebPreview }", `${E}web-preview`],
  ["{ WebSearch }", `${E}web-search`],
  ["{ FileRoot, FileIconDisplay, FileName, FileSize }", `${E}file`],
  ["{ ThreadFollowupSuggestions }", `${E}follow-up-suggestions.aui`],
  ["{ GenerativeUI }", `${E}generative-ui`],
  ["{ HeatGraph }", `${E}heat-graph`],
  ["{ ImagePreview, ImageRoot }", `${E}image`],
  ["{ ClaudeLogo, GeminiLogo, OpenAILogo }", `${E}logos`],
  ["{ McpConfigDialog }", `${E}mcp-config.aui`],
  ["{ MermaidDiagram }", `${E}mermaid-diagram.aui`],
  ["{ MessageTiming }", `${E}message-timing.aui`],
  ["{ ModelSelector }", `${E}model-selector.aui`],
  ["{ ComposerQuotePreview, QuoteBlock, SelectionToolbar }", `${E}quote.aui`],
  ["{ ReasoningContent, ReasoningRoot, ReasoningText, ReasoningTrigger }", `${E}reasoning.aui`],
  ["{ AuiShikiSyntaxHighlighter }", `${E}shiki-highlighter.aui`],
  ["{ Sources }", `${E}sources.aui`],
  ["{ SyntaxHighlighter }", `${E}syntax-highlighter`],
  ["{ TaskGroup }", `${E}task-card.aui`],
  ["{ Thread }", `${E}thread.aui`],
  ["{ ThreadList }", `${E}thread-list.aui`],
  ["{ ToolFallback }", `${E}tool-fallback.aui`],
  ["{ ToolGroupContent, ToolGroupRoot, ToolGroupTrigger }", `${E}tool-group.aui`],
  ["{ VoiceControl, VoiceOrb }", `${E}voice.aui`],
  ["{ VoiceConversation }", `${E}voice-conversation.aui`],
];

/** What the page takes from @assistant-ui/react beyond the K4 chat's bindings (./proof.ts merges them into one line). */
export const AUI_RUNTIME_BINDINGS = [
  "ComposerPrimitive",
  "CompositeAttachmentAdapter",
  "SimpleImageAttachmentAdapter",
  "SimpleTextAttachmentAdapter",
  "createVoiceSession",
  "fromThreadMessageLike",
  "unstable_useMentionAdapter",
  "unstable_useSlashCommandAdapter",
  "useAssistantToolUI",
  "useVoiceControls",
  "type AppendMessage",
  "type ThreadMessage",
  "type ToolCallMessagePartComponent",
] as const;

/** Helpers and data the section uses (page-level code, after ./proof.ts's own helpers). */
export const AUI_PROOF_CODE = String.raw`
// assistant-ui, the owner's set (foundry-d16): a local runtime for the AUI connected items, and their data.
const AUI_REPLY = "This page has no model behind it: nothing is sent anywhere."
const auiTextOf = (m: AppendMessage) => m.content.map((p) => (p.type === "text" ? p.text : "")).join("")
const AUI_DONE = { timing: { streamStartTime: 0, firstTokenTime: 420, totalStreamTime: 2400, tokenCount: 182, tokensPerSecond: 76, totalChunks: 41, toolCallCount: 0 }, custom: { usage: { inputTokens: 18400, outputTokens: 182, reasoningTokens: 640, cachedInputTokens: 9200 } } }
const auiAsk = (text: string, extra: Record<string, unknown> = {}): ThreadMessageLike => ({ role: "user", content: text, ...extra }) as ThreadMessageLike
const auiAnswer = (content: ThreadMessageLike["content"]): ThreadMessageLike => ({ role: "assistant", content, metadata: AUI_DONE })
const auiNested = (ms: ThreadMessageLike[]): ThreadMessage[] => ms.map((m, i) => fromThreadMessageLike(m, "nested-" + i, { type: "complete", reason: "stop" }))
const AUI_ATTACHMENTS = new CompositeAttachmentAdapter([new SimpleImageAttachmentAdapter(), new SimpleTextAttachmentAdapter()])

function AuiVoiceOnMount() {
  const { connect } = useVoiceControls()
  useEffect(() => { connect() }, [connect])
  return null
}

function AuiToolUI({ name, render }: { name: string; render: ToolCallMessagePartComponent }) {
  useAssistantToolUI({ toolName: name, render, display: "standalone" })
  return null
}

/** Messages in React state, no model: sending appends your message and a fixed reply. */
function AuiRuntime({ initial, threads, suggestions, voice, attachments, tools, children }: { initial: ThreadMessageLike[]; threads?: [string, string][]; suggestions?: string[]; voice?: boolean; attachments?: boolean; tools?: Record<string, ToolCallMessagePartComponent>; children?: ReactNode }) {
  const [messages, setMessages] = useState<readonly ThreadMessageLike[]>(initial)
  const [threadId, setThreadId] = useState(threads ? threads[0][0] : "main")
  const adapters = useMemo(() => {
    const a: Record<string, unknown> = { feedback: { submit: () => {} } }
    if (threads) a.threadList = { threadId, threads: threads.map(([id, title]) => ({ id, title, status: "regular" })), onSwitchToThread: (id: string) => setThreadId(id), onSwitchToNewThread: () => setThreadId(threads[0][0]) }
    if (attachments) a.attachments = AUI_ATTACHMENTS
    if (voice) a.voice = { connect: (o: { abortSignal?: AbortSignal }) => createVoiceSession(o, async (h) => { h.setStatus({ type: "running" }); h.emitTranscript({ role: "user", text: "Make the accent warmer.", isFinal: true }); h.emitTranscript({ role: "assistant", text: "Done: primary moved toward orange.", isFinal: true }); h.emitMode("listening"); h.emitVolume(0.45); return { disconnect: () => h.end("finished"), mute: () => {}, unmute: () => {} } }) }
    return a
  }, [threads, threadId, voice, attachments])
  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    setMessages: (ms: readonly ThreadMessageLike[]) => setMessages(ms),
    onNew: async (m: AppendMessage) => { const text = auiTextOf(m); setMessages((ms) => [...ms, { role: "user", content: text }, { role: "assistant", content: AUI_REPLY }]) },
    convertMessage: (m: ThreadMessageLike) => m,
    isRunning: false,
    ...(suggestions ? { suggestions: suggestions.map((prompt) => ({ prompt })) } : {}),
    adapters,
  } as never)
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      {voice ? <AuiVoiceOnMount /> : null}
      {Object.entries(tools ?? {}).map(([name, render]) => <AuiToolUI key={name} name={name} render={render} />)}
      {children}
    </AssistantRuntimeProvider>
  )
}

/** One assistant message drawn with MarkdownText and the given components (the renderers). */
function AuiRendered({ markdown, components }: { markdown: string; components?: Record<string, unknown> }) {
  return (
    <AuiRuntime initial={[auiAnswer(markdown)]}>
      <ThreadPrimitive.Root className="max-w-md rounded-xl border p-3 text-sm">
        <ThreadPrimitive.Messages>
          {() => (
            <MessagePrimitive.Root>
              <MessagePrimitive.Parts components={{ Text: () => <MarkdownText components={components as never} /> }} />
            </MessagePrimitive.Root>
          )}
        </ThreadPrimitive.Messages>
      </ThreadPrimitive.Root>
    </AuiRuntime>
  )
}

const AUI_FENCE = String.fromCharCode(96, 96, 96)
const AUI_TS = AUI_FENCE + "ts\nconst ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)\nexport const passes = ratio(1, 0.18) >= 4.5\n" + AUI_FENCE
const AUI_THREADS: [string, string][] = [["t1", "Harbour dark mode"], ["t2", "RawBlock buttons"]]
const AUI_HELLO = [auiAsk("Is the theme ready to export?"), auiAnswer("Yes: every text pair passes 4.5:1 and dark mode is designed.")]
const AUI_TOOL = (id: string, name: string, args: Record<string, string>, result?: unknown) => ({ type: "tool-call" as const, toolCallId: id, toolName: name, args, argsText: JSON.stringify(args), result })
const AUI_TASKS = [auiAsk("Check the theme before I export it."), auiAnswer([{ type: "text", text: "I asked a subagent to check contrast." }, { ...AUI_TOOL("task-1", "task", { description: "Check contrast in both modes" }, { summary: "Two roles close." }), messages: auiNested([auiAsk("Check contrast in both modes."), auiAnswer("Nothing fails.")]) }] as never)]
const AUI_HEAT = Array.from({ length: 364 }, (_, i) => { const d = new Date(Date.UTC(2025, 9, 1 + i)); return { date: d.toISOString().slice(0, 10), count: d.getUTCDay() % 6 !== 0 ? (i * 7) % 9 : 0 } })
const AUI_BLANK_TILE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
const AUI_SLASH = [{ id: "summarize", description: "Summarize this thread", icon: "FileText", execute: () => {} }, { id: "fix", description: "Fix contrast problems", icon: "Wrench", execute: () => {} }]
const AUI_HANDOFF = typeof btoa === "undefined" ? "" : btoa("# Harbour\n\nImport theme.css before tailwind.css.\n")
const AUI_BRACKETS = { parse(text: string) { const out: ({ kind: "text"; text: string } | { kind: "mention"; type: string; label: string; id: string })[] = []; let last = 0; for (const m of text.matchAll(/@\[([^\]]+)\]\(([^)]+)\)/g)) { if ((m.index ?? 0) > last) out.push({ kind: "text", text: text.slice(last, m.index) }); out.push({ kind: "mention", type: "user", label: m[1], id: m[2] }); last = (m.index ?? 0) + m[0].length } if (last < text.length) out.push({ kind: "text", text: text.slice(last) }); return out } }
const AUI_CARD = { $type: "Card", title: "Harbour", children: [{ $type: "Text", value: "A calm theme with one strong accent." }, { $type: "Row", justify: "between", align: "center", children: [{ $type: "Caption", value: "31 roles, both modes" }, { $type: "Badge", value: "AA", variant: "success" }] }, { $type: "Button", label: "Export", buttonStyle: "primary", block: true }] }
const AUI_WEATHER = { $type: "Card", children: [{ $type: "Row", justify: "between", children: [{ $type: "Text", value: "Lisbon", weight: "semibold" }, { $type: "Icon", name: "sun" }] }, { $type: "Text", value: "24°", size: "3xl" }, { $type: "Caption", value: "Sunny" }] }

/** The approval card as the thread's run_command UI (as the kitchen sink's K4 chat). */
function AuiRunCommandCard({ command }: { command: string }) {
  const [state, setState] = useState<"request" | "running" | "done" | "denied">("request")
  return <ApprovalCard state={state} title="Run a command" subtitle="Asks before it runs" command={command} onDeny={() => setState("denied")} onAllowOnce={() => setState("done")} />
}
const AuiRunCommand: ToolCallMessagePartComponent = ({ args }) => <AuiRunCommandCard command={String((args as { command?: string })?.command ?? "")} />

function AuiTriggers() {
  const slash = unstable_useSlashCommandAdapter({ commands: AUI_SLASH } as never)
  const mention = unstable_useMentionAdapter()
  return (
    <>
      <ComposerTriggerPopover char="/" {...(slash as any)} />
      <ComposerTriggerPopover char="@" {...(mention as any)} />
    </>
  )
}

/** One second of silence as a WAV, made in the page (a media file the page needs no network for). */
function useSilentClip() {
  const [url, setUrl] = useState("")
  useEffect(() => {
    const rate = 8000, n = rate
    const buf = new ArrayBuffer(44 + n)
    const v = new DataView(buf)
    const w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)) }
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
    v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true)
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
    const u = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }))
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [])
  return url
}

function AuiPictures() {
  const wide = useThemePicture(320, 200)
  const tall = useThemePicture(180, 280)
  const clip = useSilentClip()
  return (
    <>
      <Guard name="elements-image-gallery"><div id="proof-aui-elements-image-gallery" className="w-80">{wide && tall && <ImageGallery images={[{ id: "1", src: wide, alt: "A picture" }, { id: "2", src: tall, alt: "A tall picture" }, { id: "3", src: wide, alt: "Another picture" }]} />}</div></Guard>
      <Guard name="elements-link-preview"><div id="proof-aui-elements-link-preview" className="w-80">{wide && <LinkPreview href="https://example.com/themes/harbour" title="Harbour" description="A calm theme for dashboards." image={wide} siteName="Example themes" />}</div></Guard>
      <Guard name="elements-media-player"><div id="proof-aui-elements-media-player" className="flex w-80 flex-col gap-2">{clip && <AudioPlayer src={clip} title="A clip" artwork={tall || undefined} durationMs={1000} />}{clip && <ElementsVideoPlayer src={clip} poster={wide || undefined} title="The theme in motion" />}</div></Guard>
      <Guard name="image"><div id="proof-aui-image" className="w-80">{wide && <ImageRoot><ImagePreview src={wide} alt="The mood board" /></ImageRoot>}</div></Guard>
      <Guard name="assistant-attachment">
        <div id="proof-aui-assistant-attachment" className="w-96">
          {tall && (
            <AuiRuntime attachments initial={[auiAsk("Build a theme from this picture.", { attachments: [{ id: "a1", type: "image", name: "mood.png", contentType: "image/png", status: { type: "complete" }, content: [{ type: "image", image: tall }] }] }), auiAnswer("I took the accent from the warm band.")]}>
              <Thread autoFocus={false} />
              <ThreadPrimitive.Root>
                <ThreadPrimitive.Messages>{() => <MessagePrimitive.Root><UserMessageAttachments /></MessagePrimitive.Root>}</ThreadPrimitive.Messages>
                <ComposerPrimitive.Root className="flex items-center gap-2 rounded-xl border p-2"><ComposerAttachments /><ComposerAddAttachment /><ComposerPrimitive.Input aria-label="Message with a file" /></ComposerPrimitive.Root>
              </ThreadPrimitive.Root>
            </AuiRuntime>
          )}
        </div>
      </Guard>
    </>
  )
}
`;

/** The section's JSX (inside the page's <main>). */
export const AUI_PROOF_SECTION = String.raw`
      <Section title="assistant-ui: the owner's set">
        <Guard name="elements-loading-state"><div id="proof-aui-elements-loading-state"><GenerationLoader label="Generating" tick={7} /></div></Guard>
        <Guard name="elements-thinking-indicator"><div id="proof-aui-elements-thinking-indicator"><ThinkingIndicator label="Checking contrast" elapsed="12s" /></div></Guard>
        <Guard name="elements-streaming-text"><div id="proof-aui-elements-streaming-text" className="w-80"><StreamingText segments={[{ text: "Primary reads " }, { text: "--primary", mono: true }]} count={30} streaming={false} /></div></Guard>
        <Guard name="elements-typing-indicator"><div id="proof-aui-elements-typing-indicator"><TypingIndicator /></div></Guard>
        <Guard name="elements-reasoning-effort"><div id="proof-aui-elements-reasoning-effort" className="w-80"><ReasoningEffort levels={[{ key: "low", label: "Low", budget: 1024 }, { key: "high", label: "High", budget: 32768 }]} selectedKey="low" spent={880} /></div></Guard>
        <Guard name="elements-guardrail-notice"><div id="proof-aui-elements-guardrail-notice" className="w-80"><GuardrailNotice title="I can't copy a brand's palette" explanation="I can build one near it." policy="Trademarks" alternatives={["Build a neighbouring palette"]} /></div></Guard>
        <Guard name="elements-message-pair"><div id="proof-aui-elements-message-pair" className="w-80"><MessagePair userMessage="Primary or accent?" words={["Primary ", "fills ", "actions."]} visibleWords={3} streaming={false} /></div></Guard>
        <Guard name="elements-message-branches"><div id="proof-aui-elements-message-branches" className="w-80"><MessageBranches variants={["One answer.", "Another answer."]} index={0} onIndexChange={() => {}} /></div></Guard>
        <Guard name="elements-message-actions"><div id="proof-aui-elements-message-actions"><MessageActions copied={false} reaction={null} regenerating={false} onCopy={() => {}} onReactionChange={() => {}} onRegenerate={() => {}} onMore={() => {}} /></div></Guard>
        <Guard name="elements-error-state"><div id="proof-aui-elements-error-state" className="w-80"><ErrorState title="The export stopped" detail="design/ is read-only." retrying={false} onRetry={() => {}} /></div></Guard>
        <Guard name="elements-message-queue"><div id="proof-aui-elements-message-queue" className="w-80"><MessageQueue running="Raise muted text contrast" queued={[{ id: "q1", text: "Then export" }]} /></div></Guard>
        <Guard name="elements-edit-message"><div id="proof-aui-elements-edit-message" className="w-80"><EditMessage value="Make the radius 12px" discardedReplies={1} editing /></div></Guard>
        <Guard name="elements-feedback-dialog"><div id="proof-aui-elements-feedback-dialog" className="w-80"><FeedbackDialog reasons={["Wrong colour", "Too long"]} selected={["Wrong colour"]} note="" sent={false} /></div></Guard>
        <Guard name="elements-stopped-run"><div id="proof-aui-elements-stopped-run" className="w-80"><StoppedRun words={["I'll ", "start ", "with "]} reason="Stopped by you" /></div></Guard>
        <Guard name="elements-day-separator"><div id="proof-aui-elements-day-separator" className="w-80"><DaySeparator messages={[{ id: "d1", day: "Today", time: "09:05", role: "user", text: "Soften the corners." }, { id: "d2", day: "Today", time: "09:05", role: "assistant", text: "Radius is 4px now." }]} /></div></Guard>
        <Guard name="elements-speaker-identity"><div id="proof-aui-elements-speaker-identity" className="w-80"><SpeakerIdentity turns={[{ id: "t1", kind: "user", name: "You", text: "Check the theme." }, { id: "t2", kind: "agent", name: "Foundry", text: "On it." }]} /></div></Guard>
        <Guard name="elements-regenerate-menu"><div id="proof-aui-elements-regenerate-menu" className="w-80"><RegenerateMenu options={[{ id: "same", label: "Same model", detail: "Try again" }]} open currentId="same" /></div></Guard>
        <Guard name="elements-confidence-marker"><div id="proof-aui-elements-confidence-marker" className="w-80"><ConfidenceMarker claims={[{ id: "c1", text: "Primary passes 4.5:1", confidence: "grounded", basis: "Measured" }]} hoveredId="c1" /></div></Guard>
        <Guard name="elements-tool-call"><div id="proof-aui-elements-tool-call" className="w-80"><ToolCall label="Searched the theme" activeLabel="Searching" query="contrast under 4.5" request="{}" result="{}" running={false} open onOpenChange={() => {}} /></div></Guard>
        <Guard name="elements-tool-timeline"><div id="proof-aui-elements-tool-timeline" className="w-80"><ToolTimeline steps={[]} visibleSteps={0} streaming={false} open onOpenChange={() => {}} restingLabel="Worked through 3 steps" activeLabel="Working" stats={[{ file: "theme.json", added: 2, removed: 2 }]} /></div></Guard>
        <Guard name="elements-reviewable-diff"><div id="proof-aui-elements-reviewable-diff" className="w-96"><ReviewableDiff filename="theme.json" hunks={[{ id: "h1", range: "@@ -1 +1 @@", decision: "pending", lines: [{ kind: "removed", text: "radius: 10px" }, { kind: "added", text: "radius: 4px" }] }]} /></div></Guard>
        <Guard name="elements-file-tree"><div id="proof-aui-elements-file-tree" className="w-80"><FileTree nodes={[{ path: "design", name: "design", depth: 0, kind: "folder" }, { path: "design/theme.css", name: "theme.css", depth: 1, kind: "file", additions: 48 }]} visibleCount={2} totalAdditions={48} totalDeletions={0} /></div></Guard>
        <Guard name="elements-elicitation-form"><div id="proof-aui-elements-elicitation-form" className="w-80"><ElicitationForm server="foundry" message="A few details first." fields={[{ name: "name", label: "Theme name", value: "Harbour", kind: "text" }]} state="request" /></div></Guard>
        <Guard name="elements-mcp-server-panel"><div id="proof-aui-elements-mcp-server-panel" className="w-80"><McpServerPanel servers={[{ id: "f", name: "Foundry", transport: "stdio", status: "connected", tools: ["export_theme"] }]} expandedId="f" /></div></Guard>
        <Guard name="elements-tool-error"><div id="proof-aui-elements-tool-error" className="w-80"><ToolError name="export_theme" target="design/" message="Permission denied" attempt={1} maxAttempts={3} retrying={false} /></div></Guard>
        <Guard name="elements-permission-grant"><div id="proof-aui-elements-permission-grant" className="w-80"><PermissionGrant capability="Write files" requester="Foundry" reach={["design/"]} scope="pending" /></div></Guard>
        <Guard name="elements-computer-use"><div id="proof-aui-elements-computer-use" className="w-80"><ComputerUse url="localhost" steps={[{ id: "s1", action: "Click", target: "Save", x: 80, y: 20 }]} activeIndex={0}><div className="aspect-video bg-muted" /></ComputerUse></div></Guard>
        <Guard name="elements-code-runner"><div id="proof-aui-elements-code-runner" className="w-80"><CodeRunner language="ts" code="console.log(4.54)" state="ok" output={["4.54"]} durationMs={38} /></div></Guard>
        <Guard name="elements-web-search"><div id="proof-aui-elements-web-search" className="w-80"><WebSearch query="dark mode contrast" results={[{ title: "Contrast", domain: "w3.org" }]} visibleResults={1} searching={false} cycle={0} /></div></Guard>
        <Guard name="elements-inline-citation"><div id="proof-aui-elements-inline-citation" className="w-80"><InlineCitation>Body text needs 4.5:1<Citation index={0} source={{ domain: "w3.org", title: "Contrast (Minimum)", snippet: "4.5:1 for body text." }} />.</InlineCitation></div></Guard>
        <Guard name="elements-image-generation"><div id="proof-aui-elements-image-generation" className="w-80"><ImageGeneration prompt="A harbour at dawn" generating={false} /></div></Guard>
        <AuiPictures />
        <Guard name="elements-retrieval-chunks"><div id="proof-aui-elements-retrieval-chunks" className="w-80"><RetrievalChunks query="chat preview" chunks={[{ id: "k1", source: "PRD.md", locator: "R9", score: 0.9, text: "No network, no keys." }]} visibleCount={1} searching={false} /></div></Guard>
        <Guard name="elements-document-reference"><div id="proof-aui-elements-document-reference" className="w-80"><DocumentReference title="Guide.pdf" pages={14} anchors={[{ page: 3, quote: "Every role has two values." }]} activePage={3} /></div></Guard>
        <Guard name="elements-memory-chips"><div id="proof-aui-elements-memory-chips" className="w-80"><MemoryChips chips={[{ id: "m1", text: "Prefers square corners", change: "added" }]} /></div></Guard>
        <Guard name="elements-research-report"><div id="proof-aui-elements-research-report" className="w-80"><ResearchReport title="How presets differ" sections={[{ id: "r1", heading: "Shared roles", state: "done", sources: 2, preview: "All read 31 roles." }]} sourcesRead={2} /></div></Guard>
        <Guard name="elements-map-answer"><div id="proof-aui-elements-map-answer" className="w-80"><MapAnswer pins={[{ id: "p1", label: "Studio", detail: "Edits", x: 20, y: 60 }, { id: "p2", label: "App", detail: "Reads", x: 80, y: 40 }]} activeId="p1" route /></div></Guard>
        <Guard name="elements-geo-map"><div id="proof-aui-elements-geo-map" className="w-80"><GeoMap places={[{ id: "a", lat: 38.72, lng: -9.14, label: "Lisbon" }, { id: "b", lat: 41.16, lng: -8.63, label: "Porto" }]} tileUrl={AUI_BLANK_TILE} attribution="No map tiles" height={160} /></div></Guard>
        <Guard name="elements-data-table"><div id="proof-aui-elements-data-table" className="w-96"><DataTable columns={[{ key: "role", label: "Role" }, { key: "ratio", label: "Contrast", format: { kind: "number", decimals: 2 } }]} rows={[{ role: "foreground", ratio: 17.4 }, { role: "muted", ratio: 4.61 }]} rowKey="role" /></div></Guard>
        <Guard name="elements-number-ticker"><div id="proof-aui-elements-number-ticker"><NumberTicker value={31} label="Roles" /></div></Guard>
        <Guard name="elements-chart"><div id="proof-aui-elements-chart" className="w-80"><Chart label="Exports" value="214" delta="+18%" trend="up" points={[42, 48, 45, 53, 58]} visibleCount={5} /></div></Guard>
        <Guard name="elements-web-preview"><div id="proof-aui-elements-web-preview" className="w-80"><WebPreview origin="localhost:5173" loading={false}><div className="p-4 text-sm">Harbour</div></WebPreview></div></Guard>
        <Guard name="elements-diagram"><div id="proof-aui-elements-diagram" className="w-80"><Diagram title="Token to app" zoom={1}><div className="p-4 text-sm">Bundle, export, app</div></Diagram></div></Guard>
        <Guard name="elements-flow-graph"><div id="proof-aui-elements-flow-graph" className="w-80"><FlowGraph nodes={[{ id: "a", label: "Import", column: 0, row: 0, state: "done" }, { id: "b", label: "Export", column: 1, row: 0, state: "active" }]} edges={[{ from: "a", to: "b" }]} visibleCount={2} /></div></Guard>
        <Guard name="elements-activity-graph"><div id="proof-aui-elements-activity-graph" className="w-96"><ActivityGraph data={AUI_HEAT} start="2025-10-01" end="2026-09-29" title="Theme edits" total="1,284" /></div></Guard>
        <Guard name="elements-math-block"><div id="proof-aui-elements-math-block" className="w-80"><MathBlock label="Contrast" steps={[{ expression: <>ratio = <Frac over={<>L<Sup>1</Sup> + 0.05</>} under="0.23" /></> }]} visibleSteps={1} /></div></Guard>
        <Guard name="elements-spec-sheet"><div id="proof-aui-elements-spec-sheet" className="w-80"><SpecSheet title="Neutral" rows={[{ label: "Roles", value: "31" }]} visibleCount={1} /></div></Guard>
        <Guard name="elements-comparison-card"><div id="proof-aui-elements-comparison-card" className="w-96"><ComparisonCard traitLabels={["Corners"]} options={[{ id: "n", name: "Neutral", headline: "Quiet", traits: ["Soft"] }, { id: "r", name: "RawBlock", headline: "Loud", traits: ["Square"] }]} recommendedId="n" reason="Dense dashboards." /></div></Guard>
        <Guard name="elements-timeline"><div id="proof-aui-elements-timeline" className="w-80"><Timeline events={[{ id: "e1", when: "past", time: "09:02", title: "Imported" }, { id: "e2", when: "now", time: "09:40", title: "Checking" }]} visibleCount={2} /></div></Guard>
        <Guard name="elements-job-progress"><div id="proof-aui-elements-job-progress" className="w-80"><JobProgress title="Exporting" stages={[{ name: "Compile", weight: 1 }, { name: "Write", weight: 1 }]} stageIndex={1} stageProgress={0.5} eta="40s" /></div></Guard>
        <Guard name="elements-score-breakdown"><div id="proof-aui-elements-score-breakdown" className="w-80"><ScoreBreakdown verdict="Ready" total={79} outOf={100} criteria={[{ label: "Contrast", score: 9, weight: 3 }]} visibleCount={1} /></div></Guard>
        <Guard name="elements-agent-plan"><div id="proof-aui-elements-agent-plan" className="w-80"><AgentPlan title="Plan" steps={["Read", "Fix", "Export"]} activeIndex={1} /></div></Guard>
        <Guard name="elements-subagent-list"><div id="proof-aui-elements-subagent-list" className="w-80"><SubagentList agents={[{ name: "Contrast", model: "small" }]} completedCount={1} progress={[1]} showSummary={false} summaryAgent={{ name: "Lead", model: "large" }} /></div></Guard>
        <Guard name="elements-task-card"><div id="proof-aui-elements-task-card" className="flex w-80 flex-col gap-2"><ElementsTaskCard label="Check contrast" state="done" elapsed="14s" /><TaskStateIcon state="working" /></div></Guard>
        <Guard name="task-card"><div id="proof-aui-task-card" className="w-96"><AuiRuntime initial={AUI_TASKS}><Thread autoFocus={false} components={{ TaskGroup: TaskGroup }} /></AuiRuntime></div></Guard>
        <Guard name="elements-agent-status"><div id="proof-aui-elements-agent-status"><ElementsAgentStatus state="working" label="Checking contrast" elapsed="12s" /></div></Guard>
        <Guard name="agent-status"><div id="proof-aui-agent-status" className="w-80"><AuiRuntime initial={AUI_TASKS}><AgentStatus /><TaskTray /></AuiRuntime></div></Guard>
        <Guard name="elements-option-list"><div id="proof-aui-elements-option-list" className="w-80"><OptionList options={[{ id: "l", label: "Light first" }, { id: "d", label: "Dark first" }]} defaultValue={["d"]} /></div></Guard>
        <Guard name="elements-question-flow"><div id="proof-aui-elements-question-flow" className="w-80"><QuestionFlow steps={[{ id: "q", question: "How should it feel?", options: [{ id: "calm", label: "Calm" }, { id: "bold", label: "Bold" }] }]} /></div></Guard>
        <Guard name="elements-recommendation-card"><div id="proof-aui-elements-recommendation-card" className="w-80"><RecommendationCard state="idle" question="Which preset?" confidenceLabel="Strong fit" acceptedLabel="Neutral">Neutral keeps dashboards readable.</RecommendationCard></div></Guard>
        <Guard name="elements-artifact-card"><div id="proof-aui-elements-artifact-card" className="w-80"><ArtifactCard title="HANDOFF.md" meta="Markdown" words={412} /></div></Guard>
        <Guard name="elements-todo-list"><div id="proof-aui-elements-todo-list" className="w-80"><TodoList items={[{ id: "t1", text: "Import", status: "done" }, { id: "t2", text: "Export", status: "active" }]} /></div></Guard>
        <Guard name="elements-agent-card"><div id="proof-aui-elements-agent-card" className="w-80"><AgentCard name="Theme assistant" description="Edits bundles." provider="Foundry" version="1.0" model="local" endpoint="localhost" skills={[{ name: "Contrast repair", description: "Raises pairs under 4.5:1" }]} connected={false} /></div></Guard>
        <Guard name="elements-agent-handoff"><div id="proof-aui-elements-agent-handoff" className="w-80"><AgentHandoff from="Theme assistant" to="Registry agent" reason="Ready to publish" carried={["theme.json"]} settled /></div></Guard>
        <Guard name="elements-background-inbox"><div id="proof-aui-elements-background-inbox" className="w-80"><BackgroundInbox runs={[{ id: "r1", title: "Export", state: "ready", elapsed: "41s" }]} /></div></Guard>
        <Guard name="elements-checkpoint-history"><div id="proof-aui-elements-checkpoint-history" className="w-80"><CheckpointHistory checkpoints={[{ id: "c1", label: "Imported", at: "09:02", files: 1 }]} currentId="c1" /></div></Guard>
        <Guard name="elements-schedule-card"><div id="proof-aui-elements-schedule-card" className="w-80"><ScheduleCard name="Nightly check" cadence="Weekdays 09:00" nextRun="Tomorrow" enabled history={[{ id: "h1", at: "Mon", ok: true }]} /></div></Guard>
        <Guard name="elements-trace-waterfall"><div id="proof-aui-elements-trace-waterfall" className="w-80"><TraceWaterfall spans={[{ id: "s1", name: "export", depth: 0, startMs: 0, durationMs: 400, status: "completed" }]} totalMs={400} visibleCount={1} /></div></Guard>
        <Guard name="elements-cost-meter"><div id="proof-aui-elements-cost-meter" className="w-80"><CostMeter runCost="$0.10" sessionCost="$0.84" lines={[{ model: "large", inputTokens: 18400, outputTokens: 1200, cost: "$0.07", share: 0.7 }]} /></div></Guard>
        <Guard name="elements-quota-banner"><div id="proof-aui-elements-quota-banner" className="w-80"><QuotaBanner used={41} limit={50} unit="exports" resetsIn="6 days" upgradeLabel="Raise the limit" /></div></Guard>
        <Guard name="elements-composer">
          <div id="proof-aui-elements-composer" className="relative flex w-96 flex-col justify-end gap-3 pt-40">
            <Composer>
              <ComposerMenu open><ComposerCommandItem command={{ name: "summarize", description: "Summarize", icon: ClaudeLogo }} active /><ComposerPersonItem person={{ name: "Robin", role: "human" }} active={false} /><ComposerModelItem entry={{ name: "Large", meta: "Whole themes" }} selected /></ComposerMenu>
              <ComposerBar>
                <ElementsComposerAttachments><ComposerAttachmentChip attachment={{ name: "brief.txt", meta: "8 KB", state: "done", kind: "text" }} /></ElementsComposerAttachments>
                <ComposerInput defaultValue="Make it calmer" aria-label="Message" />
                <ComposerToolbar><ComposerAttachButton /><ComposerActions><ComposerContext usage={{ system: 1400, tools: 3100, messages: 42000, total: 128000 }} /><ComposerModelTrigger model="Large" open={false} /><ComposerVoiceButton active={false} /><ComposerSend streaming={false} idle={false} /></ComposerActions></ComposerToolbar>
              </ComposerBar>
            </Composer>
            <Composer><ComposerBar><ComposerVoice recording seconds={7} /></ComposerBar></Composer>
          </div>
        </Guard>
        <Guard name="elements-draft-restore"><div id="proof-aui-elements-draft-restore" className="w-80"><DraftRestore draft="Square the badges" savedAt="2 minutes ago" /></div></Guard>
        <Guard name="elements-context-breakdown"><div id="proof-aui-elements-context-breakdown" className="w-80"><ContextBreakdown segments={[{ label: "System", tokens: 1400, tint: "bg-foreground/20" }, { label: "Conversation", tokens: 42000, tint: "bg-highlight/70" }]} limit={128000} /></div></Guard>
        <Guard name="elements-prompt-library"><div id="proof-aui-elements-prompt-library" className="w-80"><PromptLibrary prompts={[{ id: "p1", name: "Contrast audit", body: "List pairs under {{ratio}}:1", variables: ["ratio"] }]} query="" selectedId="p1" /></div></Guard>
        <Guard name="elements-command-palette"><div id="proof-aui-elements-command-palette" className="w-80"><CommandPalette commands={[{ id: "c1", label: "Export", group: "Theme", keys: ["Ctrl", "E"] }]} query="" activeId="c1" /></div></Guard>
        <Guard name="elements-voice-conversation"><div id="proof-aui-elements-voice-conversation" className="w-80"><ElementsVoiceConversation mode="speaking" amplitude={0.5} transcript={[{ id: "v1", role: "user", text: "Warmer accent." }]} /></div></Guard>
        <Guard name="voice-conversation"><div id="proof-aui-voice-conversation" className="w-80"><AuiRuntime initial={[]} voice><VoiceConversation /></AuiRuntime></div></Guard>
        <Guard name="elements-read-aloud"><div id="proof-aui-elements-read-aloud" className="w-80"><ReadAloud words={["Your ", "theme ", "is ", "ready."]} spokenIndex={1} playing={false} rate={1} elapsed="0:01" duration="0:03" /></div></Guard>
        <Guard name="elements-chat-panel"><div id="proof-aui-elements-chat-panel" className="w-80"><ChatPanel><ChatPanelMessages><ChatPanelUserMessage>Darker rail?</ChatPanelUserMessage><ChatPanelAssistantMessage>Yes: set the sidebar background.</ChatPanelAssistantMessage><ChatPanelTyping /></ChatPanelMessages><ChatPanelComposer placeholder="Ask..." /></ChatPanel></div></Guard>
        <Guard name="elements-empty-state"><div id="proof-aui-elements-empty-state" className="w-80"><EmptyState><EmptyStateGreeting>What are we theming?</EmptyStateGreeting><EmptyStateSuggestions><EmptyStateSuggestion index={0}>Design a dark mode</EmptyStateSuggestion></EmptyStateSuggestions><EmptyStateComposer placeholder="Describe the theme..." /></EmptyState></div></Guard>
        <Guard name="elements-scroll-anchor"><div id="proof-aui-elements-scroll-anchor" className="w-80"><ScrollAnchor messages={[{ role: "user", text: "Why is focus thicker?" }, { role: "assistant", text: "RawBlock draws focus as a line." }]} paused /></div></Guard>
        <Guard name="elements-canvas-split"><div id="proof-aui-elements-canvas-split" className="w-[32rem]"><CanvasSplit><CanvasSplitThread><CanvasSplitMessage speaker="user">Draft the handoff.</CanvasSplitMessage></CanvasSplitThread><CanvasSplitDocument><CanvasSplitHeader title="HANDOFF.md" version={1} saved /><CanvasSplitBody><CanvasSplitLine heading>Harbour</CanvasSplitLine><CanvasSplitLine>Import theme.css first.</CanvasSplitLine></CanvasSplitBody></CanvasSplitDocument></CanvasSplit></div></Guard>
        <Guard name="elements-connection-state"><div id="proof-aui-elements-connection-state" className="w-80"><ConnectionState phase="reconnecting" attempt={2} /></div></Guard>
        <Guard name="elements-shared-conversation"><div id="proof-aui-elements-shared-conversation" className="w-80"><SharedConversation title="A calmer Harbour" sharedBy="Robin" sharedAt="Today" turns={[{ id: "s1", role: "user", text: "Make it calmer." }]} /></div></Guard>
        <Guard name="elements-conversation-search"><div id="proof-aui-elements-conversation-search" className="w-80"><ConversationSearch query="primary" hits={[{ id: "h1", before: "set the ", match: "primary", after: " to blue", position: 0.3 }]} activeIndex={0} /></div></Guard>
        <Guard name="elements-thread-search"><div id="proof-aui-elements-thread-search" className="w-80"><ThreadSearch threads={[{ id: "t1", title: "Harbour dark mode", group: "Pinned", preview: "4.6:1 now", pinned: true }]} query="" activeId="t1" /></div></Guard>
        <Guard name="elements-launcher-bubble"><div id="proof-aui-elements-launcher-bubble" className="w-80"><LauncherBubble open unread={2} greeting="Ask me about this theme." prompts={["What changed?"]} /></div></Guard>
        <Guard name="elements-settings-panel"><div id="proof-aui-elements-settings-panel" className="w-80"><SettingsPanel model="Large" models={["Large", "Small"]} systemPrompt="You edit themes." temperature={0.4} toggles={[{ key: "m", label: "Memory", detail: "Remember preferences", on: true }]} /></div></Guard>
        <Guard name="elements-onboarding"><div id="proof-aui-elements-onboarding" className="w-80"><Onboarding steps={[{ title: "Pick a preset", body: "Start from Neutral.", example: "Start from RawBlock" }]} index={0} /></div></Guard>
        <Guard name="elements-mobile-composer"><div id="proof-aui-elements-mobile-composer" className="w-80"><MobileComposer value="Darker rail" keyboardOpen={false} running={false} actions={["Photo"]} /></div></Guard>
        <Guard name="thread"><div id="proof-aui-thread" className="w-[32rem]"><AuiRuntime initial={[auiAsk("Does the send button follow my accent colour?"), auiAnswer([{ type: "text", text: "Yes: it is the primary button.\n\n" + AUI_TS }, AUI_TOOL("call-export", "run_command", { command: "foundry export theme.foundry.json --out ." })] as never)]} tools={{ run_command: AuiRunCommand }}><Thread autoFocus={false} /></AuiRuntime></div></Guard>
        <Guard name="assistant-modal"><div id="proof-aui-assistant-modal" className="relative h-24 w-80 [transform:translateZ(0)]"><AuiRuntime initial={AUI_HELLO} threads={AUI_THREADS}><AssistantModal /></AuiRuntime></div></Guard>
        <Guard name="assistant-sidebar"><div id="proof-aui-assistant-sidebar" className="h-96 w-[36rem]"><AuiRuntime initial={AUI_HELLO}><AssistantSidebar><div className="p-4 text-sm">Your app</div></AssistantSidebar></AuiRuntime></div></Guard>
        <Guard name="thread-list"><div id="proof-aui-thread-list" className="w-72"><AuiRuntime initial={AUI_HELLO} threads={AUI_THREADS}><ThreadList /></AuiRuntime></div></Guard>
        <Guard name="elements-thread-list"><div id="proof-aui-elements-thread-list" className="w-72"><ElementsThreadList threads={[{ id: "1", title: "Harbour dark mode", time: "09:40" }]} activeIndex={0} /></div></Guard>
        <Guard name="voice"><div id="proof-aui-voice" className="flex w-80 items-center gap-3"><AuiRuntime initial={[]} voice><VoiceOrb /><VoiceControl /></AuiRuntime></div></Guard>
        <Guard name="elements-voice"><div id="proof-aui-elements-voice" className="flex gap-3"><ElementsVoiceOrb state="listening" variant="blue" volume={0.4} /></div></Guard>
        <Guard name="reasoning"><div id="proof-aui-reasoning" className="w-96"><AuiRuntime initial={[auiAsk("Reuse the light primary?"), auiAnswer([{ type: "reasoning", text: "It would fall under 4.5:1 on the dark canvas." }, { type: "text", text: "No: use a lighter step." }] as never)]}><Thread autoFocus={false} /></AuiRuntime><ReasoningRoot defaultOpen><ReasoningTrigger /><ReasoningContent><ReasoningText>Checked both modes.</ReasoningText></ReasoningContent></ReasoningRoot></div></Guard>
        <Guard name="elements-reasoning"><div id="proof-aui-elements-reasoning" className="w-80"><ElementsReasoningRoot defaultOpen><ElementsReasoningTrigger /><ElementsReasoningContent><ElementsReasoningText>Checked both modes.</ElementsReasoningText></ElementsReasoningContent></ElementsReasoningRoot></div></Guard>
        <Guard name="message-timing"><div id="proof-aui-message-timing" className="w-80"><AuiRuntime initial={[auiAsk("Summarize."), auiAnswer("172 items written.")]}><ThreadPrimitive.Root><ThreadPrimitive.Messages>{() => <MessagePrimitive.Root><MessagePrimitive.Parts /><MessageTiming /></MessagePrimitive.Root>}</ThreadPrimitive.Messages></ThreadPrimitive.Root></AuiRuntime></div></Guard>
        <Guard name="elements-message-timing"><div id="proof-aui-elements-message-timing" className="w-80"><ElementsMessageTiming stats={[{ label: "Total", value: "2.40s" }]} /></div></Guard>
        <Guard name="conversation-map"><div id="proof-aui-conversation-map" className="w-96"><AuiRuntime initial={[auiAsk("Start from RawBlock."), auiAnswer("Loaded."), auiAsk("Soften the corners."), auiAnswer("Radius is 4px.")]}><ThreadPrimitive.Root><ThreadPrimitive.Viewport autoScroll={false} className="relative max-h-48 overflow-y-auto pe-10"><ConversationMapAui side="right" /><ThreadPrimitive.Messages>{() => <MessagePrimitive.Root><MessagePrimitive.Parts /></MessagePrimitive.Root>}</ThreadPrimitive.Messages></ThreadPrimitive.Viewport></ThreadPrimitive.Root></AuiRuntime></div></Guard>
        <Guard name="elements-conversation-map"><div id="proof-aui-elements-conversation-map" className="w-80"><ConversationMap entries={[{ id: "c1", title: "Start from RawBlock" }, { id: "c2", title: "Soften the corners" }]} activeId="c1" /></div></Guard>
        <Guard name="context-display"><div id="proof-aui-context-display" className="flex w-80 items-center gap-3"><AuiRuntime initial={[auiAsk("Summarize."), auiAnswer("Done.")]}><ContextDisplayRing modelContextWindow={128000} /><ContextDisplayBar modelContextWindow={128000} /><ContextDisplayText modelContextWindow={128000} /></AuiRuntime></div></Guard>
        <Guard name="elements-context-display"><div id="proof-aui-elements-context-display" className="flex w-80 items-center gap-3"><ElementsContextDisplayBar modelContextWindow={128000} usage={{ totalTokens: 96000 }} /><ElementsContextDisplayRing modelContextWindow={128000} usage={{ totalTokens: 120000 }} /></div></Guard>
        <Guard name="mcp-config"><div id="proof-aui-mcp-config"><McpConfigDialog /></div></Guard>
        <Guard name="elements-message-attachment"><div id="proof-aui-elements-message-attachment" className="w-80"><MessageAttachments attachments={[{ id: "1", name: "brief.pdf", size: "88 KB", kind: "document", pages: 3 }]} /></div></Guard>
        <Guard name="follow-up-suggestions"><div id="proof-aui-follow-up-suggestions" className="w-96"><AuiRuntime initial={AUI_HELLO} suggestions={["Design dark mode next", "Check contrast"]}><ThreadFollowupSuggestions /><Thread autoFocus={false} /></AuiRuntime></div></Guard>
        <Guard name="elements-suggestions"><div id="proof-aui-elements-suggestions" className="w-80"><Suggestions suggestions={["Design dark mode next", "Check contrast"]} selectedSuggestion={null} cycle={0} onSuggestion={() => {}} /></div></Guard>
        <Guard name="tool-fallback"><div id="proof-aui-tool-fallback" className="w-96"><AuiRuntime initial={[auiAsk("Check the theme."), auiAnswer([AUI_TOOL("c1", "check_contrast", { mode: "dark" }, { failing: [] })] as never)]}><Thread autoFocus={false} components={{ ToolGroup: ({ children }: { children?: ReactNode }) => <>{children}</>, ToolFallback: ToolFallback }} /></AuiRuntime></div></Guard>
        <Guard name="tool-group"><div id="proof-aui-tool-group" className="w-96"><AuiRuntime initial={[auiAsk("Ship it."), auiAnswer([AUI_TOOL("g1", "check_contrast", { mode: "light" }, {}), AUI_TOOL("g2", "export_registry", { out: "design/" }, {})] as never)]}><Thread autoFocus={false} /></AuiRuntime><ToolGroupRoot variant="ghost" defaultOpen><ToolGroupTrigger count={2} active={false} /><ToolGroupContent><p className="text-sm">check_contrast, export_registry</p></ToolGroupContent></ToolGroupRoot></div></Guard>
        <Guard name="elements-tool-group"><div id="proof-aui-elements-tool-group" className="w-80"><ElementsToolGroup label="Ran 2 tools" tools={[{ id: "1", name: "check_contrast", target: "light", state: "done" }]} open onOpenChange={() => {}} /></div></Guard>
        <Guard name="quote"><div id="proof-aui-quote" className="w-96"><AuiRuntime initial={[auiAnswer("Accent is the quieter tint."), auiAsk("Can accent be warmer?", { metadata: { custom: { quote: { text: "Accent is the quieter tint.", messageId: "q1" } } } })]}><ThreadPrimitive.Root><ThreadPrimitive.Messages>{() => <MessagePrimitive.Root><MessagePrimitive.Quote>{(q) => <QuoteBlock {...q} />}</MessagePrimitive.Quote><MessagePrimitive.Parts /></MessagePrimitive.Root>}</ThreadPrimitive.Messages><ComposerPrimitive.Root><ComposerQuotePreview /><ComposerPrimitive.Input aria-label="Reply" /></ComposerPrimitive.Root></ThreadPrimitive.Root><SelectionToolbar /></AuiRuntime></div></Guard>
        <Guard name="elements-quote-reply"><div id="proof-aui-elements-quote-reply" className="w-80"><QuoteReply before="Primary fills actions. " selection="Accent is quieter" after="." actions={[{ key: "quote", label: "Quote", icon: "quote" }]} toolbarVisible /></div></Guard>
        <Guard name="sources"><div id="proof-aui-sources" className="w-96"><AuiRuntime initial={[auiAnswer([{ type: "text", text: "4.5:1 for body text." }, { type: "source", sourceType: "url", id: "s1", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum", title: "Contrast (Minimum)" }] as never)]}><ThreadPrimitive.Root><ThreadPrimitive.Messages>{() => <MessagePrimitive.Root className="flex flex-col items-start gap-2"><MessagePrimitive.Parts components={{ Source: Sources }} /></MessagePrimitive.Root>}</ThreadPrimitive.Messages></ThreadPrimitive.Root></AuiRuntime></div></Guard>
        <Guard name="elements-sources"><div id="proof-aui-elements-sources" className="w-80"><ElementsSources sources={[{ domain: "w3.org", title: "Contrast (Minimum)" }]} open={false} onOpenChange={() => {}} /></div></Guard>
        <Guard name="file"><div id="proof-aui-file" className="w-80"><FileRoot><FileIconDisplay mimeType="text/markdown" /><FileName>HANDOFF.md</FileName><FileSize bytes={49} /></FileRoot><AuiRuntime initial={[auiAnswer([{ type: "file", data: AUI_HANDOFF, mimeType: "text/markdown", filename: "HANDOFF.md" }] as never)]}><Thread autoFocus={false} /></AuiRuntime></div></Guard>
        <Guard name="model-selector"><div id="proof-aui-model-selector"><AuiRuntime initial={[]}><ModelSelector models={[{ id: "claude", name: "Claude", icon: <ClaudeLogo className="size-4" />, efforts: true }, { id: "gpt", name: "GPT", icon: <OpenAILogo className="size-4" /> }, { id: "gemini", name: "Gemini", icon: <GeminiLogo className="size-4" /> }]} defaultValue="claude" size="sm" /></AuiRuntime></div></Guard>
        <Guard name="elements-model-selector"><div id="proof-aui-elements-model-selector"><ElementsModelSelectorRoot models={[{ id: "large", name: "Large" }, { id: "small", name: "Small" }]} defaultValue="large"><ElementsModelSelectorTrigger><ElementsModelSelectorValue /></ElementsModelSelectorTrigger><ElementsModelSelectorContent /></ElementsModelSelectorRoot></div></Guard>
        <Guard name="composer-trigger-popover"><div id="proof-aui-composer-trigger-popover" className="relative flex w-96 flex-col justify-end pt-40"><AuiRuntime initial={[]}><ComposerPrimitive.Unstable_TriggerPopoverRoot><ComposerPrimitive.Root className="relative rounded-xl border p-2"><ComposerPrimitive.Input aria-label="Message with commands" placeholder="Type / or @" /><AuiTriggers /></ComposerPrimitive.Root></ComposerPrimitive.Unstable_TriggerPopoverRoot></AuiRuntime></div></Guard>
        <Guard name="directive-text"><div id="proof-aui-directive-text" className="w-80"><AuiRuntime initial={[auiAsk("Ask :mention[Contrast]{name=contrast} to check it.")]}><ThreadPrimitive.Root><ThreadPrimitive.Messages>{() => <MessagePrimitive.Root><MessagePrimitive.Parts components={{ Text: DirectiveText }} /></MessagePrimitive.Root>}</ThreadPrimitive.Messages></ThreadPrimitive.Root></AuiRuntime></div></Guard>
        <Guard name="elements-directive-text"><div id="proof-aui-elements-directive-text" className="w-80 text-sm"><DirectiveTextView text="Hand it to @[Robin](u1) for review." formatter={AUI_BRACKETS} /></div></Guard>
        <Guard name="syntax-highlighter"><div id="proof-aui-syntax-highlighter"><AuiRendered markdown={"Prism:\n\n" + AUI_TS} components={{ SyntaxHighlighter: SyntaxHighlighter }} /></div></Guard>
        <Guard name="shiki-highlighter"><div id="proof-aui-shiki-highlighter"><AuiRendered markdown={"Shiki:\n\n" + AUI_TS} components={{ SyntaxHighlighter: AuiShikiSyntaxHighlighter }} /></div></Guard>
        <Guard name="elements-shiki-highlighter"><div id="proof-aui-elements-shiki-highlighter" className="w-80"><ShikiSyntaxHighlighter language="css" code={":root {\n  --radius: 0.625rem;\n}"} /></div></Guard>
        <Guard name="mermaid-diagram"><div id="proof-aui-mermaid-diagram"><AuiRendered markdown={"Flow:\n\n" + AUI_FENCE + "mermaid\nflowchart LR\n  Bundle --> Export --> App\n" + AUI_FENCE} components={{ SyntaxHighlighter: MermaidDiagram }} /></div></Guard>
        <Guard name="elements-mermaid-diagram"><div id="proof-aui-elements-mermaid-diagram" className="w-96"><ElementsMermaidDiagram code={"flowchart LR\n  Edit --> Preview"} /></div></Guard>
        <Guard name="generative-ui"><div id="proof-aui-generative-ui" className="flex w-80 flex-col gap-3"><GenerativeUI spec={AUI_CARD} /><GenerativeUI spec={AUI_WEATHER} /></div></Guard>
        <Guard name="logos"><div id="proof-aui-logos" className="flex gap-3"><ClaudeLogo className="size-6" /><OpenAILogo className="size-6" /><GeminiLogo className="size-6" /></div></Guard>
        <Guard name="heat-graph"><div id="proof-aui-heat-graph" className="w-96 max-w-full overflow-x-auto"><HeatGraph data={AUI_HEAT} /></div></Guard>
      </Section>
`;
