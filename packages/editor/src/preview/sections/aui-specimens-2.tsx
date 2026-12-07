// assistant-ui, the owner's set (foundry-d16): the specimens of his Tool use and Knowledge sections (./aui.tsx places them).
// Each root carries `foundry-aui-<slug>`. Controlled elements show a still frame (the end of what streams upstream);
// what a person can press keeps its state locally. Everything is local: pictures are the sink's own files
// (../assets/kibo), links do not navigate, the map draws no tiles (a transparent local tile: no request to a tile
// server) and nothing fetches. Nothing here names a colour.
import { useState } from "react";
import { ToolCall } from "@foundry/catalog/components/assistant-ui/elements/tool-call";
import { ToolTimeline } from "@foundry/catalog/components/assistant-ui/elements/tool-timeline";
import { TerminalBlock } from "@foundry/catalog/components/assistant-ui/elements/terminal-block";
import { CodeDiff } from "@foundry/catalog/components/assistant-ui/elements/code-diff";
import { ReviewableDiff, type HunkDecision } from "@foundry/catalog/components/assistant-ui/elements/reviewable-diff";
import { FileTree } from "@foundry/catalog/components/assistant-ui/elements/file-tree";
import { ElicitationForm, type ElicitationState } from "@foundry/catalog/components/assistant-ui/elements/elicitation-form";
import { McpServerPanel } from "@foundry/catalog/components/assistant-ui/elements/mcp-server-panel";
import { ToolError } from "@foundry/catalog/components/assistant-ui/elements/tool-error";
import { PermissionGrant, type GrantScope } from "@foundry/catalog/components/assistant-ui/elements/permission-grant";
import { ComputerUse } from "@foundry/catalog/components/assistant-ui/elements/computer-use";
import { CodeRunner, type RunState } from "@foundry/catalog/components/assistant-ui/elements/code-runner";
import { WebSearch } from "@foundry/catalog/components/assistant-ui/elements/web-search";
import { Citation, InlineCitation } from "@foundry/catalog/components/assistant-ui/elements/inline-citation";
import { LinkPreview } from "@foundry/catalog/components/assistant-ui/elements/link-preview";
import { ImageGeneration } from "@foundry/catalog/components/assistant-ui/elements/image-generation";
import { ImageGallery } from "@foundry/catalog/components/assistant-ui/elements/image-gallery";
import { RetrievalChunks } from "@foundry/catalog/components/assistant-ui/elements/retrieval-chunks";
import { DocumentReference } from "@foundry/catalog/components/assistant-ui/elements/document-reference";
import { MemoryChips } from "@foundry/catalog/components/assistant-ui/elements/memory-chips";
import { ResearchReport } from "@foundry/catalog/components/assistant-ui/elements/research-report";
import { MapAnswer } from "@foundry/catalog/components/assistant-ui/elements/map-answer";
import { GeoMap } from "@foundry/catalog/components/assistant-ui/elements/geo-map";
import { FileTextIcon, SearchIcon, WrenchIcon } from "@foundry/catalog/components/assistant-ui/utils/icons";

const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
const asset = (file: string) => new URL(`../assets/kibo/${file}`, import.meta.url).href;

// ---------- Tool use ----------

export function ToolCallSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <div {...id("tool-call")}>
      <ToolCall
        label="Searched the theme"
        activeLabel="Searching the theme"
        query="roles with contrast under 4.5"
        request={JSON.stringify({ tool: "contrast_check", mode: "dark", min: 4.5 }, null, 2)}
        result={JSON.stringify({ failing: ["muted-foreground", "dim"], checked: 31 }, null, 2)}
        running={false}
        open={open}
        onOpenChange={setOpen}
      />
    </div>
  );
}

const STEPS = [
  { verb: "Searched", chip: "contrast roles", icon: SearchIcon },
  { verb: "Read", chip: "neutral.foundry.json", icon: FileTextIcon },
  { verb: "Edited", chip: "modes.dark.roles", icon: WrenchIcon },
];

export function ToolTimelineSpecimen() {
  const [open, setOpen] = useState(true);
  return (
    <div {...id("tool-timeline")}>
      <ToolTimeline
        steps={STEPS}
        visibleSteps={STEPS.length}
        streaming={false}
        open={open}
        onOpenChange={setOpen}
        restingLabel="Worked through 3 steps"
        activeLabel="Working"
        stats={[{ file: "neutral.foundry.json", added: 2, removed: 2 }]}
      />
    </div>
  );
}

