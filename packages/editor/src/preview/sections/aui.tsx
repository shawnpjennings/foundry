// assistant-ui, the owner's set (foundry-d16): where the Registries gallery's assistant-ui groups take their specimens. The set
// is the owner's list (packages/catalog/registries/assistant-ui/chosen-elements-2026-10-02.txt, 149 elements from
// www.assistant-ui.com/elements), in its sections and order: Reasoning, Messages, Tool use, Knowledge, Structured output,
// Agents, Observability, Composer, Voice, Thread, AUI connected, Renderers, Primitives, Generative. Each element is a
// figure captioned with the owner's title and the registry item(s) it is drawn from (base-vega style, r.assistant-ui.com).
//
// The chat thread (K4's, ./aui-thread) renders with the gallery; every other element is a slot (./later.tsx, foundry-6as):
// its figure shell, caption and specimen (from one of seven modules, ./aui-specimens-<n>.tsx, by section) mount after
// the gallery's first paint, in idle time, or at once when its place scrolls into view. One load per module, then a store
// update that mounts the element in both panes in the same commit (not a per-name React.lazy, which let the panes
// drift, foundry-9dr), each specimen in its own error boundary. Until then its place is an empty figure frame. Heavy
// dependencies (Shiki, mermaid, Leaflet, the generative-ui renderer) arrive with their module, never with the gallery's
// first paint (foundry-5mz, foundry-p8c).
//
// Each specimen's root carries `foundry-aui-<slug>` (the owner's page slug); an overlay it opens `foundry-aui-<slug>-popup`
// where the item lets a caller name it. Everything is local and static: the AUI connected items run on the static
// local runtime (components/assistant-ui/static-runtime: no model, no network, no keys), pictures and media are the
// sink's own files, links do not navigate, and nothing fetches.
import type { ComponentType } from "react";
import { K4Thread } from "./aui-thread";
import { slotOf, specimenModule, type Slot, type SpecimenModule } from "./later";

const MODULES = {
  1: specimenModule("aui-specimens-1", () => import("./aui-specimens-1")),
  2: specimenModule("aui-specimens-2", () => import("./aui-specimens-2")),
  3: specimenModule("aui-specimens-3", () => import("./aui-specimens-3")),
  4: specimenModule("aui-specimens-4", () => import("./aui-specimens-4")),
  5: specimenModule("aui-specimens-5", () => import("./aui-specimens-5")),
  6: specimenModule("aui-specimens-6", () => import("./aui-specimens-6")),
  7: specimenModule("aui-specimens-7", () => import("./aui-specimens-7")),
} as const;
type Modules = typeof MODULES;
type NameIn<K extends keyof Modules> = keyof Awaited<ReturnType<Modules[K]["load"]>> & string;

/** The Shiki and mermaid renderers, each in its own module: the library loads when the gallery mounts it (first use). */
const SHIKI = specimenModule("aui-shiki", () => import("./aui-shiki"));
const MERMAID = specimenModule("aui-mermaid", () => import("./aui-mermaid"));

/** The slot of a specimen in ./aui-specimens-<key>.tsx. */
function later<K extends keyof Modules>(key: K, name: NameIn<K>): Slot {
  return slotOf<Record<NameIn<K>, unknown>>(MODULES[key] as unknown as SpecimenModule<Record<NameIn<K>, unknown>>, name);
}

export interface AuiItem {
  /** the owner's page slug (www.assistant-ui.com/elements/<slug>): the specimen's test id is `foundry-aui-<slug>`. */
  slug: string;
  /** the owner's title for it. */
  name: string;
  /** The registry item(s) it is drawn from. */
  item: string;
  /** Mounted after first paint, figure and all (every element but K4's thread). */
  slot?: Slot;
  /** Rendered with the gallery (K4's thread). */
  Specimen?: ComponentType;
  wide?: boolean;
  /** The figure's accessible name when the caption's would collide with the K4 contract's "Thread" (thread-list, thread-search). */
  label?: string;
}

