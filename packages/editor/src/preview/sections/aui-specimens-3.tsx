// assistant-ui, the owner's set (foundry-d16): the specimens of his Structured output and Agents sections (./aui.tsx places
// them). Each root carries `foundry-aui-<slug>`. Controlled elements show a still frame; what a person can press keeps
// its state locally. The media player plays the sink's own clip (../assets/kibo/clip.webm); the web preview frames a
// page drawn here, not a remote site. Task card and agent status are shown twice, as their pages install them: the
// element on its own, and the AUI connected version on the static runtime (a task tool call with its own transcript).
// Nothing here names a colour.
import { useState } from "react";
import { DataTable, type DataTableColumn } from "@foundry/catalog/components/assistant-ui/elements/data-table";
import { NumberTicker } from "@foundry/catalog/components/assistant-ui/elements/number-ticker";
import { Chart } from "@foundry/catalog/components/assistant-ui/elements/chart";
import { AudioPlayer, VideoPlayer } from "@foundry/catalog/components/assistant-ui/elements/media-player";
import { WebPreview } from "@foundry/catalog/components/assistant-ui/elements/web-preview";
import { Diagram } from "@foundry/catalog/components/assistant-ui/elements/diagram";
import { FlowGraph } from "@foundry/catalog/components/assistant-ui/elements/flow-graph";
import { ActivityGraph } from "@foundry/catalog/components/assistant-ui/elements/activity-graph";
import { Frac, MathBlock, Sup } from "@foundry/catalog/components/assistant-ui/elements/math-block";
import { SpecSheet } from "@foundry/catalog/components/assistant-ui/elements/spec-sheet";
import { ComparisonCard, type ComparisonOption } from "@foundry/catalog/components/assistant-ui/elements/comparison-card";
import { Timeline } from "@foundry/catalog/components/assistant-ui/elements/timeline";
import { JobProgress } from "@foundry/catalog/components/assistant-ui/elements/job-progress";
import { ScoreBreakdown } from "@foundry/catalog/components/assistant-ui/elements/score-breakdown";
import { AgentPlan } from "@foundry/catalog/components/assistant-ui/elements/agent-plan";
import { SubagentList } from "@foundry/catalog/components/assistant-ui/elements/subagent-list";
import { TaskCard } from "@foundry/catalog/components/assistant-ui/elements/task-card";
import { TaskGroup } from "@foundry/catalog/components/assistant-ui/elements/task-card.aui";
import { AgentStatus } from "@foundry/catalog/components/assistant-ui/elements/agent-status";
import { AgentStatus as AuiAgentStatus, TaskTray } from "@foundry/catalog/components/assistant-ui/elements/agent-status.aui";
import { ApprovalCard, type ApprovalState } from "@foundry/catalog/components/assistant-ui/elements/approval-card";
import { OptionList } from "@foundry/catalog/components/assistant-ui/elements/option-list";
import { QuestionFlow } from "@foundry/catalog/components/assistant-ui/elements/question-flow";
import { RecommendationCard, type RecommendationState } from "@foundry/catalog/components/assistant-ui/elements/recommendation-card";
import { ArtifactCard } from "@foundry/catalog/components/assistant-ui/elements/artifact-card";
import { TodoList } from "@foundry/catalog/components/assistant-ui/elements/todo-list";
import { AgentCard } from "@foundry/catalog/components/assistant-ui/elements/agent-card";
import { AgentHandoff } from "@foundry/catalog/components/assistant-ui/elements/agent-handoff";
import { BackgroundInbox } from "@foundry/catalog/components/assistant-ui/elements/background-inbox";
import { CheckpointHistory } from "@foundry/catalog/components/assistant-ui/elements/checkpoint-history";
import { ScheduleCard } from "@foundry/catalog/components/assistant-ui/elements/schedule-card";
import { done, nested, type ThreadMessageLike } from "@foundry/catalog/components/assistant-ui/static-runtime";
import { AuiThreadDemo } from "./aui-thread";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
const asset = (file: string) => new URL(`../assets/kibo/${file}`, import.meta.url).href;

