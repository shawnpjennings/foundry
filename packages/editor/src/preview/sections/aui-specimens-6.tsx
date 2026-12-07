// assistant-ui, the owner's set (foundry-d16): the specimens of his Renderers and Primitives sections (./aui.tsx places them).
// Each root carries `foundry-aui-<slug>`. The renderers draw an assistant message on the static local runtime, the way
// they are wired in an app: MarkdownText as the text part, a highlighter as its code blocks' SyntaxHighlighter. Every
// highlighter reads the theme's code roles (Prism and Shiki through role-based themes, patched in the items). The Shiki
// and mermaid specimens live in modules of their own (./aui-shiki.tsx, ./aui-mermaid.tsx): those libraries load when
// the sink mounts them, never with this module or the first paint (foundry-p8c). Nothing here names a colour.
import { SyntaxHighlighter as PrismHighlighter } from "@foundry/catalog/components/assistant-ui/elements/syntax-highlighter";
import { Rendered, TS, id } from "./aui-rendered";
import { GenerativeUI } from "@foundry/catalog/components/assistant-ui/elements/generative-ui";
import { TooltipIconButton } from "@foundry/catalog/components/assistant-ui/elements/tooltip-icon-button";
import { ClaudeLogo, GeminiLogo, OpenAILogo } from "@foundry/catalog/components/assistant-ui/elements/logos";
import { HeatGraph } from "@foundry/catalog/components/assistant-ui/elements/heat-graph";
import { CopyIcon, RefreshCwIcon, ThumbsUpIcon } from "@foundry/catalog/components/assistant-ui/utils/icons";

// ---------- Renderers ----------

export function MarkdownTextSpecimen() {
  return (
    <Rendered
      slug="markdown-text"
      markdown={
        "### Harbour, ready to export\n\nEvery text pair passes **4.5:1**, and dark mode was *designed*, not inverted.\n\n" +
        "- Primary: one strong blue\n- Radius: `10px`\n- Labels in sentence case\n\n| Role | Light | Dark |\n|---|---|---|\n| primary | 7.9:1 | 6.1:1 |\n| muted | 4.8:1 | 4.6:1 |\n\n" +
        "> Export writes `design/registry/` and `HANDOFF.md`.\n\n" +
        TS
      }
    />
  );
}

/** The item registers two Prism grammars, tsx and python; the specimen shows a block in each (foundry-74h). */
const TSX = "```tsx\nexport function Ratio({ a, b }: { a: number; b: number }) {\n  const r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);\n  return <span title=\"contrast\">{r.toFixed(1)}:1</span>;\n}\n```";
const PY = "```python\ndef ratio(a: float, b: float) -> float:\n    # 4.5 or more passes for body text\n    return (max(a, b) + 0.05) / (min(a, b) + 0.05)\n```";

export function SyntaxHighlighterSpecimen() {
  return <Rendered slug="syntax-highlighter" markdown={`Prism, in the theme's code roles:\n\n${TSX}\n\n${PY}`} components={{ SyntaxHighlighter: PrismHighlighter }} />;
}

const CARD = {
  $type: "Card",
  title: "Harbour",
  children: [
    { $type: "Text", value: "A calm theme with one strong accent." },
    { $type: "Row", justify: "between", align: "center", children: [{ $type: "Caption", value: "31 roles · both modes" }, { $type: "Badge", value: "AA", variant: "success" }] },
    { $type: "Button", label: "Export", buttonStyle: "primary", block: true },
  ],
};

export function GenerativeUiSpecimen() {
  return <GenerativeUI {...id("generative-ui")} spec={CARD} />;
}

// ---------- Primitives ----------

export function TooltipIconButtonSpecimen() {
  return (
    <div {...id("tooltip-icon-button")} className="flex items-center gap-2">
      <TooltipIconButton tooltip="Copy">
        <CopyIcon />
      </TooltipIconButton>
      <TooltipIconButton tooltip="Helpful" variant="outline">
        <ThumbsUpIcon />
      </TooltipIconButton>
      <TooltipIconButton tooltip="Regenerate" variant="default">
        <RefreshCwIcon />
      </TooltipIconButton>
    </div>
  );
}

export function LogosSpecimen() {
  return (
    <div {...id("logos")} className="flex items-center gap-4 text-foreground">
      <ClaudeLogo className="size-7" aria-label="Claude" />
      <OpenAILogo className="size-7" aria-label="OpenAI" />
      <GeminiLogo className="size-7" aria-label="Gemini" />
    </div>
  );
}

/** A year of contributions, fixed (no clock): busier on weekdays. */
const HEAT = Array.from({ length: 364 }, (_, i) => {
  const d = new Date(Date.UTC(2025, 9, 1 + i));
  const weekday = d.getUTCDay() % 6 !== 0;
  return { date: d.toISOString().slice(0, 10), count: weekday ? (i * 7) % 9 : i % 4 === 0 ? 2 : 0 };
});

export function HeatGraphSpecimen() {
  return (
    <div {...id("heat-graph")}>
      <HeatGraph data={HEAT} />
    </div>
  );
}