export function TerminalBlockSpecimen() {
  return (
    <div {...id("terminal-block")}>
      <TerminalBlock
        command="foundry check --url http://localhost:5173"
        lines={["Scanned 212 elements", "0 off-token values", "States: 30 of 30 match the tables"]}
        visibleCount={3}
        done
      />
    </div>
  );
}

const DIFF = [
  { kind: "context", text: "@theme inline {" },
  { kind: "removed", text: "  --color-primary: #2563eb;" },
  { kind: "added", text: "  --color-primary: var(--primary);" },
  { kind: "context", text: "}" },
] as const;

export function CodeDiffSpecimen() {
  return (
    <div {...id("code-diff")}>
      <CodeDiff filename="design/tailwind.css" additions={1} deletions={1} lines={DIFF} cycle={0} />
    </div>
  );
}

export function ReviewableDiffSpecimen() {
  const [decisions, setDecisions] = useState<Record<string, HunkDecision>>({ h1: "kept", h2: "pending" });
  const hunks = [
    { id: "h1", range: "@@ -12,3 +12,3 @@", decision: decisions.h1!, lines: [{ kind: "context" as const, text: "roles:" }, { kind: "removed" as const, text: "  primary: oklch(0.21 0 0)" }, { kind: "added" as const, text: "  primary: oklch(0.45 0.2 264)" }] },
    { id: "h2", range: "@@ -30,2 +30,2 @@", decision: decisions.h2!, lines: [{ kind: "removed" as const, text: "radius: 10px" }, { kind: "added" as const, text: "radius: 4px" }] },
  ];
  return (
    <div {...id("reviewable-diff")}>
      <ReviewableDiff
        filename="neutral.foundry.json"
        hunks={hunks}
        onKeep={(h) => setDecisions((d) => ({ ...d, [h]: "kept" }))}
        onDiscard={(h) => setDecisions((d) => ({ ...d, [h]: "discarded" }))}
        onApply={() => setDecisions({ h1: "kept", h2: "kept" })}
      />
    </div>
  );
}

const TREE = [
  { path: "design", name: "design", depth: 0, kind: "folder" as const },
  { path: "design/theme.css", name: "theme.css", depth: 1, kind: "file" as const, additions: 48, deletions: 3 },
  { path: "design/tailwind.css", name: "tailwind.css", depth: 1, kind: "file" as const, additions: 12 },
  { path: "design/registry", name: "registry", depth: 1, kind: "folder" as const },
  { path: "design/registry/button.json", name: "button.json", depth: 2, kind: "file" as const, additions: 210 },
  { path: "design/HANDOFF.md", name: "HANDOFF.md", depth: 1, kind: "file" as const, additions: 64, deletions: 10 },
];

export function FileTreeSpecimen() {
  return (
    <div {...id("file-tree")}>
      <FileTree nodes={TREE} visibleCount={TREE.length} totalAdditions={334} totalDeletions={13} />
    </div>
  );
}

const FIELDS = [
  { name: "name", label: "Theme name", value: "Harbour", kind: "text" as const, required: true },
  { name: "base", label: "Start from", value: "Neutral", kind: "choice" as const, options: ["Neutral", "RawBlock", "VoiceBox"] },
  { name: "dark", label: "Design dark mode too", value: "true", kind: "toggle" as const },
];

export function ElicitationFormSpecimen() {
  const [state, setState] = useState<ElicitationState>("request");
  return (
    <div {...id("elicitation-form")}>
      <ElicitationForm
        server="foundry-mcp"
        message="Foundry needs a few details before it creates the theme."
        fields={FIELDS}
        state={state}
        onAccept={() => setState("accepted")}
        onDecline={() => setState("declined")}
      />
    </div>
  );
}

const SERVERS = [
  { id: "foundry", name: "Foundry", transport: "stdio", status: "connected" as const, tools: ["export_theme", "check_contrast", "list_presets"] },
  { id: "figma", name: "Design files", transport: "http", status: "needs-auth" as const, tools: [] },
  { id: "notes", name: "Notes", transport: "sse", status: "failed" as const, tools: [] },
];

export function McpServerPanelSpecimen() {
  const [expanded, setExpanded] = useState<string | undefined>("foundry");
  return (
    <div {...id("mcp-server-panel")}>
      <McpServerPanel servers={SERVERS} expandedId={expanded} onToggle={(x) => setExpanded((e) => (e === x ? undefined : x))} onAuthorize={() => {}} />
    </div>
  );
}

export function ToolErrorSpecimen() {
  const [attempt, setAttempt] = useState(2);
  return (
    <div {...id("tool-error")}>
      <ToolError
        name="export_theme"
        target="design/registry/"
        message="EACCES: permission denied, open 'design/registry/button.json'"
        attempt={attempt}
        maxAttempts={3}
        retrying={false}
        onRetry={() => setAttempt((a) => Math.min(3, a + 1))}
        onSkip={() => {}}
      />
    </div>
  );
}