// ---------- Structured output ----------

const COLUMNS: readonly DataTableColumn[] = [
  { key: "role", label: "Role", priority: "primary" as const, sortable: true },
  { key: "ratio", label: "Contrast", format: { kind: "number" as const, decimals: 2, unit: ":1" }, align: "end" as const, sortable: true },
  { key: "change", label: "Since last export", format: { kind: "delta" as const, decimals: 2, upIsGood: true }, align: "end" as const },
  { key: "status", label: "Status", format: { kind: "badge" as const, tones: { Passes: "success", Close: "warning", Fails: "danger" } } },
];
const ROWS = [
  { role: "foreground", ratio: 17.4, change: 0, status: "Passes" },
  { role: "muted-foreground", ratio: 4.61, change: 0.42, status: "Close" },
  { role: "primary-foreground", ratio: 8.2, change: -0.3, status: "Passes" },
  { role: "dim", ratio: 3.1, change: -0.6, status: "Fails" },
];

export function DataTableSpecimen() {
  return (
    <div {...id("data-table")}>
      <DataTable columns={COLUMNS} rows={ROWS} rowKey="role" caption="Contrast of text roles on the canvas" defaultSort={{ key: "ratio", direction: "desc" }} locale="en-US" />
    </div>
  );
}

export function NumberTickerSpecimen() {
  return (
    <div {...id("number-ticker")} className="flex flex-wrap gap-6">
      <NumberTicker value={31} label="Roles" />
      <NumberTicker value={212} label="Elements checked" />
    </div>
  );
}

const POINTS = [42, 48, 45, 53, 58, 55, 61, 66, 64, 72, 78, 81];

export function ChartSpecimen() {
  return (
    <div {...id("chart")} className="flex flex-col gap-3">
      <Chart label="Exports this week" value="214" delta="+18%" trend="up" points={POINTS} visibleCount={POINTS.length} variant="area" />
      <Chart label="Check time" value="1.4s" delta="-0.3s" trend="down" upIsGood={false} points={[3.1, 2.8, 2.2, 2.4, 1.9, 1.7, 1.4]} visibleCount={7} variant="bars" />
    </div>
  );
}

export function MediaPlayerSpecimen() {
  return (
    <div {...id("media-player")} className="flex flex-col gap-3">
      <AudioPlayer src={asset("clip.webm")} title="Read aloud: the theme summary" artwork={asset("portrait-1.jpg")} durationMs={4000} />
      <VideoPlayer src={asset("clip.webm")} poster={asset("landscape-1.jpg")} title="The theme in motion" ratio="16:9" durationMs={4000} />
    </div>
  );
}

export function WebPreviewSpecimen() {
  const [loading, setLoading] = useState(false);
  return (
    <div {...id("web-preview")}>
      <WebPreview origin="localhost:5173" loading={loading} onReload={() => setLoading((l) => !l)}>
        <div className="flex flex-col gap-2 bg-background p-4 text-foreground">
          <span className="text-lg font-semibold">Harbour</span>
          <span className="text-sm text-muted-foreground">A dashboard in your theme.</span>
          <span className="w-fit rounded-md bg-primary px-3 py-1.5 text-sm text-primary-foreground">Get started</span>
        </div>
      </WebPreview>
    </div>
  );
}

