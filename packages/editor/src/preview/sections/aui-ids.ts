// The chat's contract ids (CONTRACT § Studio → Registries; K4, foundry-mwz), apart from the thread (./aui-thread.tsx)
// so the sink can name them without loading assistant-ui's thread before its first paint (./later.tsx, foundry-6as).
export const AI_IDS = {
  thread: "foundry-ai-thread",
  code: "foundry-ai-code",
  approval: "foundry-ai-approval",
  composer: "foundry-ai-composer",
  send: "foundry-ai-send",
} as const;