export function PermissionGrantSpecimen() {
  const [scope, setScope] = useState<GrantScope | "pending">("pending");
  return (
    <div {...id("permission-grant")}>
      <PermissionGrant
        capability="Write files in this project"
        requester="Foundry"
        reach={["design/", "src/styles/", "components.json"]}
        scope={scope}
        onGrant={setScope}
      />
    </div>
  );
}

const CLICKS = [
  { id: "s1", action: "Click", target: "Color section", x: 18, y: 30 },
  { id: "s2", action: "Type", target: "Accent primary", x: 46, y: 52 },
  { id: "s3", action: "Click", target: "Save", x: 82, y: 18 },
];

export function ComputerUseSpecimen() {
  return (
    <div {...id("computer-use")}>
      <ComputerUse url="localhost:5190" steps={CLICKS} activeIndex={1}>
        <div className="flex aspect-[16/10] w-full flex-col gap-2 bg-background p-3 text-xs text-foreground">
          <div className="flex items-center justify-between border-b border-border pb-2">
            <span className="font-medium">Foundry</span>
            <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">Save</span>
          </div>
          <div className="flex flex-1 gap-2">
            <div className="flex w-1/3 flex-col gap-1 text-muted-foreground">
              <span className="text-foreground">Color</span>
              <span>Type</span>
              <span>Shape</span>
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <span className="text-muted-foreground">Accent primary</span>
              <span className="rounded-md border border-input bg-background px-2 py-1">#2f6fed</span>
            </div>
          </div>
        </div>
      </ComputerUse>
    </div>
  );
}

const CODE = "const ratio = (a: number, b: number) =>\n  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);\nconsole.log(ratio(1, 0.18).toFixed(2));";

export function CodeRunnerSpecimen() {
  const [state, setState] = useState<RunState>("ok");
  return (
    <div {...id("code-runner")}>
      <CodeRunner language="ts" code={CODE} state={state} output={state === "ok" ? ["4.54"] : []} durationMs={38} onRun={() => setState("ok")} />
    </div>
  );
}

// ---------- Knowledge ----------

const RESULTS = [
  { title: "Understanding WCAG contrast ratios", domain: "w3.org" },
  { title: "Designing a dark mode that holds up", domain: "material.io" },
  { title: "Tokens, roles and themes", domain: "designtokens.org" },
];

export function WebSearchSpecimen() {
  return (
    <div {...id("web-search")}>
      <WebSearch query="accessible dark mode contrast" results={RESULTS} visibleResults={RESULTS.length} searching={false} cycle={0} />
    </div>
  );
}

const WCAG = { domain: "w3.org", title: "Contrast (Minimum), WCAG 2.2", snippet: "Text has a contrast ratio of at least 4.5:1, except large text, which needs 3:1.", url: "https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum", publishedAt: "2023-10-05" };
const APCA = { domain: "git.apcacontrast.com", title: "APCA in a nutshell", snippet: "A perceptual contrast model that weighs font size and weight.", url: "https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell", publishedAt: "2022-08-01" };

export function InlineCitationSpecimen() {
  return (
    <div {...id("inline-citation")}>
      <InlineCitation>
        Body text needs 4.5:1 against its background
        <Citation index={1} source={WCAG} />, and newer models also weigh the font&apos;s size and weight
        <Citation index={2} source={APCA} />.
      </InlineCitation>
    </div>
  );
}

export function LinkPreviewSpecimen() {
  return (
    <div {...id("link-preview")} className="flex flex-col gap-2">
      <LinkPreview
        href="https://example.com/themes/harbour"
        title="Harbour: a calm theme for dashboards"
        description="Muted surfaces, one strong accent, and a dark mode designed rather than inverted."
        image={asset("landscape-2.jpg")}
        imageAlt="An abstract landscape"
        siteName="Example themes"
      />
      <LinkPreview href="https://example.com/docs/tokens" title="Tokens and roles" siteName="Example docs" layout="compact" />
    </div>
  );
}

export function ImageGenerationSpecimen() {
  const [generating, setGenerating] = useState(false);
  return (
    <div {...id("image-generation")}>
      <ImageGeneration prompt="A harbour at dawn" generating={generating} onRegenerate={() => setGenerating((g) => !g)} />
    </div>
  );
}