export function DiagramSpecimen() {
  const [zoom, setZoom] = useState(1);
  return (
    <div {...id("diagram")}>
      <Diagram title="How a token reaches your app" zoom={zoom} onZoomIn={() => setZoom((z) => Math.min(2, z + 0.25))} onZoomOut={() => setZoom((z) => Math.max(0.5, z - 0.25))} onReset={() => setZoom(1)}>
        <svg viewBox="0 0 300 80" className="w-full text-foreground" role="img" aria-label="Bundle to export to app">
          {[
            [10, "Bundle"],
            [115, "Export"],
            [220, "Your app"],
          ].map(([x, label]) => (
            <g key={label as string}>
              <rect x={x as number} y={20} width={70} height={40} rx={6} fill="none" stroke="currentColor" />
              <text x={(x as number) + 35} y={45} textAnchor="middle" fontSize={11} fill="currentColor">
                {label}
              </text>
            </g>
          ))}
          <path d="M80 40 H115 M185 40 H220" stroke="currentColor" />
        </svg>
      </Diagram>
    </div>
  );
}

const NODES = [
  { id: "import", label: "Import", column: 0, row: 0, state: "done" as const },
  { id: "edit", label: "Edit", column: 1, row: 0, state: "done" as const },
  { id: "check", label: "Check", column: 2, row: 0, state: "active" as const },
  { id: "registry", label: "Registry", column: 3, row: 0, state: "pending" as const },
  { id: "handoff", label: "Handoff", column: 3, row: 1, state: "pending" as const },
];
const EDGES = [
  { from: "import", to: "edit" },
  { from: "edit", to: "check" },
  { from: "check", to: "registry" },
  { from: "check", to: "handoff" },
];

export function FlowGraphSpecimen() {
  return (
    <div {...id("flow-graph")}>
      <FlowGraph nodes={NODES} edges={EDGES} visibleCount={NODES.length} />
    </div>
  );
}

/** A year of edits, fixed (no clock): busier on weekdays, quiet in August. */
const ACTIVITY = Array.from({ length: 364 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 9, 1 + i));
  const weekday = d.getUTCDay() % 6 !== 0;
  const august = d.getUTCMonth() === 7;
  return { date: d.toISOString().slice(0, 10), count: august ? (i % 5 === 0 ? 1 : 0) : weekday ? (i * 7) % 9 : (i % 4 === 0 ? 2 : 0) };
});

export function ActivityGraphSpecimen() {
  return (
    <div {...id("activity-graph")}>
      <ActivityGraph data={ACTIVITY} start="2025-10-01" end="2026-09-29" title="Theme edits" total="1,284 edits" />
    </div>
  );
}

const MATH = [
  { expression: <>ratio = <Frac over={<>L<Sup>1</Sup> + 0.05</>} under={<>L<Sup>2</Sup> + 0.05</>} /></>, note: "lighter over darker" },
  { expression: <>ratio = <Frac over="1.00 + 0.05" under="0.18 + 0.05" /></>, note: "white on the primary" },
  { expression: <>ratio = 4.57</>, note: "passes 4.5:1" },
];

export function MathBlockSpecimen() {
  return (
    <div {...id("math-block")}>
      <MathBlock label="Contrast ratio" steps={MATH} visibleSteps={MATH.length} />
    </div>
  );
}

const SPECS = [
  { label: "Roles", value: "31 in each mode" },
  { label: "Radius", value: "10px" },
  { label: "Heading font", value: "Inter" },
  { label: "Contrast", value: "AA on every text pair", emphasis: true },
];

export function SpecSheetSpecimen() {
  return (
    <div {...id("spec-sheet")}>
      <SpecSheet title="Neutral" subtitle="Foundry preset" rows={SPECS} visibleCount={SPECS.length} />
    </div>
  );
}

const OPTIONS: readonly ComparisonOption[] = [
  { id: "neutral", name: "Neutral", headline: "Quiet and safe", traits: ["Soft corners", "Thin lines", false] },
  { id: "rawblock", name: "RawBlock", headline: "Loud and square", traits: ["Square corners", "Heavy lines", "Uppercase labels"] },
  { id: "voicebox", name: "VoiceBox", headline: "Bold accent", traits: ["Round corners", "Accent bottom borders", "Uppercase labels"] },
];

