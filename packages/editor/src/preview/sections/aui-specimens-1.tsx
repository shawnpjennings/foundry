// assistant-ui, the owner's set (foundry-d16): the specimens of his Reasoning and Messages sections (./aui.tsx places them).
// Each root carries `foundry-aui-<slug>`. The elements are controlled: what streams or ticks upstream is shown here
// as a still frame (the sink is a still preview, and both panes must stay the same height), and what a person can
// press keeps its state locally (useState, so each pane has its own). Nothing here names a colour.
import { useState } from "react";
import { GenerationLoader } from "@foundry/catalog/components/assistant-ui/elements/loading-state";
import { ThinkingIndicator } from "@foundry/catalog/components/assistant-ui/elements/thinking-indicator";
import { StreamingText } from "@foundry/catalog/components/assistant-ui/elements/streaming-text";
import { TypingIndicator } from "@foundry/catalog/components/assistant-ui/elements/typing-indicator";
import { ReasoningEffort } from "@foundry/catalog/components/assistant-ui/elements/reasoning-effort";
import { GuardrailNotice } from "@foundry/catalog/components/assistant-ui/elements/guardrail-notice";
import { MessagePair } from "@foundry/catalog/components/assistant-ui/elements/message-pair";
import { MessageBranches } from "@foundry/catalog/components/assistant-ui/elements/message-branches";
import { MessageActions, type Reaction } from "@foundry/catalog/components/assistant-ui/elements/message-actions";
import { ErrorState } from "@foundry/catalog/components/assistant-ui/elements/error-state";
import { MessageQueue } from "@foundry/catalog/components/assistant-ui/elements/message-queue";
import { EditMessage } from "@foundry/catalog/components/assistant-ui/elements/edit-message";
import { FeedbackDialog } from "@foundry/catalog/components/assistant-ui/elements/feedback-dialog";
import { StoppedRun } from "@foundry/catalog/components/assistant-ui/elements/stopped-run";
import { DaySeparator } from "@foundry/catalog/components/assistant-ui/elements/day-separator";
import { SpeakerIdentity } from "@foundry/catalog/components/assistant-ui/elements/speaker-identity";
import { RegenerateMenu } from "@foundry/catalog/components/assistant-ui/elements/regenerate-menu";
import { ConfidenceMarker } from "@foundry/catalog/components/assistant-ui/elements/confidence-marker";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
const words = (s: string) => s.split(/(?<= )/);

// ---------- Reasoning ----------

export function LoadingStateSpecimen() {
  return (
    <div {...id("loading-state")} className="flex flex-col gap-3">
      <GenerationLoader label="Generating" tick={7} />
      <GenerationLoader label="Reading the bundle" tick={12} variant="squares" />
      <GenerationLoader label="Writing tokens" tick={19} variant="rounded" />
    </div>
  );
}

export function ThinkingIndicatorSpecimen() {
  return (
    <div {...id("thinking-indicator")} className="flex flex-col gap-2">
      <ThinkingIndicator label="Checking contrast on every role" elapsed="12s" />
      <ThinkingIndicator label="Thinking" />
    </div>
  );
}

const STREAM = [
  { text: "The primary button reads " },
  { text: "--primary", mono: true },
  { text: ", so changing Accent repaints it, the send button and every focus ring that mixes it." },
];

export function StreamingTextSpecimen() {
  const count = STREAM.reduce((n, s) => n + s.text.length, 0);
  return (
    <div {...id("streaming-text")}>
      <StreamingText segments={STREAM} count={count} streaming={false} />
    </div>
  );
}

export function TypingIndicatorSpecimen() {
  return (
    <div {...id("typing-indicator")} className="flex items-center gap-4">
      <TypingIndicator />
      <TypingIndicator variant="bare" />
    </div>
  );
}

