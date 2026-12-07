// The thread's token usage (foundry-d16): `useThreadTokenUsage` from @assistant-ui/ai-sdk 0.0.9 (MIT, src/usage.ts),
// copied here so context-display.aui needs no AI SDK. It is a pure reading of the thread's messages: the newest
// assistant message whose metadata reports usage (`metadata.usage`, `metadata.custom.usage`, or summed over
// `metadata.steps`). The package itself would bring the AI SDK (`ai`, @ai-sdk/react, @ai-sdk/mcp) into a catalog whose
// preview has no model.
import { useMemo } from "react"
import { useAuiState } from "@assistant-ui/react"

export type ThreadTokenUsage = {
  totalTokens?: number
  inputTokens?: number
  outputTokens?: number
  reasoningTokens?: number
  cachedInputTokens?: number
}

const USAGE_KEYS = ["inputTokens", "outputTokens", "reasoningTokens", "cachedInputTokens", "totalTokens"] as const
type Rec = Record<string, unknown>

const asRecord = (v: unknown): Rec | undefined => (v && typeof v === "object" && !Array.isArray(v) ? (v as Rec) : undefined)
const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined)
const total = (u: ThreadTokenUsage) =>
  u.totalTokens ?? (u.inputTokens !== undefined && u.outputTokens !== undefined ? u.inputTokens + u.outputTokens : undefined)

function normalize(value: unknown): ThreadTokenUsage | undefined {
  const r = asRecord(value)
  if (!r) return undefined
  const out: ThreadTokenUsage = {}
  let any = false
  for (const k of USAGE_KEYS) {
    const n = count(r[k])
    if (n !== undefined) {
      out[k] = n
      any = true
    }
  }
  if (out.reasoningTokens === undefined) {
    const n = count(asRecord(r.outputTokenDetails)?.reasoningTokens)
    if (n !== undefined) (out.reasoningTokens = n), (any = true)
  }
  if (out.cachedInputTokens === undefined) {
    const n = count(asRecord(r.inputTokenDetails)?.cacheReadTokens)
    if (n !== undefined) (out.cachedInputTokens = n), (any = true)
  }
  return any ? out : undefined
}

const withTotal = (u: ThreadTokenUsage): ThreadTokenUsage => {
  const t = total(u)
  return t !== undefined ? { ...u, totalTokens: t } : u
}

function fromSteps(value: unknown): ThreadTokenUsage | undefined {
  const steps = Array.isArray(value) ? value : []
  const sums: ThreadTokenUsage = {}
  const present: Partial<Record<(typeof USAGE_KEYS)[number], boolean>> = {}
  let withUsage = 0
  let withTotalCount = 0
  for (const step of steps) {
    const u = normalize(asRecord(step)?.usage)
    if (!u) continue
    withUsage++
    const t = total(u)
    if (t !== undefined) (sums.totalTokens = (sums.totalTokens ?? 0) + t), withTotalCount++
    for (const k of USAGE_KEYS) {
      if (k === "totalTokens" || u[k] === undefined) continue
      sums[k] = (sums[k] ?? 0) + u[k]!
      present[k] = true
    }
  }
  if (withUsage === 0) return undefined
  const out: ThreadTokenUsage = {}
  if (withTotalCount === withUsage) out.totalTokens = sums.totalTokens
  for (const k of USAGE_KEYS) if (k !== "totalTokens" && present[k]) out[k] = sums[k]
  return out
}

export function getThreadMessageTokenUsage(message: { role?: string; metadata?: unknown } | undefined): ThreadTokenUsage | undefined {
  if (!message || message.role !== "assistant") return undefined
  const metadata = asRecord(message.metadata)
  if (!metadata) return undefined
  const top = normalize(metadata.usage)
  if (top) return withTotal(top)
  const custom = normalize(asRecord(metadata.custom)?.usage)
  if (custom) return withTotal(custom)
  return fromSteps(metadata.steps)
}

/** Reads token usage from the newest assistant message that reports any (as @assistant-ui/ai-sdk's hook). */
export function useThreadTokenUsage(): ThreadTokenUsage | undefined {
  const message = useAuiState((s) => {
    const ms = s.thread.messages
    for (let i = ms.length - 1; i >= 0; i--) if (getThreadMessageTokenUsage(ms[i])) return ms[i]
    return undefined
  })
  return useMemo(() => getThreadMessageTokenUsage(message), [message])
}