export function ComparisonCardSpecimen() {
  return (
    <div {...id("comparison-card")}>
      <ComparisonCard traitLabels={["Corners", "Lines", "Labels"]} options={OPTIONS} recommendedId="neutral" reason="Your app is a dense dashboard: the quiet preset keeps the data in front." />
    </div>
  );
}

const EVENTS = [
  { id: "e1", when: "past" as const, time: "09:02", title: "Imported DESIGN.md", detail: "24 tokens mapped" },
  { id: "e2", when: "past" as const, time: "09:15", title: "Designed dark mode" },
  { id: "e3", when: "now" as const, time: "09:40", title: "Checking contrast", detail: "2 roles close" },
  { id: "e4", when: "future" as const, time: "10:00", title: "Export the registry" },
];

export function TimelineSpecimen() {
  return (
    <div {...id("timeline")}>
      <Timeline events={EVENTS} visibleCount={EVENTS.length} />
    </div>
  );
}

const STAGES = [
  { name: "Compile", weight: 2, description: "Each component for this theme" },
  { name: "Write", weight: 1, description: "design/registry/" },
  { name: "Proof", weight: 3, description: "Install in a clean project" },
];

export function JobProgressSpecimen() {
  const [cancelled, setCancelled] = useState(false);
  return (
    <div {...id("job-progress")}>
      <JobProgress
        title="Exporting Harbour"
        stages={STAGES}
        stageIndex={1}
        stageProgress={0.6}
        eta="about 40s"
        elapsedMs={52_000}
        onCancel={() => setCancelled(true)}
        outcome={cancelled ? { status: "cancelled", summary: "Stopped by you; nothing was written." } : undefined}
      />
    </div>
  );
}

const CRITERIA = [
  { label: "Contrast", score: 9, weight: 3, note: "Two roles close" },
  { label: "Consistency", score: 8, weight: 2 },
  { label: "Dark mode", score: 6, weight: 2, note: "Muted text is dim" },
];

export function ScoreBreakdownSpecimen() {
  return (
    <div {...id("score-breakdown")}>
      <ScoreBreakdown verdict="Ready to export" total={79} outOf={100} criteria={CRITERIA} visibleCount={CRITERIA.length} />
    </div>
  );
}

// ---------- Agents ----------

const PLAN = [
  { label: "Read the bundle", description: "neutral.foundry.json" },
  { label: "Raise muted text in dark mode", description: "to 4.5:1" },
  "Re-run the contrast check",
  "Export the registry",
];

export function AgentPlanSpecimen() {
  return (
    <div {...id("agent-plan")}>
      <AgentPlan title="Plan" steps={PLAN} activeIndex={2} />
    </div>
  );
}

const AGENTS = [
  { name: "Contrast", model: "small" },
  { name: "Registry", model: "small" },
  { name: "Docs", model: "small" },
];

export function SubagentListSpecimen() {
  return (
    <div {...id("subagent-list")}>
      <SubagentList agents={AGENTS} completedCount={2} progress={[1, 1, 0.45]} showSummary summaryAgent={{ name: "Lead", model: "large" }} />
    </div>
  );
}

/** A task tool call carrying its own transcript: what the AUI connected task card and agent status read. */
const TASK_THREAD: readonly ThreadMessageLike[] = [
  { id: "u1", role: "user", content: "Check the theme before I export it." },
  {
    id: "a1",
    role: "assistant",
    content: [
      { type: "text", text: "I asked a subagent to check contrast." },
      {
        type: "tool-call",
        toolCallId: "task-1",
        toolName: "task",
        args: { description: "Check contrast in both modes" },
        argsText: JSON.stringify({ description: "Check contrast in both modes" }),
        result: { summary: "Two roles close; none fail." },
        messages: nested([
          { role: "user", content: "Check contrast in both modes." },
          { role: "assistant", content: "Muted text is 4.6:1 in dark mode, dim is 3.1:1 (decorative only). Nothing fails." },
        ]),
      },
    ],
    metadata: done(),
  },
];

