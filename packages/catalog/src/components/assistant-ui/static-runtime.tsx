"use client"

// The static local runtime the assistant-ui items run on in the kitchen sink and on the export's proof page
// (foundry-d16; K4 AC 3): assistant-ui's own runtime (`useExternalStoreRuntime`) over messages held in React state.
// No model, no network, no keys: sending appends your message and a fixed reply that says so; editing a sent message
// replaces it and the reply after it; regenerating repeats the reply. Each mount is its own runtime, so each preview
// pane keeps its own conversation (useState, never module-level state). Focus is never taken on mount.
//
// Foundry's own (not a registry item), as code-highlighter.tsx: it replaces static-thread.tsx (K4's chat, composed by
// hand on the same runtime); the chat is now assistant-ui's own `thread` item (./elements/thread.aui.tsx). The
// host's tool UIs (`tools`) are registered inside the runtime with `useAssistantToolUI`, shown on their own.
import { useCallback, useEffect, useMemo, useState, type ComponentProps, type ReactNode } from "react"
import {
  AssistantRuntimeProvider,
  CompositeAttachmentAdapter,
  SimpleImageAttachmentAdapter,
  SimpleTextAttachmentAdapter,
  createVoiceSession,
  fromThreadMessageLike,
  useAssistantToolUI,
  useExternalStoreRuntime,
  useVoiceControls,
  type AppendMessage,
  type ExternalStoreThreadListAdapter,
  type FeedbackAdapter,
  type RealtimeVoiceAdapter,
  type ThreadMessage,
  type ThreadMessageLike,
  type ToolCallMessagePartComponent,
} from "@assistant-ui/react"

export type { ThreadMessageLike, ToolCallMessagePartComponent, TextMessagePartComponent } from "@assistant-ui/react"

// The primitives and adapters the kitchen sink composes an AUI connected item with (the editor reaches assistant-ui
// only through the catalog, which owns the dependency).
export {
  ActionBarPrimitive,
  ComposerPrimitive,
  MessagePrimitive,
  ThreadPrimitive,
  unstable_useMentionAdapter,
  unstable_useSlashCommandAdapter,
  type Unstable_SlashCommand,
} from "@assistant-ui/react"

export const REPLY =
  "This preview has no model behind it: messages stay on this page and nothing is sent anywhere. The composer, " +
  "the send button and this reply are all themed by the bundle you are editing."

const textOf = (m: AppendMessage) => m.content.map((p) => (p.type === "text" ? p.text : "")).join("")

/** A finished assistant message's metadata: its timing (message-timing) and token usage (context-display). */
export function done(ms = 2400, tokens = 182): ThreadMessageLike["metadata"] {
  return {
    timing: {
      streamStartTime: 0,
      firstTokenTime: 420,
      totalStreamTime: ms,
      tokenCount: tokens,
      tokensPerSecond: Math.round(tokens / (ms / 1000)),
      totalChunks: 41,
      toolCallCount: 0,
    },
    custom: { usage: { inputTokens: 18_400, outputTokens: tokens, reasoningTokens: 640, cachedInputTokens: 9_200 } },
  }
}

/** A nested conversation (a task tool call's `messages`), as finished thread messages. */
export function nested(messages: readonly ThreadMessageLike[]): ThreadMessage[] {
  return messages.map((m, i) => fromThreadMessageLike(m, `nested-${i}`, { type: "complete", reason: "stop" }))
}

const reply = (n: number | string): ThreadMessageLike => ({ id: `assistant-${n}`, role: "assistant", content: REPLY, metadata: done(1200, 48) })

/**
 * A voice session with no microphone and no provider: it connects at once, says it is listening, replays a two-turn
 * transcript and holds a steady level, so the voice items have something to show. Disconnect ends it.
 */
export function localVoice(transcript: readonly { role: "user" | "assistant"; text: string }[]): RealtimeVoiceAdapter {
  return {
    connect: (options) =>
      createVoiceSession(options, async (h) => {
        h.setStatus({ type: "running" })
        for (const t of transcript) h.emitTranscript({ ...t, isFinal: true })
        h.emitMode("listening")
        h.emitVolume(0.45)
        return { disconnect: () => h.end("finished"), mute: () => {}, unmute: () => {} }
      }),
  }
}

/** Feedback goes nowhere: the thumbs keep their state in the message, nothing is sent. */
const LOCAL_FEEDBACK: FeedbackAdapter = { submit: () => {} }

/** Files stay in the page: images and text read with FileReader, never uploaded. */
const LOCAL_ATTACHMENTS = new CompositeAttachmentAdapter([new SimpleImageAttachmentAdapter(), new SimpleTextAttachmentAdapter()])

/** Connects the local voice session once, after mount. */
function VoiceOnMount() {
  const { connect } = useVoiceControls()
  useEffect(() => {
    connect()
  }, [connect])
  return null
}