const EFFORT = [
  { key: "low", label: "Low", budget: 1_024 },
  { key: "medium", label: "Medium", budget: 8_192 },
  { key: "high", label: "High", budget: 32_768 },
];

export function ReasoningEffortSpecimen() {
  const [key, setKey] = useState("medium");
  return (
    <div {...id("reasoning-effort")}>
      <ReasoningEffort levels={EFFORT} selectedKey={key} spent={key === "low" ? 880 : key === "medium" ? 5_340 : 21_900} onSelect={setKey} />
    </div>
  );
}

export function GuardrailNoticeSpecimen() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div {...id("guardrail-notice")} className="flex flex-col gap-2">
      <GuardrailNotice
        title="I can't publish someone else's brand colours as yours"
        explanation="The palette you pasted is a registered trademark's. I can build a theme that sits near it without copying it."
        policy="Brand and trademark use"
        alternatives={["Build a neighbouring palette", "Start from Neutral"]}
        onPick={setPicked}
      />
      {picked && <p className="fks-hint">Picked: {picked}</p>}
    </div>
  );
}

// ---------- Messages ----------

const ANSWER = words("Primary is the fill of every primary action. Accent is the quieter tint behind selected rows and hovered items.");

export function MessagePairSpecimen() {
  return (
    <div {...id("message-pair")}>
      <MessagePair userMessage="What is the difference between primary and accent?" words={ANSWER} visibleWords={ANSWER.length} streaming={false} />
    </div>
  );
}

const BRANCHES = [
  "Use a darker primary in dark mode so the button keeps 4.5:1 against its label.",
  "Keep one primary for both modes and lift the label to white in dark mode.",
  "Let dark mode use your accent as its primary and keep the light primary for links.",
];

export function MessageBranchesSpecimen() {
  const [index, setIndex] = useState(1);
  return (
    <div {...id("message-branches")}>
      <MessageBranches variants={BRANCHES} index={index} onIndexChange={setIndex} />
    </div>
  );
}

export function MessageActionsSpecimen() {
  const [copied, setCopied] = useState(false);
  const [reaction, setReaction] = useState<Reaction>(null);
  return (
    <div {...id("message-actions")}>
      <MessageActions
        copied={copied}
        reaction={reaction}
        regenerating={false}
        onCopy={() => setCopied(true)}
        onReactionChange={setReaction}
        onRegenerate={() => setCopied(false)}
        onMore={() => {}}
      />
    </div>
  );
}

export function ErrorStateSpecimen() {
  const [retrying, setRetrying] = useState(false);
  return (
    <div {...id("error-state")}>
      <ErrorState title="The export stopped halfway" detail="design/registry/ could not be written: the folder is read-only." retrying={retrying} onRetry={() => setRetrying((r) => !r)} />
    </div>
  );
}

export function MessageQueueSpecimen() {
  const [queued, setQueued] = useState([
    { id: "q1", text: "Then make the sidebar inverted" },
    { id: "q2", text: "And export it as DESIGN.md" },
  ]);
  return (
    <div {...id("message-queue")}>
      <MessageQueue running="Raise the contrast of muted text in dark mode" queued={queued} onCancel={(x) => setQueued((q) => q.filter((m) => m.id !== x))} />
    </div>
  );
}

export function EditMessageSpecimen() {
  const [value, setValue] = useState("Make the radius 12px and square the badges");
  const [editing, setEditing] = useState(true);
  return (
    <div {...id("edit-message")}>
      <EditMessage
        value={value}
        discardedReplies={2}
        editing={editing}
        onValueChange={setValue}
        onSave={() => setEditing(false)}
        onCancel={() => setEditing(false)}
        onStartEdit={() => setEditing(true)}
      />
    </div>
  );
}

const REASONS = ["Wrong colour", "Not what I asked", "Too long", "Broke the contrast"];