export function TaskCardSpecimen() {
  const [open, setOpen] = useState(false);
  return (
    <div {...id("task-card")} className="flex flex-col gap-2">
      <TaskCard label="Check contrast in both modes" meta="subagent" state="done" elapsed="14s" result="Two roles close; none fail." open={open} onOpenChange={setOpen}>
        Muted text is 4.6:1 in dark mode; dim is 3.1:1 and only decorative.
      </TaskCard>
      <TaskCard label="Write the handoff" meta="subagent" state="working" elapsed="6s" />
      <TaskCard label="Publish to the registry" meta="subagent" state="waiting" />
      <AuiThreadDemo initial={TASK_THREAD} components={{ TaskGroup }} />
    </div>
  );
}

export function AgentStatusSpecimen() {
  return (
    <div {...id("agent-status")} className="flex flex-col gap-2">
      <AgentStatus state="working" label="Checking contrast" elapsed="12s" />
      <AgentStatus state="waiting" label="Waiting for your approval" />
      <AgentStatus state="done" label="Exported" elapsed="41s" />
      <AgentStatus state="failed" label="Export failed" />
      <AuiThreadDemo initial={TASK_THREAD} components={{ TaskGroup }}>
        <div className="flex flex-col gap-1">
          <AuiAgentStatus />
          <TaskTray />
        </div>
      </AuiThreadDemo>
    </div>
  );
}

export function ApprovalCardSpecimen() {
  const [state, setState] = useState<ApprovalState>("request");
  return (
    <div {...id("approval-card")}>
      <ApprovalCard
        state={state}
        title="Write design/registry/"
        subtitle="Foundry asks before it writes files"
        command="foundry export harbour.foundry.json --out ."
        onDeny={() => setState("denied")}
        onAlwaysAllow={() => setState("done")}
        onAllowOnce={() => setState("done")}
      />
    </div>
  );
}

const CHOICES = [
  { id: "light", label: "Light first", description: "Design light, derive dark" },
  { id: "dark", label: "Dark first", description: "Design dark, derive light" },
  { id: "both", label: "Both by hand", description: "Every role twice" },
];

export function OptionListSpecimen() {
  const [answer, setAnswer] = useState<string[] | null>(null);
  return (
    <div {...id("option-list")} className="flex flex-col gap-2">
      <OptionList options={CHOICES} selectionMode="single" defaultValue={["dark"]} onConfirm={setAnswer} />
      {answer && <p className="fks-hint">Answered: {answer.join(", ")}</p>}
    </div>
  );
}

const QUESTIONS = [
  { id: "mood", question: "How should it feel?", options: [{ id: "calm", label: "Calm" }, { id: "bold", label: "Bold" }, { id: "playful", label: "Playful" }] },
  { id: "parts", question: "Which parts matter most?", selectionMode: "multiple" as const, minSelections: 1, options: [{ id: "forms", label: "Forms" }, { id: "charts", label: "Charts" }, { id: "chat", label: "Chat" }] },
];

export function QuestionFlowSpecimen() {
  const [answers, setAnswers] = useState<Record<string, string[]> | null>(null);
  return (
    <div {...id("question-flow")} className="flex flex-col gap-2">
      <QuestionFlow steps={QUESTIONS} completeLabel="Make the theme" onComplete={setAnswers} />
      {answers && <p className="fks-hint">Answered: {Object.values(answers).flat().join(", ")}</p>}
    </div>
  );
}

export function RecommendationCardSpecimen() {
  const [state, setState] = useState<RecommendationState>("idle");
  return (
    <div {...id("recommendation-card")}>
      <RecommendationCard state={state} question="Which preset should Harbour start from?" confidenceLabel="Strong fit" acceptedLabel="Starting from Neutral" onAccept={() => setState("accepted")} onAlternatives={() => setState("idle")}>
        Neutral: quiet surfaces and thin lines keep a dense dashboard readable.
      </RecommendationCard>
    </div>
  );
}