const GALLERY = [
  { id: "g1", src: asset("landscape-1.jpg"), alt: "Abstract landscape, wide", caption: "Hero" },
  { id: "g2", src: asset("portrait-1.jpg"), alt: "Abstract portrait", caption: "Card" },
  { id: "g3", src: asset("landscape-3.jpg"), alt: "Abstract landscape, dusk", caption: "Banner" },
  { id: "g4", src: asset("portrait-2.jpg"), alt: "Abstract portrait, tall", caption: "Poster" },
  { id: "g5", src: asset("portrait-3.jpg"), alt: "Abstract portrait, night", caption: "Story" },
];

export function ImageGallerySpecimen() {
  return (
    <div {...id("image-gallery")}>
      <ImageGallery images={GALLERY} maxVisible={4} />
    </div>
  );
}

const CHUNKS = [
  { id: "k1", source: "PRD.md", locator: "§ R9", score: 0.91, text: "assistant-ui is a first-class source: its whole set, adapted to the tokens." },
  { id: "k2", source: "DESIGN.md", locator: "§ Chrome", score: 0.74, text: "The editor chrome is never themed by the theme being edited." },
  { id: "k3", source: "ACCEPTANCE.md", locator: "K4 AC 3", score: 0.62, text: "A static local runtime: no network, no keys." },
];

export function RetrievalChunksSpecimen() {
  return (
    <div {...id("retrieval-chunks")}>
      <RetrievalChunks query="what must the chat preview never do" chunks={CHUNKS} visibleCount={CHUNKS.length} searching={false} />
    </div>
  );
}

const ANCHORS = [
  { page: 3, quote: "Every role has a light and a dark value." },
  { page: 7, quote: "Contrast is checked for each pair a component draws." },
  { page: 12, quote: "Export writes the registry and the handoff." },
];

export function DocumentReferenceSpecimen() {
  const [page, setPage] = useState(7);
  return (
    <div {...id("document-reference")}>
      <DocumentReference title="Foundry theme guide.pdf" pages={14} anchors={ANCHORS} activePage={page} onJump={setPage} />
    </div>
  );
}

export function MemoryChipsSpecimen() {
  const [chips, setChips] = useState([
    { id: "m1", text: "Prefers square corners", change: "added" as const },
    { id: "m2", text: "Exports to design/", change: "updated" as const },
    { id: "m3", text: "Works in dark mode first", change: "existing" as const },
  ]);
  return (
    <div {...id("memory-chips")}>
      <MemoryChips chips={chips} onForget={(x) => setChips((c) => c.filter((m) => m.id !== x))} />
    </div>
  );
}

const REPORT = [
  { id: "r1", heading: "What the presets share", state: "done" as const, sources: 4, preview: "All three read the same 31 roles; they differ in corners, lines and type." },
  { id: "r2", heading: "Where contrast is tight", state: "writing" as const, sources: 2, preview: "Muted text in dark mode is the closest call." },
  { id: "r3", heading: "Recommendations", state: "pending" as const, sources: 0 },
];

export function ResearchReportSpecimen() {
  return (
    <div {...id("research-report")}>
      <ResearchReport title="How the three presets differ" sections={REPORT} sourcesRead={6} />
    </div>
  );
}

const PINS = [
  { id: "p1", label: "Studio", detail: "Where the theme is edited", x: 22, y: 64 },
  { id: "p2", label: "Registry", detail: "design/registry/", x: 58, y: 38 },
  { id: "p3", label: "Your app", detail: "Reads the same tokens", x: 82, y: 70 },
];

export function MapAnswerSpecimen() {
  const [active, setActive] = useState("p2");
  return (
    <div {...id("map-answer")}>
      <MapAnswer pins={PINS} activeId={active} route onSelect={setActive} />
    </div>
  );
}

/** A transparent 1×1 tile: the map draws its places and route on the theme's own surface, with no tile server. */
const BLANK_TILE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
const PLACES = [
  { id: "lisbon", lat: 38.7223, lng: -9.1393, label: "Lisbon", description: "Where the palette started" },
  { id: "porto", lat: 41.1579, lng: -8.6291, label: "Porto", description: "The tiles" },
  { id: "coimbra", lat: 40.2033, lng: -8.4103, label: "Coimbra", description: "Halfway" },
];
const ROUTES = [{ id: "trip", points: [[38.7223, -9.1393], [40.2033, -8.4103], [41.1579, -8.6291]] as const, label: "The trip" }];

export function GeoMapSpecimen() {
  const [selected, setSelected] = useState("lisbon");
  return (
    <div {...id("geo-map")}>
      <GeoMap places={PLACES} routes={ROUTES} selectedId={selected} onSelect={setSelected} tileUrl={BLANK_TILE} attribution="No map tiles (local preview)" height={200} scrollWheelZoom={false} />
    </div>
  );
}