export function FeedbackDialogSpecimen() {
  const [selected, setSelected] = useState<string[]>(["Wrong colour"]);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <div {...id("feedback-dialog")}>
      <FeedbackDialog
        reasons={REASONS}
        selected={selected}
        note={note}
        sent={sent}
        onToggleReason={(r) => setSelected((s) => (s.includes(r) ? s.filter((x) => x !== r) : [...s, r]))}
        onNoteChange={setNote}
        onSubmit={() => setSent(true)}
      />
    </div>
  );
}

const STOPPED = words("I'll start with the rail: its background reads the sidebar token, and the menu style decides whether");

export function StoppedRunSpecimen() {
  const [state, setState] = useState<"stopped" | "continued" | "discarded">("stopped");
  return (
    <div {...id("stopped-run")} className="flex flex-col gap-2">
      <StoppedRun words={STOPPED} reason="Stopped by you" onContinue={() => setState("continued")} onDiscard={() => setState("discarded")} />
      {state !== "stopped" && <p className="fks-hint">{state === "continued" ? "Continuing (no model here)." : "Discarded."}</p>}
    </div>
  );
}

const DATED = [
  { id: "d1", day: "Yesterday", time: "16:40", role: "user" as const, text: "Start a theme from RawBlock." },
  { id: "d2", day: "Yesterday", time: "16:41", role: "assistant" as const, text: "Loaded RawBlock: square corners, heavy lines." },
  { id: "d3", day: "Today", time: "09:05", role: "user" as const, text: "Soften the corners a little." },
  { id: "d4", day: "Today", time: "09:05", role: "assistant" as const, text: "Radius is 4px now; the lines stay heavy." },
];

export function DaySeparatorSpecimen() {
  return (
    <div {...id("day-separator")}>
      <DaySeparator messages={DATED} />
    </div>
  );
}

const TURNS = [
  { id: "t1", kind: "user" as const, name: "You", text: "Check the theme before I export it." },
  { id: "t2", kind: "agent" as const, name: "Foundry", detail: "lead", text: "I'll split this up: contrast first, then the registry." },
  { id: "t3", kind: "subagent" as const, name: "Contrast checker", detail: "subagent", text: "Two roles fall under 4.5:1 in dark mode." },
  { id: "t4", kind: "tool" as const, name: "foundry check", detail: "tool", text: "0 off-token values, 30 of 30 states match." },
];

export function SpeakerIdentitySpecimen() {
  return (
    <div {...id("speaker-identity")}>
      <SpeakerIdentity turns={TURNS} />
    </div>
  );
}

const REGEN = [
  { id: "same", label: "Same model", detail: "Try again with the same settings" },
  { id: "longer", label: "Longer", detail: "Explain each token it changed" },
  { id: "shorter", label: "Shorter", detail: "Just the changed values" },
  { id: "think", label: "Think harder", detail: "More reasoning before it answers" },
];

export function RegenerateMenuSpecimen() {
  const [open, setOpen] = useState(true);
  const [current, setCurrent] = useState("same");
  return (
    <div {...id("regenerate-menu")}>
      <RegenerateMenu options={REGEN} open={open} currentId={current} onOpenChange={setOpen} onPick={setCurrent} />
    </div>
  );
}

const CLAIMS = [
  { id: "c1", text: "Your primary passes 4.5:1 on white", confidence: "grounded" as const, basis: "Measured: 7.9:1 (contrast check)" },
  { id: "c2", text: "and should hold on the dark canvas too,", confidence: "inferred" as const, basis: "The dark primary is lighter by the same step" },
  { id: "c3", text: "though a brand review may still ask for a warmer tint.", confidence: "uncertain" as const, basis: "A guess: no brand guide was given" },
];

export function ConfidenceMarkerSpecimen() {
  const [hovered, setHovered] = useState("c2");
  return (
    <div {...id("confidence-marker")}>
      <ConfidenceMarker claims={CLAIMS} hoveredId={hovered} onHover={setHovered} />
    </div>
  );
}