export function ArtifactCardSpecimen() {
  return (
    <div {...id("artifact-card")} className="flex flex-col gap-2">
      <ArtifactCard title="HANDOFF.md" meta="Markdown · 2 min read" words={412} />
      <ArtifactCard title="theme.css" meta="Stylesheet" generating words={128} />
    </div>
  );
}

const TODOS = [
  { id: "t1", text: "Import DESIGN.md", status: "done" as const },
  { id: "t2", text: "Design dark mode", status: "done" as const },
  { id: "t3", text: "Raise muted text contrast", status: "active" as const, description: "Dark mode only" },
  { id: "t4", text: "Export the registry", status: "pending" as const },
  { id: "t5", text: "Publish to npm", status: "cancelled" as const, reason: "Not needed" },
];

export function TodoListSpecimen() {
  return (
    <div {...id("todo-list")}>
      <TodoList title="Harbour" description="From import to export" items={TODOS} revision={2} />
    </div>
  );
}

const SKILLS = [
  { name: "Theme from a brand", description: "Builds a bundle from a logo and two colours" },
  { name: "Contrast repair", description: "Raises any pair under 4.5:1" },
];

export function AgentCardSpecimen() {
  const [connected, setConnected] = useState(false);
  return (
    <div {...id("agent-card")}>
      <AgentCard name="Theme assistant" description="Edits Foundry bundles and checks them." provider="Foundry" version="1.0" model="local" endpoint="localhost:5190/agent" skills={SKILLS} connected={connected} onConnect={() => setConnected(true)} />
    </div>
  );
}

export function AgentHandoffSpecimen() {
  return (
    <div {...id("agent-handoff")}>
      <AgentHandoff from="Theme assistant" to="Registry agent" reason="The theme is ready to publish" carried={["harbour.foundry.json", "contrast report"]} settled />
    </div>
  );
}

const RUNS = [
  { id: "r1", title: "Export Harbour", state: "ready" as const, elapsed: "41s", summary: "design/ written, 172 items" },
  { id: "r2", title: "Proof in a clean project", state: "running" as const, elapsed: "2m" },
  { id: "r3", title: "Publish to the registry", state: "failed" as const, elapsed: "8s", summary: "Not signed in" },
];

export function BackgroundInboxSpecimen() {
  const [runs, setRuns] = useState(RUNS);
  return (
    <div {...id("background-inbox")}>
      <BackgroundInbox runs={runs} onCollect={(x) => setRuns((r) => r.filter((m) => m.id !== x))} />
    </div>
  );
}

const CHECKPOINTS = [
  { id: "c1", label: "Imported DESIGN.md", at: "09:02", files: 1 },
  { id: "c2", label: "Dark mode designed", at: "09:15", files: 1 },
  { id: "c3", label: "Contrast raised", at: "09:41", files: 2 },
];

export function CheckpointHistorySpecimen() {
  const [current, setCurrent] = useState("c3");
  return (
    <div {...id("checkpoint-history")}>
      <CheckpointHistory checkpoints={CHECKPOINTS} currentId={current} onRestore={setCurrent} />
    </div>
  );
}

const HISTORY = [
  { id: "h1", at: "Mon 09:00", ok: true },
  { id: "h2", at: "Tue 09:00", ok: true },
  { id: "h3", at: "Wed 09:00", ok: false },
  { id: "h4", at: "Thu 09:00", ok: true },
];

export function ScheduleCardSpecimen() {
  const [enabled, setEnabled] = useState(true);
  return (
    <div {...id("schedule-card")}>
      <ScheduleCard name="Nightly contrast check" cadence="Every weekday at 09:00" nextRun="Tomorrow 09:00" enabled={enabled} history={HISTORY} onToggle={() => setEnabled((e) => !e)} />
    </div>
  );
}