/** Registers one tool UI inside the runtime, shown on its own (outside the tool group). */
function ToolUI({ name, render }: { name: string; render: ToolCallMessagePartComponent }) {
  useAssistantToolUI({ toolName: name, render, display: "standalone" })
  return null
}

export interface StaticRuntimeProps {
  /** The conversation the runtime opens on. */
  initial: readonly ThreadMessageLike[]
  /** Text waiting in the composer on load (the send button is enabled when there is some). */
  draft?: string
  /** Threads for a thread list: [id, title]; the first is the one shown. */
  threads?: readonly (readonly [string, string])[]
  /** Suggestions offered for the empty thread. */
  suggestions?: readonly string[]
  /** Tool UIs by tool name. */
  tools?: Readonly<Record<string, ToolCallMessagePartComponent>>
  /** A local voice session (no microphone), connected on mount, replaying this transcript. */
  voice?: readonly { role: "user" | "assistant"; text: string }[]
  /** Attachments from this device, read in the page (the composer's paperclip, the attachment item). */
  attachments?: boolean
  /** The provider's config (`AuiConfig({ … })`), e.g. the MCP manager of ./static-mcp. */
  config?: ComponentProps<typeof AssistantRuntimeProvider>["config"]
  children: ReactNode
}

export function StaticRuntime({ initial, draft, threads, suggestions, tools, voice, attachments, config, children }: StaticRuntimeProps) {
  const [messages, setMessages] = useState<readonly ThreadMessageLike[]>(initial)
  const [threadId, setThreadId] = useState(threads?.[0]?.[0] ?? "main")
  const [archived, setArchived] = useState<readonly string[]>([])

  const onNew = useCallback(async (m: AppendMessage) => {
    const text = textOf(m)
    setMessages((ms) => [...ms, { id: `user-${ms.length}`, role: "user", content: text }, reply(ms.length)])
  }, [])
  const onEdit = useCallback(async (m: AppendMessage) => {
    const text = textOf(m)
    setMessages((ms) => {
      const at = ms.findIndex((x) => x.id === m.parentId)
      const keep = at >= 0 ? ms.slice(0, at + 1) : ms.slice()
      return [...keep, { id: `user-${keep.length}-edit`, role: "user", content: text }, reply(`${keep.length}-edit`)]
    })
  }, [])
  const onReload = useCallback(async (parentId: string | null) => {
    setMessages((ms) => {
      const at = parentId ? ms.findIndex((x) => x.id === parentId) : -1
      const keep = ms.slice(0, at + 1)
      return [...keep, reply(`${keep.length}-again`)]
    })
  }, [])

  const threadList = useMemo<ExternalStoreThreadListAdapter | undefined>(() => {
    if (!threads) return undefined
    return {
      threadId,
      threads: threads.filter(([id]) => !archived.includes(id)).map(([id, title]) => ({ id, title, status: "regular" as const })),
      archivedThreads: threads.filter(([id]) => archived.includes(id)).map(([id, title]) => ({ id, title, status: "archived" as const })),
      onSwitchToThread: (id: string) => setThreadId(id),
      onSwitchToNewThread: () => setThreadId(threads[0]![0]),
      onArchive: (id: string) => setArchived((a) => [...a, id]),
      onUnarchive: (id: string) => setArchived((a) => a.filter((x) => x !== id)),
      onDelete: (id: string) => setArchived((a) => [...a, id]),
    }
  }, [threads, threadId, archived])

  const voiceAdapter = useMemo(() => (voice ? localVoice(voice) : undefined), [voice])
  const adapters = useMemo(
    () => ({
      feedback: LOCAL_FEEDBACK,
      ...(threadList ? { threadList } : {}),
      ...(voiceAdapter ? { voice: voiceAdapter } : {}),
      ...(attachments ? { attachments: LOCAL_ATTACHMENTS } : {}),
    }),
    [threadList, voiceAdapter, attachments],
  )

  const runtime = useExternalStoreRuntime<ThreadMessageLike>({
    messages,
    setMessages: (ms: readonly ThreadMessageLike[]) => setMessages(ms),
    onNew,
    onEdit,
    onReload,
    convertMessage: (m: ThreadMessageLike) => m,
    isRunning: false,
    ...(suggestions ? { suggestions: suggestions.map((prompt) => ({ prompt })) } : {}),
    adapters,
  })

  // The draft: typed into the runtime's composer once, after mount.
  useEffect(() => {
    if (draft) runtime.thread.composer.setText(draft)
  }, [runtime, draft])

  return (
    <AssistantRuntimeProvider runtime={runtime} config={config}>
      {voice && <VoiceOnMount />}
      {Object.entries(tools ?? {}).map(([name, render]) => (
        <ToolUI key={name} name={name} render={render} />
      ))}
      {children}
    </AssistantRuntimeProvider>
  )
}
