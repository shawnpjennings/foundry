// assistant-ui's mermaid diagram (foundry-d16), in a module of its own so beautiful-mermaid (and Shiki, for the
// message's other fences) load when the sink mounts this element, not with the other Renderers (./aui.tsx,
// ./later.tsx; foundry-p8c). The root carries `foundry-aui-mermaid-diagram`. Nothing here names a colour.
import { SyntaxHighlighter as ShikiAui } from "@foundry/catalog/components/assistant-ui/elements/shiki-highlighter.aui";
import { MermaidDiagram as MermaidAui } from "@foundry/catalog/components/assistant-ui/elements/mermaid-diagram.aui";
import { MermaidDiagram } from "@foundry/catalog/components/assistant-ui/elements/mermaid-diagram";
import { Rendered, id, type MarkdownComponents } from "./aui-rendered";

/** A code block's highlighter by language: mermaid fences become diagrams, the rest Shiki. */
const ByLanguage: MarkdownComponents["SyntaxHighlighter"] = (props) =>
  props.language === "mermaid" ? <MermaidAui {...props} /> : <ShikiAui {...props} />;

const FLOW = "flowchart LR\n  Bundle --> Export\n  Export --> Registry\n  Export --> Handoff\n  Registry --> App[Your app]";

export function MermaidDiagramSpecimen() {
  return (
    <div {...id("mermaid-diagram")} className="flex flex-col gap-3">
      <Rendered markdown={`How a theme reaches your app:\n\n\`\`\`mermaid\n${FLOW}\n\`\`\``} components={{ SyntaxHighlighter: ByLanguage }} />
      <MermaidDiagram code={"sequenceDiagram\n  You->>Foundry: Edit Accent\n  Foundry->>Preview: Repaint both panes\n  Foundry-->>You: Contrast 7.9:1"} />
    </div>
  );
}