/** the owner's sections, in his order, each with its elements. */
export const AUI_SECTIONS: readonly { title: string; items: readonly AuiItem[] }[] = [
  {
    title: "Reasoning",
    items: [
      { slug: "loading-state", name: "Loader", item: "elements-loading-state", slot: later(1, "LoadingStateSpecimen") },
      { slug: "thinking-indicator", name: "Thinking indicator", item: "elements-thinking-indicator", slot: later(1, "ThinkingIndicatorSpecimen") },
      { slug: "streaming-text", name: "Streaming text", item: "elements-streaming-text", slot: later(1, "StreamingTextSpecimen") },
      { slug: "typing-indicator", name: "Typing indicator", item: "elements-typing-indicator", slot: later(1, "TypingIndicatorSpecimen") },
      { slug: "reasoning-effort", name: "Reasoning effort", item: "elements-reasoning-effort", slot: later(1, "ReasoningEffortSpecimen") },
      { slug: "guardrail-notice", name: "Guardrail notice", item: "elements-guardrail-notice", slot: later(1, "GuardrailNoticeSpecimen") },
    ],
  },
  {
    title: "Messages",
    items: [
      { slug: "message-pair", name: "Message pair", item: "elements-message-pair", slot: later(1, "MessagePairSpecimen") },
      { slug: "message-branches", name: "Message branches", item: "elements-message-branches", slot: later(1, "MessageBranchesSpecimen") },
      { slug: "message-actions", name: "Message actions", item: "elements-message-actions", slot: later(1, "MessageActionsSpecimen") },
      { slug: "error-state", name: "Error state", item: "elements-error-state", slot: later(1, "ErrorStateSpecimen") },
      { slug: "message-queue", name: "Message queue", item: "elements-message-queue", slot: later(1, "MessageQueueSpecimen") },
      { slug: "edit-message", name: "Edit a sent message", item: "elements-edit-message", slot: later(1, "EditMessageSpecimen") },
      { slug: "feedback-dialog", name: "Feedback dialog", item: "elements-feedback-dialog", slot: later(1, "FeedbackDialogSpecimen") },
      { slug: "stopped-run", name: "Stopped run", item: "elements-stopped-run", slot: later(1, "StoppedRunSpecimen") },
      { slug: "day-separator", name: "Timestamps", item: "elements-day-separator", slot: later(1, "DaySeparatorSpecimen") },
      { slug: "speaker-identity", name: "Speaker identity", item: "elements-speaker-identity", slot: later(1, "SpeakerIdentitySpecimen") },
      { slug: "regenerate-menu", name: "Regenerate with", item: "elements-regenerate-menu", slot: later(1, "RegenerateMenuSpecimen") },
      { slug: "confidence-marker", name: "Confidence", item: "elements-confidence-marker", slot: later(1, "ConfidenceMarkerSpecimen") },
    ],
  },
  {
    title: "Tool use",
    items: [
      { slug: "tool-call", name: "Tool call", item: "elements-tool-call", slot: later(2, "ToolCallSpecimen") },
      { slug: "tool-timeline", name: "Tool timeline", item: "elements-tool-timeline", slot: later(2, "ToolTimelineSpecimen") },
      { slug: "terminal-block", name: "Terminal block", item: "elements-terminal-block", slot: later(2, "TerminalBlockSpecimen") },
      { slug: "code-diff", name: "Code diff", item: "elements-code-diff", slot: later(2, "CodeDiffSpecimen") },
      { slug: "reviewable-diff", name: "Reviewable diff", item: "elements-reviewable-diff", slot: later(2, "ReviewableDiffSpecimen") },
      { slug: "file-tree", name: "File tree", item: "elements-file-tree", slot: later(2, "FileTreeSpecimen") },
      { slug: "elicitation-form", name: "Elicitation form", item: "elements-elicitation-form", slot: later(2, "ElicitationFormSpecimen") },
      { slug: "mcp-server-panel", name: "Server panel", item: "elements-mcp-server-panel", slot: later(2, "McpServerPanelSpecimen") },
      { slug: "tool-error", name: "Tool failure", item: "elements-tool-error", slot: later(2, "ToolErrorSpecimen") },
      { slug: "permission-grant", name: "Permission grant", item: "elements-permission-grant", slot: later(2, "PermissionGrantSpecimen") },
      { slug: "computer-use", name: "Computer use", item: "elements-computer-use", slot: later(2, "ComputerUseSpecimen") },
      { slug: "code-runner", name: "Code runner", item: "elements-code-runner", slot: later(2, "CodeRunnerSpecimen") },
    ],
  },
  {
    title: "Knowledge",
    items: [
      { slug: "web-search", name: "Web search", item: "elements-web-search", slot: later(2, "WebSearchSpecimen") },
      { slug: "inline-citation", name: "Inline citation", item: "elements-inline-citation", slot: later(2, "InlineCitationSpecimen") },
      { slug: "link-preview", name: "Link preview", item: "elements-link-preview", slot: later(2, "LinkPreviewSpecimen") },
      { slug: "image-generation", name: "Image generation", item: "elements-image-generation", slot: later(2, "ImageGenerationSpecimen") },
      { slug: "image-gallery", name: "Image gallery", item: "elements-image-gallery", slot: later(2, "ImageGallerySpecimen") },
      { slug: "retrieval-chunks", name: "Retrieval chunks", item: "elements-retrieval-chunks", slot: later(2, "RetrievalChunksSpecimen") },
      { slug: "document-reference", name: "Document reference", item: "elements-document-reference", slot: later(2, "DocumentReferenceSpecimen") },
      { slug: "memory-chips", name: "Memory", item: "elements-memory-chips", slot: later(2, "MemoryChipsSpecimen") },
      { slug: "research-report", name: "Research report", item: "elements-research-report", slot: later(2, "ResearchReportSpecimen") },
      { slug: "map-answer", name: "Map", item: "elements-map-answer", slot: later(2, "MapAnswerSpecimen") },
      { slug: "geo-map", name: "Geo map", item: "elements-geo-map", slot: later(2, "GeoMapSpecimen") },
    ],
  },
  {
    title: "Structured output",
    items: [
      { slug: "data-table", name: "Data table", item: "elements-data-table", slot: later(3, "DataTableSpecimen") },
      { slug: "number-ticker", name: "Number ticker", item: "elements-number-ticker", slot: later(3, "NumberTickerSpecimen") },
      { slug: "chart", name: "Chart", item: "elements-chart", slot: later(3, "ChartSpecimen") },
      { slug: "media-player", name: "Media player", item: "elements-media-player", slot: later(3, "MediaPlayerSpecimen") },
      { slug: "web-preview", name: "Web preview", item: "elements-web-preview", slot: later(3, "WebPreviewSpecimen") },
      { slug: "diagram", name: "Diagram", item: "elements-diagram", slot: later(3, "DiagramSpecimen") },
      { slug: "flow-graph", name: "Flow graph", item: "elements-flow-graph", slot: later(3, "FlowGraphSpecimen") },
      { slug: "activity-graph", name: "Activity graph", item: "elements-activity-graph", slot: later(3, "ActivityGraphSpecimen") },
      { slug: "math-block", name: "Math", item: "elements-math-block", slot: later(3, "MathBlockSpecimen") },
      { slug: "spec-sheet", name: "Spec sheet", item: "elements-spec-sheet", slot: later(3, "SpecSheetSpecimen") },
      { slug: "comparison-card", name: "Comparison", item: "elements-comparison-card", slot: later(3, "ComparisonCardSpecimen") },
      { slug: "timeline", name: "Timeline", item: "elements-timeline", slot: later(3, "TimelineSpecimen") },
      { slug: "job-progress", name: "Job progress", item: "elements-job-progress", slot: later(3, "JobProgressSpecimen") },
      { slug: "score-breakdown", name: "Score breakdown", item: "elements-score-breakdown", slot: later(3, "ScoreBreakdownSpecimen") },
    ],
  },
  {
    title: "Agents",
    items: [
      { slug: "agent-plan", name: "Agent plan", item: "elements-agent-plan", slot: later(3, "AgentPlanSpecimen") },
      { slug: "subagent-list", name: "Subagent list", item: "elements-subagent-list", slot: later(3, "SubagentListSpecimen") },
      { slug: "task-card", name: "Task card", item: "elements-task-card · task-card", slot: later(3, "TaskCardSpecimen") },
      { slug: "agent-status", name: "Agent status", item: "agent-status · elements-agent-status", slot: later(3, "AgentStatusSpecimen") },
      { slug: "approval-card", name: "Approval card", item: "elements-approval-card", slot: later(3, "ApprovalCardSpecimen") },
      { slug: "option-list", name: "Option list", item: "elements-option-list", slot: later(3, "OptionListSpecimen") },
      { slug: "question-flow", name: "Question flow", item: "elements-question-flow", slot: later(3, "QuestionFlowSpecimen") },
      { slug: "recommendation-card", name: "Recommendation card", item: "elements-recommendation-card", slot: later(3, "RecommendationCardSpecimen") },
      { slug: "artifact-card", name: "Artifact card", item: "elements-artifact-card", slot: later(3, "ArtifactCardSpecimen") },
      { slug: "todo-list", name: "Todo list", item: "elements-todo-list", slot: later(3, "TodoListSpecimen") },
      { slug: "agent-card", name: "Agent card", item: "elements-agent-card", slot: later(3, "AgentCardSpecimen") },
      { slug: "agent-handoff", name: "Handoff", item: "elements-agent-handoff", slot: later(3, "AgentHandoffSpecimen") },
      { slug: "background-inbox", name: "Background runs", item: "elements-background-inbox", slot: later(3, "BackgroundInboxSpecimen") },
      { slug: "checkpoint-history", name: "Checkpoints", item: "elements-checkpoint-history", slot: later(3, "CheckpointHistorySpecimen") },
      { slug: "schedule-card", name: "Schedule", item: "elements-schedule-card", slot: later(3, "ScheduleCardSpecimen") },
    ],
  },
  {
    title: "Observability",
    items: [
      { slug: "trace-waterfall", name: "Trace waterfall", item: "elements-trace-waterfall", slot: later(4, "TraceWaterfallSpecimen") },
      { slug: "cost-meter", name: "Cost meter", item: "elements-cost-meter", slot: later(4, "CostMeterSpecimen") },
      { slug: "quota-banner", name: "Quota banner", item: "elements-quota-banner", slot: later(4, "QuotaBannerSpecimen") },
    ],
  },
  {
    title: "Composer",
    items: [
      { slug: "composer", name: "Composer", item: "elements-composer", slot: later(4, "ComposerSpecimen") },
      { slug: "composer-slash-commands", name: "Slash commands", item: "elements-composer", slot: later(4, "ComposerSlashCommandsSpecimen") },
      { slug: "composer-mentions", name: "Mentions", item: "elements-composer", slot: later(4, "ComposerMentionsSpecimen") },
      { slug: "composer-attachments", name: "Attachments", item: "elements-composer", slot: later(4, "ComposerAttachmentsSpecimen") },
      { slug: "composer-model-picker", name: "Models", item: "elements-composer", slot: later(4, "ComposerModelPickerSpecimen") },
      { slug: "composer-voice", name: "Dictation", item: "elements-composer", slot: later(4, "ComposerVoiceSpecimen") },
      { slug: "composer-context", name: "Context", item: "elements-composer", slot: later(4, "ComposerContextSpecimen") },
      { slug: "draft-restore", name: "Draft restore", item: "elements-draft-restore", slot: later(4, "DraftRestoreSpecimen") },
      { slug: "context-breakdown", name: "Context breakdown", item: "elements-context-breakdown", slot: later(4, "ContextBreakdownSpecimen") },
      { slug: "prompt-library", name: "Prompt library", item: "elements-prompt-library", slot: later(4, "PromptLibrarySpecimen") },
      { slug: "command-palette", name: "Command palette", item: "elements-command-palette", slot: later(4, "CommandPaletteSpecimen") },
    ],
  },
  {
    title: "Voice",
    items: [
      { slug: "voice-conversation", name: "Voice conversation", item: "elements-voice-conversation · voice-conversation", slot: later(4, "VoiceConversationSpecimen") },
      { slug: "read-aloud", name: "Read aloud", item: "elements-read-aloud", slot: later(4, "ReadAloudSpecimen") },
    ],
  },
  {
    title: "Thread",
    items: [
      { slug: "chat-panel", name: "Chat panel", item: "elements-chat-panel", slot: later(4, "ChatPanelSpecimen") },
      { slug: "empty-state", name: "Empty state", item: "elements-empty-state", slot: later(4, "EmptyStateSpecimen") },
      { slug: "scroll-anchor", name: "Scroll anchor", item: "elements-scroll-anchor", slot: later(4, "ScrollAnchorSpecimen") },
      { slug: "canvas-split", name: "Canvas", item: "elements-canvas-split", slot: later(4, "CanvasSplitSpecimen") },
      { slug: "connection-state", name: "Connection state", item: "elements-connection-state", slot: later(4, "ConnectionStateSpecimen") },
      { slug: "shared-conversation", name: "Shared conversation", item: "elements-shared-conversation", slot: later(4, "SharedConversationSpecimen") },
      { slug: "conversation-search", name: "Search in conversation", item: "elements-conversation-search", slot: later(4, "ConversationSearchSpecimen") },
      { slug: "thread-search", name: "Thread search", item: "elements-thread-search", slot: later(4, "ThreadSearchSpecimen"), label: "Threads: Thread search elements-thread-search" },
      { slug: "launcher-bubble", name: "Launcher", item: "elements-launcher-bubble", slot: later(4, "LauncherBubbleSpecimen") },
      { slug: "settings-panel", name: "Settings", item: "elements-settings-panel", slot: later(4, "SettingsPanelSpecimen") },
      { slug: "onboarding", name: "Onboarding", item: "elements-onboarding", slot: later(4, "OnboardingSpecimen") },
      { slug: "mobile-composer", name: "Mobile composer", item: "elements-mobile-composer", slot: later(4, "MobileComposerSpecimen") },
    ],
  },
  {
    title: "AUI connected",
    items: [
      { slug: "thread", name: "Thread", item: "thread", Specimen: K4Thread, wide: true },
      { slug: "assistant-modal", name: "Assistant modal", item: "assistant-modal", slot: later(5, "AssistantModalSpecimen") },
      { slug: "assistant-sidebar", name: "Assistant sidebar", item: "assistant-sidebar", slot: later(5, "AssistantSidebarSpecimen") },
      { slug: "thread-list", name: "Thread list", item: "thread-list · elements-thread-list", slot: later(5, "ThreadListSpecimen"), label: "Threads: Thread list thread-list · elements-thread-list" },
      { slug: "orb", name: "Orb", item: "voice · elements-voice", slot: later(5, "OrbSpecimen") },
      { slug: "reasoning", name: "Reasoning", item: "reasoning · elements-reasoning", slot: later(5, "ReasoningSpecimen") },
      { slug: "message-timing", name: "Message timing", item: "message-timing · elements-message-timing", slot: later(5, "MessageTimingSpecimen") },
      { slug: "conversation-map", name: "Conversation map", item: "conversation-map · elements-conversation-map", slot: later(5, "ConversationMapSpecimen") },
      { slug: "context-display", name: "Context display", item: "context-display · elements-context-display", slot: later(5, "ContextDisplaySpecimen") },
      { slug: "mcp-config", name: "MCP config dialog", item: "mcp-config", slot: later(5, "McpConfigSpecimen") },
      { slug: "attachment", name: "Attachment", item: "attachment · elements-message-attachment", slot: later(5, "AttachmentSpecimen") },
      { slug: "follow-up-suggestions", name: "Follow-up suggestions", item: "follow-up-suggestions · elements-suggestions", slot: later(5, "FollowUpSuggestionsSpecimen") },
      { slug: "tool-fallback", name: "Tool fallback", item: "tool-fallback", slot: later(5, "ToolFallbackSpecimen") },
      { slug: "tool-group", name: "Tool group", item: "tool-group · elements-tool-group", slot: later(5, "ToolGroupSpecimen") },
      { slug: "quote", name: "Quote", item: "quote · elements-quote-reply", slot: later(5, "QuoteSpecimen") },
      { slug: "sources", name: "Sources", item: "sources · elements-sources", slot: later(5, "SourcesSpecimen") },
      { slug: "image", name: "Image", item: "image", slot: later(5, "ImageSpecimen") },
      { slug: "file", name: "File", item: "file", slot: later(5, "FileSpecimen") },
      { slug: "model-selector", name: "Model selector", item: "model-selector · elements-model-selector", slot: later(5, "ModelSelectorSpecimen") },
      { slug: "composer-trigger-popover", name: "Composer trigger popover", item: "composer-trigger-popover", slot: later(5, "ComposerTriggerPopoverSpecimen") },
      { slug: "directive-text", name: "Directive text", item: "directive-text · elements-directive-text", slot: later(5, "DirectiveTextSpecimen") },
    ],
  },
  {
    title: "Renderers",
    items: [
      { slug: "markdown-text", name: "Markdown text", item: "markdown-text", slot: later(6, "MarkdownTextSpecimen") },
      { slug: "syntax-highlighter", name: "Syntax highlighter", item: "syntax-highlighter", slot: later(6, "SyntaxHighlighterSpecimen") },
      { slug: "shiki-highlighter", name: "Shiki highlighter", item: "shiki-highlighter · elements-shiki-highlighter", slot: slotOf(SHIKI, "ShikiHighlighterSpecimen") },
      { slug: "mermaid-diagram", name: "Mermaid diagram", item: "mermaid-diagram · elements-mermaid-diagram", slot: slotOf(MERMAID, "MermaidDiagramSpecimen") },
      { slug: "generative-ui", name: "Generative UI", item: "generative-ui", slot: later(6, "GenerativeUiSpecimen") },
    ],
  },
  {
    title: "Primitives",
    items: [
      { slug: "tooltip-icon-button", name: "Tooltip icon button", item: "tooltip-icon-button", slot: later(6, "TooltipIconButtonSpecimen") },
      { slug: "logos", name: "Model logos", item: "logos", slot: later(6, "LogosSpecimen") },
      { slug: "heat-graph", name: "Heat graph", item: "heat-graph", slot: later(6, "HeatGraphSpecimen") },
    ],
  },
  {
    title: "Generative",
    items: [
      { slug: "generative-stays", name: "Riverside Loft", item: "generative-ui", slot: later(7, "GenerativeStaysSpecimen") },
      { slug: "generative-booking", name: "Table reservation", item: "generative-ui", slot: later(7, "GenerativeBookingSpecimen") },
      { slug: "generative-order-status", name: "Order tracking", item: "generative-ui", slot: later(7, "GenerativeOrderStatusSpecimen") },
      { slug: "generative-flight-tracker", name: "Flight tracker", item: "generative-ui", slot: later(7, "GenerativeFlightTrackerSpecimen") },
      { slug: "generative-portfolio", name: "Portfolio overview", item: "generative-ui", slot: later(7, "GenerativePortfolioSpecimen") },
      { slug: "generative-create-event", name: "Create event", item: "generative-ui", slot: later(7, "GenerativeCreateEventSpecimen") },
      { slug: "generative-view-event", name: "View event", item: "generative-ui", slot: later(7, "GenerativeViewEventSpecimen") },
      { slug: "generative-weather-current", name: "Current weather", item: "generative-ui", slot: later(7, "GenerativeWeatherCurrentSpecimen") },
      { slug: "generative-ride-status", name: "Ride status", item: "generative-ui", slot: later(7, "GenerativeRideStatusSpecimen") },
      { slug: "generative-draft-email", name: "Draft email", item: "generative-ui", slot: later(7, "GenerativeDraftEmailSpecimen") },
      { slug: "generative-cart", name: "Shopping cart", item: "generative-ui", slot: later(7, "GenerativeCartSpecimen") },
      { slug: "generative-playlist", name: "Playlist", item: "generative-ui", slot: later(7, "GenerativePlaylistSpecimen") },
      { slug: "generative-channel-message", name: "Channel message", item: "generative-ui", slot: later(7, "GenerativeChannelMessageSpecimen") },
      { slug: "generative-receipt", name: "Purchase receipt", item: "generative-ui", slot: later(7, "GenerativeReceiptSpecimen") },
      { slug: "generative-chart-area", name: "Weekly active users", item: "generative-ui", slot: later(7, "GenerativeChartAreaSpecimen") },
      { slug: "generative-player-card", name: "Player card", item: "generative-ui", slot: later(7, "GenerativePlayerCardSpecimen") },
      { slug: "generative-event-session", name: "Conference session", item: "generative-ui", slot: later(7, "GenerativeEventSessionSpecimen") },
      { slug: "generative-notify-confirm", name: "Confirm dialog", item: "generative-ui", slot: later(7, "GenerativeNotifyConfirmSpecimen") },
      { slug: "generative-chart-line", name: "Response time", item: "generative-ui", slot: later(7, "GenerativeChartLineSpecimen") },
      { slug: "generative-create-task", name: "Create task", item: "generative-ui", slot: later(7, "GenerativeCreateTaskSpecimen") },
      { slug: "generative-software-purchase", name: "Software purchase", item: "generative-ui", slot: later(7, "GenerativeSoftwarePurchaseSpecimen") },
      { slug: "generative-chart-bars", name: "Support tickets", item: "generative-ui", slot: later(7, "GenerativeChartBarsSpecimen") },
    ],
  },
];
